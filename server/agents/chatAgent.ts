import { callClaudeJson } from '../claudeClient.js';
import { buildFallbackChat } from '../utils/fallbackData.js';
import {
  ORG_BRAIN_SYSTEM_PROMPT,
  type WorkflowPayload,
  buildWorkflowContext,
} from '../utils/workflowContext.js';

// Chat Agent — answers end-user questions using only the workflow context plus
// any current analysis the UI has on hand (agent trace, root cause, impact,
// simulation). Refuses to speculate beyond the grounded data.

export interface ChatCurrentAnalysis {
  rootCause?: string;
  primaryCause?: string;
  contributingFactors?: string[];
  memoryInsight?: string;
  bottlenecks?: Array<{ taskId: string; title: string; owner: string; reason: string; severity: string }>;
  businessImpact?: {
    delayDays: number;
    riskPerDay: number;
    revenueRisk: number;
    potentialSaving: number;
  };
  simulation?: {
    recommendedFix: string;
    before: { delayDays: number; revenueRisk: number; healthScore: number };
    after: { delayDays: number; potentialSaving: number; healthScore: number };
  };
  agentTrace?: Array<{ agent: string; summary: string }>;
  fixApplied?: boolean;
}

export interface ChatResponse {
  answer: string;
  sourcesUsed: string[];
}

export async function runChatAgent(
  question: string,
  payload: WorkflowPayload,
  analysis: ChatCurrentAnalysis,
): Promise<{ data: ChatResponse; source: 'claude' | 'fallback'; error?: string }> {
  const fallbackBase = buildFallbackChat(question);
  const fallback: ChatResponse = {
    answer: fallbackBase.answer,
    sourcesUsed: fallbackBase.sourcesUsed,
  };

  const context = buildWorkflowContext(payload);

  const analysisSummary = [
    analysis.rootCause ? `Root cause: ${analysis.rootCause}` : '',
    analysis.primaryCause ? `Primary cause: ${analysis.primaryCause}` : '',
    analysis.contributingFactors?.length
      ? `Contributing factors: ${analysis.contributingFactors.join(' | ')}`
      : '',
    analysis.memoryInsight ? `Memory insight: ${analysis.memoryInsight}` : '',
    analysis.bottlenecks?.length
      ? `Bottlenecks: ${analysis.bottlenecks
          .map((b) => `${b.taskId} ${b.title} — ${b.reason}`)
          .join('; ')}`
      : '',
    analysis.businessImpact
      ? `Impact: ${analysis.businessImpact.delayDays}d at $${analysis.businessImpact.riskPerDay}/d → risk $${analysis.businessImpact.revenueRisk}, saving $${analysis.businessImpact.potentialSaving}`
      : '',
    analysis.simulation
      ? `Simulation: ${analysis.simulation.recommendedFix} (${analysis.simulation.before.delayDays}d → ${analysis.simulation.after.delayDays}d, health ${analysis.simulation.before.healthScore}% → ${analysis.simulation.after.healthScore}%)`
      : '',
    analysis.agentTrace?.length
      ? `Agent trace: ${analysis.agentTrace
          .map((t) => `${t.agent}: ${t.summary}`)
          .join(' | ')}`
      : '',
    typeof analysis.fixApplied === 'boolean'
      ? `Fix applied: ${analysis.fixApplied ? 'yes (Genspark dispatched)' : 'no'}`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  const userPrompt = `You are the CHAT AGENT in the Org Brain swarm. Answer the user's question grounded ONLY in the workflow context and the current agent analysis. If the answer is not in the grounded data, say so briefly instead of guessing.

CONTEXT:
${context}

CURRENT AGENT ANALYSIS:
${analysisSummary || '(no prior analysis yet)'}

USER QUESTION:
${question}

Respond with a single JSON object EXACTLY matching this schema:
{
  "answer": "Clear, friendly, 2-5 sentence answer. Use plain prose. You may use bullet lines separated by newlines when listing blockers or steps.",
  "sourcesUsed": ["messages" | "tasks" | "memory" | "agentTrace" | "simulation" | "businessImpact"]
}

Return JSON only.`;

  const { data, source, error } = await callClaudeJson<ChatResponse>({
    systemPrompt: ORG_BRAIN_SYSTEM_PROMPT,
    userPrompt,
    fallback,
    maxTokens: 1200,
    temperature: 0.4,
  });

  const answer = data?.answer || fallback.answer;
  const sourcesUsed =
    Array.isArray(data?.sourcesUsed) && data.sourcesUsed.length > 0
      ? data.sourcesUsed
      : fallback.sourcesUsed;

  return { data: { answer, sourcesUsed }, source, error };
}
