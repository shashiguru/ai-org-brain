import type {
  AgentExecutionTrace,
  Message,
  WorkflowIntelligence,
  WorkflowTask,
} from '../types/workflow';
import { runAnalyzerAgent } from './analyzerAgent';
import { runDiagnosisAgent } from './diagnosisAgent';
import { runPlannerAgent } from './plannerAgent';
import { runSimulationAgent } from './simulationAgent';

// Supervisor Agent — top-level Claude-style orchestrator.
// Calls the Planner, then delegates to subagents (Analyzer, Diagnosis, Simulation)
// and assembles a single WorkflowIntelligence payload for the UI.
//
// TODO(claude): wrap each subagent call in a Claude tool-call loop so the
// Supervisor can reason about intermediate results and re-plan if needed.

export interface SupervisorInput {
  messages: Message[];
  tasks: WorkflowTask[];
  workflowType: string;
  revenueLossPerDay: number;
  currentDelayDays: number;
  targetDelayDays: number;
}

export function runSupervisorAgent(input: SupervisorInput): WorkflowIntelligence {
  const trace: AgentExecutionTrace[] = [];

  const plan = runPlannerAgent(`Resolve bottlenecks in ${input.workflowType} workflow`);
  trace.push({
    agent: 'Planner Agent',
    role: 'Decomposed the goal into 6 skill-backed steps',
    output: `Plan: ${plan.steps.map((s) => s.step).join(' → ')}`,
    skillsUsed: [],
  });

  const analyzer = runAnalyzerAgent(input.messages, input.tasks);
  trace.push({
    agent: 'Analyzer Agent',
    role: 'Mapped workflow and detected blockers',
    output: `Extracted ${analyzer.workflow.length} steps, detected ${analyzer.bottlenecks.length} bottlenecks.`,
    skillsUsed: analyzer.skillsUsed,
  });

  const diagnosis = runDiagnosisAgent({
    messages: input.messages,
    tasks: input.tasks,
    workflowType: input.workflowType,
    revenueLossPerDay: input.revenueLossPerDay,
    currentDelayDays: input.currentDelayDays,
    targetDelayDays: input.targetDelayDays,
  });
  trace.push({
    agent: 'Diagnosis Agent',
    role: 'Explained root cause and quantified impact',
    output: `Root cause: ${diagnosis.rootCause.primaryCause} Current risk: $${diagnosis.impact.currentImpact.toLocaleString()}.`,
    skillsUsed: diagnosis.skillsUsed,
  });

  const simulation = runSimulationAgent({
    impact: diagnosis.impact,
    targetDelayDays: input.targetDelayDays,
  });
  trace.push({
    agent: 'Simulation Agent',
    role: 'Simulated recommended fix',
    output: `Predicts ${simulation.simulation.daysSaved} days saved, health ${simulation.simulation.before.healthScore}% → ${simulation.simulation.after.healthScore}%.`,
    skillsUsed: simulation.skillsUsed,
  });

  trace.push({
    agent: 'Action Agent',
    role: 'Ready to orchestrate fix via Genspark',
    output:
      'Prepared: notify Regional Head, assign Finance backup, escalate approval, sync workflow state.',
    skillsUsed: ['triggerAction'],
  });

  const alerts = buildAlerts(analyzer.bottlenecks.length, diagnosis.impact.currentImpact);

  return {
    plan,
    workflow: analyzer.workflow,
    bottlenecks: analyzer.bottlenecks,
    rootCause: diagnosis.rootCause,
    impact: diagnosis.impact,
    simulation: simulation.simulation,
    trace,
    alerts,
  };
}

function buildAlerts(bottleneckCount: number, risk: number): string[] {
  return [
    'Finance budget review delayed for 3 days',
    'Maintenance approval blocked by finance dependency',
    'Regional Head was informed late',
    `Potential revenue risk: $${risk.toLocaleString()}`,
    `${bottleneckCount} active bottlenecks on the critical path`,
  ];
}
