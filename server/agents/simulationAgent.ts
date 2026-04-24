import { callClaudeJson } from '../claudeClient.js';
import {
  type DiagnosisResult,
  type SimulationResultShape,
  buildFallbackSimulation,
} from '../utils/fallbackData.js';
import {
  ORG_BRAIN_SYSTEM_PROMPT,
  type WorkflowPayload,
  buildWorkflowContext,
} from '../utils/workflowContext.js';

// Simulation Agent — produces the before/after prediction and the recommended
// fix. This is what the Simulation page renders as two ScenarioCards. The
// numbers must be internally consistent with the diagnosis businessImpact.

export async function runSimulationAgent(
  payload: WorkflowPayload,
  diagnosis: DiagnosisResult,
): Promise<{ data: SimulationResultShape; source: 'claude' | 'fallback'; error?: string }> {
  const fallback = buildFallbackSimulation(payload, diagnosis);
  const context = buildWorkflowContext(payload);

  const diagnosisSummary = `DIAGNOSIS OUTPUT:
- Root cause: ${diagnosis.rootCause}
- Primary cause: ${diagnosis.primaryCause}
- Contributing factors: ${diagnosis.contributingFactors.join('; ')}
- Memory insight: ${diagnosis.memoryInsight}
- Delay: ${diagnosis.businessImpact.delayDays}d at $${diagnosis.businessImpact.riskPerDay}/d
- Current revenue risk: $${diagnosis.businessImpact.revenueRisk}
- Potential saving if fixed: $${diagnosis.businessImpact.potentialSaving}`;

  const userPrompt = `You are the SIMULATION AGENT in the Org Brain swarm.

Your job:
1. Recommend the single best fix (one sentence, imperative).
2. Predict the before/after workflow state.
3. Explain the reasoning in 2-3 sentences, grounded in the diagnosis and memory.

CONTEXT:
${context}

${diagnosisSummary}

Respond with a single JSON object EXACTLY matching this schema:
{
  "recommendedFix": "one-sentence imperative, e.g. 'Escalate to Regional Head and assign a Finance backup reviewer.'",
  "before": {
    "delayDays": ${diagnosis.businessImpact.delayDays},
    "revenueRisk": ${diagnosis.businessImpact.revenueRisk},
    "healthScore": 40-80
  },
  "after": {
    "delayDays": ${payload.businessParams.targetDelayDays},
    "potentialSaving": ${diagnosis.businessImpact.potentialSaving},
    "healthScore": 80-95
  },
  "reasoning": "2-3 sentence explanation of why this fix works, referencing memory or dependencies."
}

Rules:
- before.delayDays must equal the current delayDays from the diagnosis.
- after.delayDays must equal the target delay from business parameters.
- healthScore values are integers 0-100.
- after.healthScore must be strictly greater than before.healthScore.
- Return JSON only.`;

  const { data, source, error } = await callClaudeJson<SimulationResultShape>({
    systemPrompt: ORG_BRAIN_SYSTEM_PROMPT,
    userPrompt,
    fallback,
    maxTokens: 1000,
    temperature: 0.3,
  });

  return { data: normaliseSimulation(data, fallback), source, error };
}

function normaliseSimulation(
  data: SimulationResultShape,
  fallback: SimulationResultShape,
): SimulationResultShape {
  if (!data || typeof data !== 'object') return fallback;
  const before = data.before || fallback.before;
  const after = data.after || fallback.after;
  const safeBefore = {
    delayDays: numberOr(before.delayDays, fallback.before.delayDays),
    revenueRisk: numberOr(before.revenueRisk, fallback.before.revenueRisk),
    healthScore: clamp(numberOr(before.healthScore, fallback.before.healthScore)),
  };
  let safeAfter = {
    delayDays: numberOr(after.delayDays, fallback.after.delayDays),
    potentialSaving: numberOr(after.potentialSaving, fallback.after.potentialSaving),
    healthScore: clamp(numberOr(after.healthScore, fallback.after.healthScore)),
  };
  if (safeAfter.healthScore <= safeBefore.healthScore) {
    safeAfter = {
      ...safeAfter,
      healthScore: Math.min(95, safeBefore.healthScore + 20),
    };
  }
  return {
    recommendedFix: data.recommendedFix || fallback.recommendedFix,
    before: safeBefore,
    after: safeAfter,
    reasoning: data.reasoning || fallback.reasoning,
  };
}

function numberOr(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function clamp(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}
