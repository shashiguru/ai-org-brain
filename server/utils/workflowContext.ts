// Formats the workflow payload (messages, tasks, business params, memory) into
// a compact context block that every Claude prompt can consume. Keeping this
// centralised means agents share the same grounding and we never drift the
// shape across prompts.

export interface WorkflowMessage {
  id: string;
  from: string;
  role: string;
  text: string;
  timestamp: string;
}

export interface WorkflowTask {
  id: string;
  title: string;
  owner: string;
  status: string;
  durationDays: number;
  blockedBy?: string;
}

export interface WorkflowMemoryEntry {
  workflowType: string;
  pastIssue: string;
  fixApplied: string;
  result: string;
}

export interface BusinessParams {
  workflowType: string;
  revenueLossPerDay: number;
  currentDelayDays: number;
  targetDelayDays: number;
}

export interface WorkflowPayload {
  scenario?: string;
  messages: WorkflowMessage[];
  tasks: WorkflowTask[];
  businessParams: BusinessParams;
  memory?: WorkflowMemoryEntry[];
}

export function buildWorkflowContext(payload: WorkflowPayload): string {
  const { scenario, messages, tasks, businessParams, memory } = payload;

  const scenarioLine =
    scenario ||
    'Sembcorp wind farm — Turbine WT-03 requires urgent maintenance approval. ' +
      'Workflow is stuck across Site Engineer → Site Manager → Finance → Operations.';

  const messagesBlock = messages
    .map(
      (m) =>
        `- [${m.timestamp}] ${m.from} (${m.role}): ${m.text.replace(/\s+/g, ' ')}`,
    )
    .join('\n');

  const tasksBlock = tasks
    .map(
      (t) =>
        `- ${t.id} · "${t.title}" · owner=${t.owner} · status=${t.status} · duration=${t.durationDays}d${
          t.blockedBy ? ` · blockedBy="${t.blockedBy}"` : ''
        }`,
    )
    .join('\n');

  const memoryBlock =
    memory && memory.length > 0
      ? memory
          .map(
            (m) =>
              `- [${m.workflowType}] Past: "${m.pastIssue}" → Fix: "${m.fixApplied}" → Result: "${m.result}"`,
          )
          .join('\n')
      : '(no matching past incidents)';

  return [
    `SCENARIO:\n${scenarioLine}`,
    '',
    'BUSINESS PARAMETERS:',
    `- Workflow type: ${businessParams.workflowType}`,
    `- Revenue loss per day: $${businessParams.revenueLossPerDay.toLocaleString()}`,
    `- Current delay (days): ${businessParams.currentDelayDays}`,
    `- Target delay after fix (days): ${businessParams.targetDelayDays}`,
    '',
    'MESSAGES (chronological):',
    messagesBlock,
    '',
    'TASKS (workflow graph):',
    tasksBlock,
    '',
    'LONG-TERM WORKFLOW MEMORY:',
    memoryBlock,
  ].join('\n');
}

export const ORG_BRAIN_SYSTEM_PROMPT =
  'You are Org Brain, a controlled agentic swarm for enterprise workflow ' +
  'intelligence. You analyze messages, tasks, and memory to detect workflow ' +
  'bottlenecks, quantify business impact, simulate fixes, and recommend safe ' +
  'actions. You ground every conclusion in the provided context. You never ' +
  'invent data that is not in the context. You write like a senior enterprise ' +
  'operations analyst: concise, specific, decisive. Return strict JSON only. ' +
  'Do not include markdown, code fences, or commentary.';
