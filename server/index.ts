import 'dotenv/config';
import cors from 'cors';
import express, { type Request, type Response } from 'express';
import { runAnalyzerAgent } from './agents/analyzerAgent.js';
import { runChatAgent } from './agents/chatAgent.js';
import { runDiagnosisAgent } from './agents/diagnosisAgent.js';
import { runEscalationAgent } from './agents/escalationAgent.js';
import { runGensparkActionAgent } from './agents/gensparkActionAgent.js';
import { runSimulationAgent } from './agents/simulationAgent.js';
import { runSupervisorAgent } from './agents/supervisorAgent.js';
import { isClaudeConfigured, getClaudeModel } from './claudeClient.js';
import { buildFallbackDiagnosis } from './utils/fallbackData.js';
import type { WorkflowPayload } from './utils/workflowContext.js';

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    claude: isClaudeConfigured(),
    model: isClaudeConfigured() ? getClaudeModel() : null,
    provider: 'Anthropic Claude + Genspark-style orchestration',
  });
});

function validatePayload(body: unknown): body is WorkflowPayload {
  if (!body || typeof body !== 'object') return false;
  const p = body as Record<string, unknown>;
  return (
    Array.isArray(p.messages) &&
    Array.isArray(p.tasks) &&
    !!p.businessParams &&
    typeof p.businessParams === 'object'
  );
}

app.post('/api/supervisor/run', async (req: Request, res: Response) => {
  try {
    if (!validatePayload(req.body)) {
      return res.status(400).json({ error: 'Invalid workflow payload.' });
    }
    const result = await runSupervisorAgent(req.body);
    res.json({
      ...result.data,
      meta: { source: result.source, warnings: result.warnings, claudeConfigured: isClaudeConfigured() },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: `Supervisor failed: ${message}` });
  }
});

app.post('/api/workflow/analyze', async (req: Request, res: Response) => {
  try {
    if (!validatePayload(req.body)) {
      return res.status(400).json({ error: 'Invalid workflow payload.' });
    }
    const analyzer = await runAnalyzerAgent(req.body);
    const diagnosis = await runDiagnosisAgent(req.body, analyzer.data);
    res.json({
      workflowSteps: analyzer.data.workflowSteps,
      bottlenecks: analyzer.data.bottlenecks,
      alerts: analyzer.data.alerts,
      rootCause: diagnosis.data.rootCause,
      contributingFactors: diagnosis.data.contributingFactors,
      memoryInsight: diagnosis.data.memoryInsight,
      businessImpact: diagnosis.data.businessImpact,
      meta: {
        source:
          analyzer.source === 'claude' && diagnosis.source === 'claude'
            ? 'claude'
            : analyzer.source === 'fallback' && diagnosis.source === 'fallback'
              ? 'fallback'
              : 'partial',
        warnings: [analyzer.error, diagnosis.error].filter(Boolean) as string[],
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: `Analyzer failed: ${message}` });
  }
});

app.post('/api/workflow/simulate', async (req: Request, res: Response) => {
  try {
    const body = req.body as { workflow?: unknown; analysis?: unknown };
    if (!body || !validatePayload(body.workflow)) {
      return res.status(400).json({ error: 'Invalid workflow payload.' });
    }
    const workflow = body.workflow;
    const providedDiagnosis = body.analysis as
      | { businessImpact?: unknown; rootCause?: string; primaryCause?: string; contributingFactors?: string[]; memoryInsight?: string }
      | undefined;
    const diagnosis = mergeDiagnosis(workflow, providedDiagnosis);
    const simulation = await runSimulationAgent(workflow, diagnosis);
    res.json({
      ...simulation.data,
      meta: {
        source: simulation.source,
        warning: simulation.error,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: `Simulation failed: ${message}` });
  }
});

app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const body = req.body as {
      question?: string;
      workflow?: unknown;
      analysis?: unknown;
    };
    if (!body.question || typeof body.question !== 'string') {
      return res.status(400).json({ error: 'Missing "question".' });
    }
    if (!validatePayload(body.workflow)) {
      return res.status(400).json({ error: 'Invalid workflow payload.' });
    }
    const result = await runChatAgent(
      body.question,
      body.workflow,
      (body.analysis as Record<string, unknown>) || {},
    );
    res.json({ ...result.data, meta: { source: result.source, warning: result.error } });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: `Chat failed: ${message}` });
  }
});

app.post('/api/escalation/brief', async (req: Request, res: Response) => {
  try {
    const body = req.body as { workflow?: unknown; analysis?: unknown };
    if (!validatePayload(body.workflow)) {
      return res.status(400).json({ error: 'Invalid workflow payload.' });
    }
    const result = await runEscalationAgent(
      body.workflow,
      (body.analysis as Record<string, unknown>) || {},
    );
    res.json({ ...result.data, meta: { source: result.source, warning: result.error } });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: `Escalation failed: ${message}` });
  }
});

app.post('/api/genspark/apply-action', (req: Request, res: Response) => {
  try {
    const body = req.body as {
      recommendedFix?: string;
      workflowSteps?: Array<{ id: string; title?: string; owner?: string; status: string }>;
    };
    const recommendedFix = (body.recommendedFix || '').trim();
    const result = runGensparkActionAgent({
      recommendedFix,
      workflowSteps: body.workflowSteps,
    });
    res.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: `Genspark action failed: ${message}` });
  }
});

app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, () => {
  const claudeStatus = isClaudeConfigured()
    ? `Claude live (${getClaudeModel()})`
    : 'Claude NOT configured — responses will use deterministic fallback data.';
  console.log(`[org-brain] Server listening on http://localhost:${PORT}`);
  console.log(`[org-brain] ${claudeStatus}`);
});

function mergeDiagnosis(
  workflow: WorkflowPayload,
  provided: { businessImpact?: unknown; rootCause?: string; primaryCause?: string; contributingFactors?: string[]; memoryInsight?: string } | undefined,
) {
  const fallback = buildFallbackDiagnosis(workflow);
  if (!provided) return fallback;
  const impact = (provided.businessImpact || {}) as Record<string, unknown>;
  return {
    rootCause: provided.rootCause || fallback.rootCause,
    primaryCause: provided.primaryCause || fallback.primaryCause,
    contributingFactors:
      Array.isArray(provided.contributingFactors) && provided.contributingFactors.length > 0
        ? provided.contributingFactors
        : fallback.contributingFactors,
    memoryInsight: provided.memoryInsight || fallback.memoryInsight,
    businessImpact: {
      delayDays: asNum(impact.delayDays, fallback.businessImpact.delayDays),
      riskPerDay: asNum(impact.riskPerDay, fallback.businessImpact.riskPerDay),
      revenueRisk: asNum(impact.revenueRisk, fallback.businessImpact.revenueRisk),
      potentialSaving: asNum(impact.potentialSaving, fallback.businessImpact.potentialSaving),
    },
  };
}

function asNum(v: unknown, fallback: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
}
