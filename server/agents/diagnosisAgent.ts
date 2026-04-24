import { callClaudeJson } from '../claudeClient.js';
import {
  type AnalyzerResult,
  type DiagnosisResult,
  buildFallbackDiagnosis,
} from '../utils/fallbackData.js';
import {
  ORG_BRAIN_SYSTEM_PROMPT,
  type WorkflowPayload,
  buildWorkflowContext,
} from '../utils/workflowContext.js';

// Diagnosis Agent — explains WHY the workflow is stuck, lists contributing
// factors, recalls similar past incidents from memory, and quantifies the
// business impact using the provided revenue/day rate.

export async function runDiagnosisAgent(
  payload: WorkflowPayload,
  analyzer: AnalyzerResult,
): Promise<{ data: DiagnosisResult; source: 'claude' | 'fallback'; error?: string }> {
  const fallback = buildFallbackDiagnosis(payload);
  const context = buildWorkflowContext(payload);

  const analyzerSummary =
    `ANALYZER OUTPUT:\n` +
    `- Bottlenecks: ${analyzer.bottlenecks
      .map((b) => `${b.taskId} (${b.severity}) — ${b.reason}`)
      .join('; ') || '(none)'}\n` +
    `- Alerts: ${analyzer.alerts.join(' | ')}`;

  const userPrompt = `You are the DIAGNOSIS AGENT in the Org Brain swarm.

Your job:
1. Synthesise messages + tasks + memory into a root-cause narrative.
2. List concrete contributing factors (cross-functional, process, or data gaps).
3. Recall any similar past incident from memory as a short insight sentence.
4. Quantify business impact using the business parameters (revenue loss / day).

CONTEXT:
${context}

${analyzerSummary}

Respond with a single JSON object EXACTLY matching this schema:
{
  "rootCause": "2-4 sentence grounded explanation, ending with the dollar risk.",
  "primaryCause": "one-sentence statement naming the critical-path blocker",
  "contributingFactors": ["string", "string", "string", "string"],
  "memoryInsight": "one-sentence recall of a similar past incident and outcome",
  "businessImpact": {
    "delayDays": 0,
    "riskPerDay": 0,
    "revenueRisk": 0,
    "potentialSaving": 0
  }
}

Rules:
- Use currentDelayDays for delayDays and revenueLossPerDay for riskPerDay.
- revenueRisk = delayDays * riskPerDay.
- potentialSaving = (currentDelayDays - targetDelayDays) * riskPerDay, never negative.
- Do not invent stakeholders or data not present in the context.
- Return JSON only.`;

  const { data, source, error } = await callClaudeJson<DiagnosisResult>({
    systemPrompt: ORG_BRAIN_SYSTEM_PROMPT,
    userPrompt,
    fallback,
    maxTokens: 1600,
    temperature: 0.3,
  });

  return { data: normaliseDiagnosis(data, fallback), source, error };
}

function normaliseDiagnosis(
  data: DiagnosisResult,
  fallback: DiagnosisResult,
): DiagnosisResult {
  if (!data || typeof data !== 'object') return fallback;
  const impact = data.businessImpact || fallback.businessImpact;
  return {
    rootCause: data.rootCause || fallback.rootCause,
    primaryCause: data.primaryCause || fallback.primaryCause,
    contributingFactors:
      Array.isArray(data.contributingFactors) && data.contributingFactors.length > 0
        ? data.contributingFactors
        : fallback.contributingFactors,
    memoryInsight: data.memoryInsight || fallback.memoryInsight,
    businessImpact: {
      delayDays: numberOr(impact.delayDays, fallback.businessImpact.delayDays),
      riskPerDay: numberOr(impact.riskPerDay, fallback.businessImpact.riskPerDay),
      revenueRisk: numberOr(impact.revenueRisk, fallback.businessImpact.revenueRisk),
      potentialSaving: numberOr(
        impact.potentialSaving,
        fallback.businessImpact.potentialSaving,
      ),
    },
  };
}

function numberOr(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}
