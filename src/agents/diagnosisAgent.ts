import { analyzeRootCause } from '../skills/analyzeRootCause';
import { calculateBusinessImpact } from '../skills/calculateBusinessImpact';
import type {
  BusinessImpact,
  Message,
  RootCauseAnalysis,
  WorkflowTask,
} from '../types/workflow';

// Diagnosis Agent — reasons over messages + tasks to explain WHY the workflow
// is stuck, and quantifies the business impact in dollars.

export interface DiagnosisAgentInput {
  messages: Message[];
  tasks: WorkflowTask[];
  workflowType: string;
  revenueLossPerDay: number;
  currentDelayDays: number;
  targetDelayDays: number;
}

export interface DiagnosisAgentOutput {
  rootCause: RootCauseAnalysis;
  impact: BusinessImpact;
  skillsUsed: string[];
}

export function runDiagnosisAgent(input: DiagnosisAgentInput): DiagnosisAgentOutput {
  const rootCause = analyzeRootCause({
    messages: input.messages,
    tasks: input.tasks,
    workflowType: input.workflowType,
  });

  const impact = calculateBusinessImpact({
    currentDelayDays: input.currentDelayDays,
    targetDelayDays: input.targetDelayDays,
    revenueLossPerDay: input.revenueLossPerDay,
  });

  return {
    rootCause,
    impact,
    skillsUsed: ['analyzeRootCause', 'calculateBusinessImpact'],
  };
}
