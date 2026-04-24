// Core types for the AI Workflow Manager / Org Brain
// Shared across skills, agents, memory, and UI components.

export type TaskStatus =
  | 'Completed'
  | 'In Progress'
  | 'Blocked'
  | 'Delayed'
  | 'Pending'
  | 'Escalated';

export interface Message {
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
  status: TaskStatus;
  durationDays: number;
  blockedBy?: string;
}

export interface WorkflowStep {
  id: string;
  title: string;
  owner: string;
  status: TaskStatus;
  durationDays: number;
  blockedBy?: string;
  order: number;
}

export interface Bottleneck {
  taskId: string;
  title: string;
  owner: string;
  reason: string;
  severity: 'low' | 'medium' | 'high';
  delayDays: number;
}

export interface RootCauseAnalysis {
  summary: string;
  primaryCause: string;
  contributingFactors: string[];
  memoryInsight?: string;
}

export interface BusinessImpact {
  delayDays: number;
  revenueLossPerDay: number;
  currentImpact: number;
  potentialSaving: number;
  healthScoreBefore: number;
  healthScoreAfter: number;
}

export interface SimulationResult {
  before: {
    delayDays: number;
    revenueRisk: number;
    healthScore: number;
  };
  after: {
    delayDays: number;
    potentialSaving: number;
    healthScore: number;
  };
  recommendedFix: string;
  daysSaved: number;
}

export interface ActionResult {
  actionId: string;
  label: string;
  status: 'success' | 'failed' | 'pending';
  timestamp: string;
  detail: string;
}

export interface AgentPlanStep {
  step: string;
  label: string;
  agent: string;
}

export interface AgentPlan {
  goal: string;
  steps: AgentPlanStep[];
}

export interface AgentExecutionTrace {
  agent: string;
  role: string;
  output: string;
  skillsUsed: string[];
}

export interface WorkflowIntelligence {
  plan: AgentPlan;
  workflow: WorkflowStep[];
  bottlenecks: Bottleneck[];
  rootCause: RootCauseAnalysis;
  impact: BusinessImpact;
  simulation: SimulationResult;
  trace: AgentExecutionTrace[];
  alerts: string[];
}

export interface MemoryEntry {
  workflowType: string;
  pastIssue: string;
  fixApplied: string;
  result: string;
}
