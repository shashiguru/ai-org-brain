// Maps the backend supervisor response to the existing frontend types so the
// entire UI can keep consuming `WorkflowIntelligence` without changes.

import type {
  AgentExecutionTrace,
  AgentPlan,
  AgentPlanStep,
  Bottleneck,
  BusinessImpact,
  RootCauseAnalysis,
  SimulationResult,
  TaskStatus,
  WorkflowIntelligence,
  WorkflowStep,
} from '../types/workflow';
import type {
  SupervisorBusinessImpact,
  SupervisorPlanStep,
  SupervisorResponse,
  SupervisorSimulation,
  SupervisorTraceStep,
  SupervisorWorkflowStep,
} from './orgBrainApi';

const VALID_STATUSES: TaskStatus[] = [
  'Completed',
  'In Progress',
  'Blocked',
  'Delayed',
  'Pending',
  'Escalated',
];

function coerceStatus(s: string | undefined): TaskStatus {
  if (!s) return 'Pending';
  const found = VALID_STATUSES.find(
    (v) => v.toLowerCase() === s.toLowerCase(),
  );
  return found ?? 'Pending';
}

function humanize(step: string): string {
  return step
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function mapStep(s: SupervisorWorkflowStep, i: number): WorkflowStep {
  return {
    id: s.id,
    title: s.title,
    owner: s.owner,
    status: coerceStatus(s.status),
    durationDays: typeof s.durationDays === 'number' ? s.durationDays : 0,
    blockedBy: s.blockedBy,
    order: typeof s.order === 'number' ? s.order : i + 1,
  };
}

function mapBottleneck(b: Bottleneck | (Bottleneck & { severity: string })): Bottleneck {
  const severity =
    b.severity === 'high' || b.severity === 'medium' || b.severity === 'low'
      ? b.severity
      : 'medium';
  return {
    taskId: b.taskId,
    title: b.title,
    owner: b.owner,
    reason: b.reason,
    severity,
    delayDays: typeof b.delayDays === 'number' ? b.delayDays : 0,
  };
}

function mapRootCause(r: SupervisorResponse): RootCauseAnalysis {
  return {
    summary: r.rootCause,
    primaryCause:
      r.primaryCause ||
      r.bottlenecks[0]?.reason ||
      'Critical-path blocker not yet identified.',
    contributingFactors:
      r.contributingFactors && r.contributingFactors.length > 0
        ? r.contributingFactors
        : ['No specific contributing factors were surfaced.'],
    memoryInsight: r.memoryInsight,
  };
}

function mapImpact(
  impact: SupervisorBusinessImpact,
  simulation: SupervisorSimulation,
): BusinessImpact {
  return {
    delayDays: impact.delayDays,
    revenueLossPerDay: impact.riskPerDay,
    currentImpact: impact.revenueRisk,
    potentialSaving: impact.potentialSaving,
    healthScoreBefore: simulation.before.healthScore,
    healthScoreAfter: simulation.after.healthScore,
  };
}

function mapSimulation(sim: SupervisorSimulation): SimulationResult {
  return {
    before: {
      delayDays: sim.before.delayDays,
      revenueRisk: sim.before.revenueRisk,
      healthScore: sim.before.healthScore,
    },
    after: {
      delayDays: sim.after.delayDays,
      potentialSaving: sim.after.potentialSaving,
      healthScore: sim.after.healthScore,
    },
    recommendedFix: sim.recommendedFix,
    daysSaved: Math.max(sim.before.delayDays - sim.after.delayDays, 0),
  };
}

function mapPlan(plan: SupervisorPlanStep[], workflowType: string): AgentPlan {
  const steps: AgentPlanStep[] = plan.map((s) => ({
    step: s.step,
    label: humanize(s.step),
    agent: s.agent,
  }));
  return {
    goal: `Resolve bottlenecks in ${workflowType} workflow`,
    steps,
  };
}

function mapTrace(trace: SupervisorTraceStep[]): AgentExecutionTrace[] {
  return trace.map((t) => ({
    agent: t.agent,
    role: t.summary,
    output: t.summary,
    skillsUsed: Array.isArray(t.skillsUsed) ? t.skillsUsed : [],
  }));
}

export function mapSupervisorResponse(
  response: SupervisorResponse,
  workflowType: string,
): WorkflowIntelligence {
  return {
    plan: mapPlan(response.plan, workflowType),
    workflow: response.workflowSteps.map(mapStep),
    bottlenecks: response.bottlenecks.map(mapBottleneck),
    rootCause: mapRootCause(response),
    impact: mapImpact(response.businessImpact, response.simulation),
    simulation: mapSimulation(response.simulation),
    trace: mapTrace(response.agentTrace),
    alerts: response.alerts ?? [],
  };
}

export function mergeSimulationIntoIntel(
  intel: WorkflowIntelligence,
  simulation: SupervisorSimulation,
): WorkflowIntelligence {
  const mapped = mapSimulation(simulation);
  return {
    ...intel,
    simulation: mapped,
    impact: {
      ...intel.impact,
      healthScoreBefore: simulation.before.healthScore,
      healthScoreAfter: simulation.after.healthScore,
      potentialSaving: simulation.after.potentialSaving,
    },
  };
}
