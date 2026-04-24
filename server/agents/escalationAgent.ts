import { callClaudeJson } from '../claudeClient.js';
import { buildFallbackEscalation } from '../utils/fallbackData.js';
import {
  ORG_BRAIN_SYSTEM_PROMPT,
  type WorkflowPayload,
  buildWorkflowContext,
} from '../utils/workflowContext.js';
import type { ChatCurrentAnalysis } from './chatAgent.js';

// Escalation Agent — drafts a professional escalation email (subject + body)
// aimed at the Regional Head. Strong demo artefact for the Actions page.

export interface EscalationBrief {
  subject: string;
  body: string;
  recipients: string[];
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
}

export async function runEscalationAgent(
  payload: WorkflowPayload,
  analysis: ChatCurrentAnalysis,
): Promise<{ data: EscalationBrief; source: 'claude' | 'fallback'; error?: string }> {
  const fallback = buildFallbackEscalation() as EscalationBrief;
  const context = buildWorkflowContext(payload);

  const analysisSummary = [
    analysis.rootCause ? `Root cause: ${analysis.rootCause}` : '',
    analysis.primaryCause ? `Primary cause: ${analysis.primaryCause}` : '',
    analysis.businessImpact
      ? `Impact: ${analysis.businessImpact.delayDays}d at $${analysis.businessImpact.riskPerDay}/d → risk $${analysis.businessImpact.revenueRisk}, recoverable $${analysis.businessImpact.potentialSaving}`
      : '',
    analysis.simulation
      ? `Recommended fix: ${analysis.simulation.recommendedFix}`
      : '',
    analysis.memoryInsight ? `Memory: ${analysis.memoryInsight}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const userPrompt = `You are the ESCALATION AGENT in the Org Brain swarm.

Draft a professional escalation email that a senior operations manager could send unchanged.

CONTEXT:
${context}

CURRENT ANALYSIS:
${analysisSummary || '(use the context to derive impact)'}

Respond with a single JSON object EXACTLY matching this schema:
{
  "subject": "Short, urgent, specific subject line including $ exposure.",
  "body": "Email body as plain text with \\n line breaks. Include: (1) what happened, (2) why it is blocked, (3) business impact in $, (4) specific recommended action with a 4-hour response ask, (5) sign-off '— Org Brain'.",
  "recipients": ["Full Name (Role)"],
  "priority": "High"
}

Rules:
- Use the stakeholders from the messages (e.g. Kavitha Menon as Regional Head).
- Keep the tone senior, calm, and specific. No emojis, no filler.
- Priority must be one of: Low, Medium, High, Critical.
- Return JSON only.`;

  const { data, source, error } = await callClaudeJson<EscalationBrief>({
    systemPrompt: ORG_BRAIN_SYSTEM_PROMPT,
    userPrompt,
    fallback,
    maxTokens: 1400,
    temperature: 0.4,
  });

  const normalised: EscalationBrief = {
    subject: data?.subject || fallback.subject,
    body: data?.body || fallback.body,
    recipients:
      Array.isArray(data?.recipients) && data.recipients.length > 0
        ? data.recipients
        : fallback.recipients,
    priority: normalisePriority(data?.priority) || fallback.priority,
  };

  return { data: normalised, source, error };
}

function normalisePriority(
  p: string | undefined,
): EscalationBrief['priority'] | undefined {
  if (!p) return undefined;
  const lower = p.toLowerCase();
  if (lower.startsWith('crit')) return 'Critical';
  if (lower.startsWith('hig')) return 'High';
  if (lower.startsWith('med')) return 'Medium';
  if (lower.startsWith('low')) return 'Low';
  return undefined;
}
