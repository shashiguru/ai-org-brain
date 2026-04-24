import {
  type SupervisorResult,
  buildFallbackSupervisor,
} from '../utils/fallbackData.js';
import type { WorkflowPayload } from '../utils/workflowContext.js';
import { runAnalyzerAgent } from './analyzerAgent.js';
import { runDiagnosisAgent } from './diagnosisAgent.js';
import { runSimulationAgent } from './simulationAgent.js';

// Supervisor Agent — controlled agentic swarm orchestrator.
// 1. Holds the plan.
// 2. Calls Analyzer → Diagnosis → Simulation in sequence.
// 3. Builds the agentTrace from real subagent outputs.
// 4. Returns the single combined payload the UI renders.
// Every subagent falls back to deterministic data if its Claude call fails, so
// the supervisor always returns a complete object even with no API key.

export interface SupervisorRunResult {
  data: SupervisorResult;
  source: 'claude' | 'fallback' | 'partial';
  warnings: string[];
}

export async function runSupervisorAgent(
  payload: WorkflowPayload,
): Promise<SupervisorRunResult> {
  const fallback = buildFallbackSupervisor(payload);
  const warnings: string[] = [];
  const sources: Array<'claude' | 'fallback'> = [];

  const analyzer = await runAnalyzerAgent(payload);
  sources.push(analyzer.source);
  if (analyzer.error) warnings.push(`Analyzer: ${analyzer.error}`);

  const diagnosis = await runDiagnosisAgent(payload, analyzer.data);
  sources.push(diagnosis.source);
  if (diagnosis.error) warnings.push(`Diagnosis: ${diagnosis.error}`);

  const simulation = await runSimulationAgent(payload, diagnosis.data);
  sources.push(simulation.source);
  if (simulation.error) warnings.push(`Simulation: ${simulation.error}`);

  const plan: SupervisorResult['plan'] = [
    { step: 'extract_workflow', agent: 'Analyzer Agent', skill: 'extractWorkflow', status: 'completed' },
    { step: 'detect_bottlenecks', agent: 'Analyzer Agent', skill: 'detectBottlenecks', status: 'completed' },
    { step: 'analyze_root_cause', agent: 'Diagnosis Agent', skill: 'analyzeRootCause', status: 'completed' },
    { step: 'calculate_impact', agent: 'Diagnosis Agent', skill: 'calculateBusinessImpact', status: 'completed' },
    { step: 'simulate_fix', agent: 'Simulation Agent', skill: 'simulateFix', status: 'completed' },
    { step: 'recommend_actions', agent: 'Action Agent', skill: 'triggerAction', status: 'pending' },
  ];

  const trace: SupervisorResult['agentTrace'] = [
    {
      agent: 'Planner Agent',
      summary: `Decomposed "Resolve bottlenecks in ${payload.businessParams.workflowType} workflow" into ${plan.length} skill-backed steps.`,
      skillsUsed: ['planning'],
      status: 'completed',
    },
    {
      agent: 'Analyzer Agent',
      summary: `Mapped ${analyzer.data.workflowSteps.length} workflow steps and flagged ${analyzer.data.bottlenecks.length} bottlenecks${analyzer.source === 'claude' ? ' via Claude.' : ' (fallback).'}`,
      skillsUsed: ['extractWorkflow', 'detectBottlenecks'],
      status: 'completed',
    },
    {
      agent: 'Diagnosis Agent',
      summary: `${diagnosis.data.primaryCause} Revenue risk quantified at $${diagnosis.data.businessImpact.revenueRisk.toLocaleString()}${diagnosis.source === 'claude' ? ' (Claude-generated).' : ' (fallback).'}`,
      skillsUsed: ['analyzeRootCause', 'calculateBusinessImpact'],
      status: 'completed',
    },
    {
      agent: 'Simulation Agent',
      summary: `Predicted delay ${simulation.data.before.delayDays}d → ${simulation.data.after.delayDays}d, health ${simulation.data.before.healthScore}% → ${simulation.data.after.healthScore}%${simulation.source === 'claude' ? ' (Claude-generated).' : ' (fallback).'}`,
      skillsUsed: ['simulateFix'],
      status: 'completed',
    },
    {
      agent: 'Action Agent',
      summary: 'Prepared Genspark-style orchestration recipes for the recommended fix. Awaiting operator approval.',
      skillsUsed: ['triggerAction'],
      status: 'pending',
    },
  ];

  const recommendedActions = deriveRecommendedActions(
    simulation.data.recommendedFix,
    fallback.recommendedActions,
  );

  const combined: SupervisorResult = {
    plan,
    agentTrace: trace,
    workflowSteps: analyzer.data.workflowSteps,
    bottlenecks: analyzer.data.bottlenecks,
    alerts: analyzer.data.alerts,
    rootCause: diagnosis.data.rootCause,
    primaryCause: diagnosis.data.primaryCause,
    contributingFactors: diagnosis.data.contributingFactors,
    businessImpact: diagnosis.data.businessImpact,
    simulation: simulation.data,
    memoryInsight: diagnosis.data.memoryInsight,
    recommendedActions,
  };

  const allClaude = sources.every((s) => s === 'claude');
  const allFallback = sources.every((s) => s === 'fallback');
  const source: SupervisorRunResult['source'] = allClaude
    ? 'claude'
    : allFallback
      ? 'fallback'
      : 'partial';

  combined.meta = { source, warnings: warnings.length ? warnings : undefined };

  return { data: combined, source, warnings };
}

function deriveRecommendedActions(
  recommendedFix: string,
  fallback: string[],
): string[] {
  const actions = new Set<string>();
  const fix = (recommendedFix || '').toLowerCase();

  if (/regional|escalat/.test(fix)) {
    actions.add('Notify Regional Head with full workflow context');
  }
  if (/finance|backup|reviewer|budget/.test(fix)) {
    actions.add('Assign Finance backup reviewer to the budget review task');
  }
  if (/approv|maintenance|p1|priority/.test(fix)) {
    actions.add('Escalate maintenance approval priority to P1');
  }
  if (/parallel|concurrent/.test(fix)) {
    actions.add('Parallelise Finance review with Site Manager approval');
  }
  if (/vendor|estimate/.test(fix)) {
    actions.add('Reshare vendor estimate to Finance with read-receipt');
  }
  actions.add('Sync workflow status across Teams, SAP PM, and Org Brain memory');

  return actions.size > 0 ? Array.from(actions) : fallback;
}
