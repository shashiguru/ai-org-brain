import { callClaudeJson } from '../claudeClient.js';
import {
  type AnalyzerResult,
  buildFallbackAnalyzer,
} from '../utils/fallbackData.js';
import {
  ORG_BRAIN_SYSTEM_PROMPT,
  type WorkflowPayload,
  buildWorkflowContext,
} from '../utils/workflowContext.js';

// Analyzer Agent — maps messages + tasks into a workflow graph and detects
// blocked/delayed steps. Claude is asked to return a strict JSON shape that
// matches buildFallbackAnalyzer(), so the UI can consume either source
// interchangeably.

export async function runAnalyzerAgent(payload: WorkflowPayload): Promise<{
  data: AnalyzerResult;
  source: 'claude' | 'fallback';
  error?: string;
}> {
  const fallback = buildFallbackAnalyzer(payload);
  const context = buildWorkflowContext(payload);

  const userPrompt = `You are the ANALYZER AGENT in the Org Brain swarm.

Your job:
1. Read the messages, task graph, and business parameters below.
2. Produce the workflow graph as an ordered list of steps.
3. Detect bottlenecks (Blocked or Delayed tasks, or steps waiting on absent owners).
4. Produce human-readable operational alerts.

CONTEXT:
${context}

Respond with a single JSON object EXACTLY matching this schema:
{
  "workflowSteps": [
    {
      "id": "T1",
      "title": "string",
      "owner": "string",
      "status": "Completed | In Progress | Blocked | Delayed | Pending | Escalated",
      "durationDays": 0,
      "blockedBy": "string or omit",
      "order": 1
    }
  ],
  "bottlenecks": [
    {
      "taskId": "T3",
      "title": "string",
      "owner": "string",
      "reason": "string — cite evidence from messages/tasks",
      "severity": "low | medium | high",
      "delayDays": 0
    }
  ],
  "alerts": ["string", "string"]
}

Rules:
- Keep workflowSteps in the same order and with the same IDs as the input tasks.
- Only mark a task as a bottleneck if there is evidence in the context.
- Alerts must be short, specific, and grounded in the context.
- Return JSON only.`;

  const { data, source, error } = await callClaudeJson<AnalyzerResult>({
    systemPrompt: ORG_BRAIN_SYSTEM_PROMPT,
    userPrompt,
    fallback,
    maxTokens: 1800,
    temperature: 0.2,
  });

  const normalised = normaliseAnalyzer(data, fallback);
  return { data: normalised, source, error };
}

function normaliseAnalyzer(
  data: AnalyzerResult,
  fallback: AnalyzerResult,
): AnalyzerResult {
  if (!data || typeof data !== 'object') return fallback;
  const steps =
    Array.isArray(data.workflowSteps) && data.workflowSteps.length > 0
      ? data.workflowSteps
      : fallback.workflowSteps;
  const bottlenecks = Array.isArray(data.bottlenecks)
    ? data.bottlenecks
    : fallback.bottlenecks;
  const alerts =
    Array.isArray(data.alerts) && data.alerts.length > 0
      ? data.alerts
      : fallback.alerts;
  return { workflowSteps: steps, bottlenecks, alerts };
}
