import { buildFallbackGenspark } from '../utils/fallbackData.js';

// Genspark Action Agent — Genspark-style orchestration. This does NOT call a
// real Genspark API; instead it produces a dynamic, plausible action plan and
// workflow state diff driven by the recommended fix string. The shape matches
// the contract described in the product spec.

export interface GensparkAction {
  title: string;
  description: string;
  timestamp: string;
}

export interface GensparkWorkflowUpdate {
  taskId: string;
  from: string;
  to: string;
}

export interface GensparkActionResult {
  provider: 'Genspark Orchestration';
  status: 'success' | 'failed';
  actions: GensparkAction[];
  workflowUpdates: GensparkWorkflowUpdate[];
  recommendedFix: string;
  note: string;
}

export interface GensparkInput {
  recommendedFix: string;
  workflowSteps?: Array<{ id: string; title?: string; owner?: string; status: string }>;
}

export function runGensparkActionAgent(input: GensparkInput): GensparkActionResult {
  const fix = (input.recommendedFix || '').trim();
  const base = buildFallbackGenspark(fix || 'Escalate to Regional Head and assign a Finance backup reviewer.');

  const nowIso = () => new Date().toISOString();

  const actions: GensparkAction[] = [];

  const fixLower = fix.toLowerCase();

  if (/regional|escalat/i.test(fix)) {
    actions.push({
      title: 'Notify Regional Head',
      description:
        'Priority Teams message + email brief dispatched with full workflow context and $ exposure summary.',
      timestamp: nowIso(),
    });
  }
  if (/finance|backup|reviewer|budget/i.test(fix)) {
    actions.push({
      title: 'Assign Finance Backup Reviewer',
      description:
        'Reassigned "Review budget" to the Finance backup reviewer pool with a 24-hour SLA.',
      timestamp: nowIso(),
    });
  }
  if (/approv|maintenance|p1|priority/i.test(fix)) {
    actions.push({
      title: 'Escalate Maintenance Approval',
      description:
        'Raised the Site Manager queue priority to P1 and unblocked the approval step.',
      timestamp: nowIso(),
    });
  }
  if (/parallel|concurrent/i.test(fix)) {
    actions.push({
      title: 'Parallelise Approval Chain',
      description:
        'Reconfigured the workflow so Finance review runs in parallel with the Site Manager approval instead of sequentially.',
      timestamp: nowIso(),
    });
  }
  if (/vendor|estimate/i.test(fix)) {
    actions.push({
      title: 'Reshare Vendor Estimate',
      description:
        'Auto-forwarded the vendor estimate and receipt confirmation to Finance with a read-receipt request.',
      timestamp: nowIso(),
    });
  }

  actions.push({
    title: 'Update Workflow Status',
    description:
      'Synced workflow state to SAP PM, Teams channel, and the Org Brain long-term memory so future incidents can recall this resolution.',
    timestamp: nowIso(),
  });

  const uniqueActions = dedupe(actions);

  const workflowUpdates: GensparkWorkflowUpdate[] = [];
  const steps = input.workflowSteps || [];
  const blocked = steps.find((s) => s.status === 'Blocked');
  const delayed = steps.find((s) => s.status === 'Delayed');
  const pending = steps.find((s) => s.status === 'Pending');

  if (delayed)
    workflowUpdates.push({
      taskId: delayed.id,
      from: delayed.status,
      to: 'Escalated',
    });
  if (blocked)
    workflowUpdates.push({
      taskId: blocked.id,
      from: blocked.status,
      to: 'In Progress',
    });
  if (pending)
    workflowUpdates.push({
      taskId: pending.id,
      from: pending.status,
      to: 'In Progress',
    });

  const finalUpdates =
    workflowUpdates.length > 0 ? workflowUpdates : base.workflowUpdates;

  const hint = fixLower
    ? 'Genspark-style orchestration dispatched the recipe derived from the recommended fix.'
    : 'Genspark-style orchestration dispatched the default unblock recipe.';

  return {
    provider: 'Genspark Orchestration',
    status: 'success',
    actions: uniqueActions.length > 0 ? uniqueActions : base.actions,
    workflowUpdates: finalUpdates,
    recommendedFix: fix || base.recommendedFix,
    note: `${hint} This is a mocked Genspark-style execution — no external Genspark API was called.`,
  };
}

function dedupe(actions: GensparkAction[]): GensparkAction[] {
  const seen = new Set<string>();
  const out: GensparkAction[] = [];
  for (const a of actions) {
    if (seen.has(a.title)) continue;
    seen.add(a.title);
    out.push(a);
  }
  return out;
}
