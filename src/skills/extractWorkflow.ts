import type { Message, WorkflowStep, WorkflowTask } from '../types/workflow';

// Skill: extractWorkflow
// Claude-style reasoning: convert messy messages + task data into a structured
// ordered workflow graph. In production this would be a Claude prompt that
// clusters messages into steps, assigns owners, and infers dependencies.
//
// TODO(claude): replace heuristic with Claude API call using a workflow-extraction
// system prompt + few-shot examples of enterprise conversations.

export interface ExtractWorkflowInput {
  messages: Message[];
  tasks: WorkflowTask[];
}

export function extractWorkflow({ tasks }: ExtractWorkflowInput): WorkflowStep[] {
  return tasks.map((task, idx) => ({
    id: task.id,
    title: task.title,
    owner: task.owner,
    status: task.status,
    durationDays: task.durationDays,
    blockedBy: task.blockedBy,
    order: idx + 1,
  }));
}
