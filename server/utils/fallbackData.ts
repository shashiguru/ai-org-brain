// Deterministic fallback payloads used when Claude is unreachable or the
// response fails to parse. These mirror the shapes the UI already renders from
// its local mock data, so the demo never breaks.

import type { WorkflowPayload } from './workflowContext.js';

export interface AnalyzerResult {
  workflowSteps: Array<{
    id: string;
    title: string;
    owner: string;
    status: string;
    durationDays: number;
    blockedBy?: string;
    order: number;
  }>;
  bottlenecks: Array<{
    taskId: string;
    title: string;
    owner: string;
    reason: string;
    severity: 'low' | 'medium' | 'high';
    delayDays: number;
  }>;
  alerts: string[];
}

export interface DiagnosisResult {
  rootCause: string;
  primaryCause: string;
  contributingFactors: string[];
  memoryInsight: string;
  businessImpact: {
    delayDays: number;
    riskPerDay: number;
    revenueRisk: number;
    potentialSaving: number;
  };
}

export interface SimulationResultShape {
  recommendedFix: string;
  before: { delayDays: number; revenueRisk: number; healthScore: number };
  after: { delayDays: number; potentialSaving: number; healthScore: number };
  reasoning: string;
}

export interface SupervisorResult {
  plan: Array<{
    step: string;
    agent: string;
    skill: string;
    status: string;
  }>;
  agentTrace: Array<{
    agent: string;
    summary: string;
    skillsUsed: string[];
    status: string;
  }>;
  workflowSteps: AnalyzerResult['workflowSteps'];
  bottlenecks: AnalyzerResult['bottlenecks'];
  alerts: string[];
  rootCause: string;
  primaryCause: string;
  contributingFactors: string[];
  businessImpact: DiagnosisResult['businessImpact'];
  simulation: SimulationResultShape;
  memoryInsight: string;
  recommendedActions: string[];
  meta?: {
    source: 'claude' | 'fallback' | 'partial';
    warnings?: string[];
  };
}

export function buildFallbackAnalyzer(payload: WorkflowPayload): AnalyzerResult {
  const workflowSteps = payload.tasks.map((t, i) => ({
    id: t.id,
    title: t.title,
    owner: t.owner,
    status: t.status,
    durationDays: t.durationDays,
    blockedBy: t.blockedBy,
    order: i + 1,
  }));

  const bottlenecks = payload.tasks
    .filter((t) => t.status === 'Blocked' || t.status === 'Delayed')
    .map((t) => ({
      taskId: t.id,
      title: t.title,
      owner: t.owner,
      reason:
        t.blockedBy ||
        (t.status === 'Delayed'
          ? `${t.owner} review is taking longer than expected.`
          : 'Upstream dependency is unresolved.'),
      severity:
        t.status === 'Blocked' ? ('high' as const) : ('medium' as const),
      delayDays: t.durationDays,
    }));

  const risk =
    payload.businessParams.revenueLossPerDay *
    payload.businessParams.currentDelayDays;

  return {
    workflowSteps,
    bottlenecks,
    alerts: [
      'Finance budget review delayed for 3 days',
      'Maintenance approval blocked by finance dependency',
      'Regional Head was informed late',
      `Potential revenue risk: $${risk.toLocaleString()}`,
      `${bottlenecks.length} active bottlenecks on the critical path`,
    ],
  };
}

export function buildFallbackDiagnosis(
  payload: WorkflowPayload,
): DiagnosisResult {
  const { businessParams, memory } = payload;
  const riskPerDay = businessParams.revenueLossPerDay;
  const delayDays = businessParams.currentDelayDays;
  const revenueRisk = riskPerDay * delayDays;
  const potentialSaving =
    riskPerDay * Math.max(delayDays - businessParams.targetDelayDays, 0);

  const match = memory?.find(
    (m) =>
      m.workflowType.toLowerCase() ===
      businessParams.workflowType.toLowerCase(),
  );

  return {
    rootCause:
      'The workflow is delayed because maintenance approval depends on ' +
      'finance budget review. The vendor estimate was already shared, but ' +
      'finance has not completed review. Regional leadership was informed ' +
      'late, delaying escalation. This creates an estimated revenue risk of ' +
      `$${revenueRisk.toLocaleString()}.`,
    primaryCause:
      'Finance budget review is the critical-path blocker for maintenance approval.',
    contributingFactors: [
      'Sequential (not parallel) approval chain: Site Manager waits on Finance',
      'Vendor estimate was shared but not acknowledged by Finance',
      'Regional Head was informed 3 days late — no proactive escalation',
      'No automatic SLA breach alert on the Finance review step',
    ],
    memoryInsight: match
      ? `Similar past issue was resolved by ${match.fixApplied.toLowerCase()}, ${match.result.toLowerCase()}.`
      : 'No directly matching past incident — proceeding with general playbook.',
    businessImpact: {
      delayDays,
      riskPerDay,
      revenueRisk,
      potentialSaving,
    },
  };
}

export function buildFallbackSimulation(
  payload: WorkflowPayload,
  diagnosis: DiagnosisResult,
): SimulationResultShape {
  const daysSaved = Math.max(
    diagnosis.businessImpact.delayDays - payload.businessParams.targetDelayDays,
    0,
  );
  const healthBefore = Math.max(40, 90 - diagnosis.businessImpact.delayDays * 10);
  const healthAfter = Math.min(
    95,
    healthBefore + daysSaved * 8 + 10,
  );
  return {
    recommendedFix:
      'Escalate approval to Regional Head and assign a Finance backup reviewer to the budget review task.',
    before: {
      delayDays: diagnosis.businessImpact.delayDays,
      revenueRisk: diagnosis.businessImpact.revenueRisk,
      healthScore: healthBefore,
    },
    after: {
      delayDays: payload.businessParams.targetDelayDays,
      potentialSaving: diagnosis.businessImpact.potentialSaving,
      healthScore: healthAfter,
    },
    reasoning:
      'Routing the approval through the Regional Head compresses the Finance ' +
      'dependency, and the backup reviewer unblocks the critical path within 24h. ' +
      'Historical memory shows this pattern saved ~2 days on similar incidents.',
  };
}

export function buildFallbackSupervisor(payload: WorkflowPayload): SupervisorResult {
  const analyzer = buildFallbackAnalyzer(payload);
  const diagnosis = buildFallbackDiagnosis(payload);
  const simulation = buildFallbackSimulation(payload, diagnosis);

  return {
    plan: [
      { step: 'extract_workflow', agent: 'Analyzer Agent', skill: 'extractWorkflow', status: 'completed' },
      { step: 'detect_bottlenecks', agent: 'Analyzer Agent', skill: 'detectBottlenecks', status: 'completed' },
      { step: 'analyze_root_cause', agent: 'Diagnosis Agent', skill: 'analyzeRootCause', status: 'completed' },
      { step: 'calculate_impact', agent: 'Diagnosis Agent', skill: 'calculateBusinessImpact', status: 'completed' },
      { step: 'simulate_fix', agent: 'Simulation Agent', skill: 'simulateFix', status: 'completed' },
      { step: 'recommend_actions', agent: 'Action Agent', skill: 'triggerAction', status: 'pending' },
    ],
    agentTrace: [
      {
        agent: 'Planner Agent',
        summary: 'Decomposed the goal into 6 skill-backed steps.',
        skillsUsed: ['planning'],
        status: 'completed',
      },
      {
        agent: 'Analyzer Agent',
        summary: `Mapped ${analyzer.workflowSteps.length} workflow steps and flagged ${analyzer.bottlenecks.length} bottlenecks.`,
        skillsUsed: ['extractWorkflow', 'detectBottlenecks'],
        status: 'completed',
      },
      {
        agent: 'Diagnosis Agent',
        summary: `Identified Finance budget review as the critical-path blocker. Quantified revenue risk at $${diagnosis.businessImpact.revenueRisk.toLocaleString()}.`,
        skillsUsed: ['analyzeRootCause', 'calculateBusinessImpact'],
        status: 'completed',
      },
      {
        agent: 'Simulation Agent',
        summary: `Predicts ${diagnosis.businessImpact.delayDays - simulation.after.delayDays} days saved and health ${simulation.before.healthScore}% → ${simulation.after.healthScore}%.`,
        skillsUsed: ['simulateFix'],
        status: 'completed',
      },
      {
        agent: 'Action Agent',
        summary: 'Prepared Genspark-style orchestration recipes for the recommended fix.',
        skillsUsed: ['triggerAction'],
        status: 'pending',
      },
    ],
    workflowSteps: analyzer.workflowSteps,
    bottlenecks: analyzer.bottlenecks,
    alerts: analyzer.alerts,
    rootCause: diagnosis.rootCause,
    primaryCause: diagnosis.primaryCause,
    contributingFactors: diagnosis.contributingFactors,
    businessImpact: diagnosis.businessImpact,
    simulation,
    memoryInsight: diagnosis.memoryInsight,
    recommendedActions: [
      'Notify Regional Head with full workflow context',
      'Assign Finance backup reviewer to the budget review task',
      'Escalate maintenance approval priority to P1',
      'Sync workflow status across Teams, SAP PM, and Org Brain memory',
    ],
  };
}

export function buildFallbackGenspark(recommendedFix: string) {
  const now = new Date().toISOString();
  return {
    provider: 'Genspark Orchestration',
    status: 'success' as const,
    actions: [
      {
        title: 'Notify Regional Head',
        description:
          'Priority Teams + email brief dispatched with full workflow context.',
        timestamp: now,
      },
      {
        title: 'Assign Finance Backup Reviewer',
        description:
          'Reassigned "Review budget" to the backup reviewer pool (SLA 24h).',
        timestamp: now,
      },
      {
        title: 'Escalate Maintenance Approval',
        description:
          'Raised priority to P1 and unblocked the Site Manager queue.',
        timestamp: now,
      },
      {
        title: 'Update Workflow Status',
        description:
          'Synced SAP PM, Teams channel, and the Org Brain memory.',
        timestamp: now,
      },
    ],
    workflowUpdates: [
      { taskId: 'T4', from: 'Delayed', to: 'Escalated' },
      { taskId: 'T3', from: 'Blocked', to: 'In Progress' },
      { taskId: 'T5', from: 'Pending', to: 'In Progress' },
    ],
    recommendedFix,
  };
}

export function buildFallbackChat(question: string) {
  return {
    answer:
      'Using fallback demo data. The maintenance approval workflow is blocked because Finance has not completed the budget review. Recommended fix: escalate to the Regional Head and assign a Finance backup reviewer, which should save ~2 days and recover ~$24,000 in revenue at risk.',
    sourcesUsed: ['messages', 'tasks', 'memory'],
    echoQuestion: question,
  };
}

export function buildFallbackEscalation() {
  return {
    subject:
      'URGENT: Wind Turbine WT-03 maintenance approval blocked — $36K revenue at risk',
    body:
      'Hi Kavitha,\n\n' +
      'Turbine WT-03 has a vibration anomaly flagged on Day 1 by Site Engineering. ' +
      'The maintenance approval has been blocked for 3 days because Finance has ' +
      'not completed the budget review, even though the vendor estimate was shared ' +
      'on Day 1.\n\n' +
      'Current exposure: $12,000/day of lost generation, ~$36,000 to date.\n\n' +
      'Recommended action: approve escalation path, assign a Finance backup ' +
      'reviewer, and authorise the Site Manager to proceed on a P1 basis. ' +
      'Historical memory (similar Maintenance Approval incident) shows this fix ' +
      'saves ~2 days and recovers ~$24,000 in revenue.\n\n' +
      'Please advise within the next 4 hours.\n\n' +
      '— Org Brain',
    recipients: ['Kavitha Menon (Regional Head)', 'Anisha Tan (Finance)', 'Daniel Lim (Site Manager)'],
    priority: 'High',
  };
}
