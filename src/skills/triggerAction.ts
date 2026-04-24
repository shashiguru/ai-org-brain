import type { ActionResult } from '../types/workflow';

// Skill: triggerAction
// Mocked orchestration layer — in production this is executed by Genspark,
// which dispatches the action to Teams / Outlook / SAP / Jira / ServiceNow etc.
//
// TODO(genspark): replace with Genspark action orchestration API calls.
// Each action here maps to a Genspark "Super Agent" action recipe.

export type ActionType =
  | 'notify_regional_head'
  | 'assign_finance_backup'
  | 'escalate_maintenance_approval'
  | 'update_workflow_status';

const ACTION_LABELS: Record<ActionType, string> = {
  notify_regional_head: 'Regional Head notified',
  assign_finance_backup: 'Finance Backup Reviewer assigned',
  escalate_maintenance_approval: 'Maintenance approval escalated',
  update_workflow_status: 'Workflow status updated',
};

const ACTION_DETAILS: Record<ActionType, string> = {
  notify_regional_head:
    'Genspark dispatched a priority Teams + email brief to Kavitha Menon with full context.',
  assign_finance_backup:
    'Genspark reassigned "Review budget" to the Finance backup reviewer pool (SLA: 24h).',
  escalate_maintenance_approval:
    'Genspark raised approval priority to P1 and unblocked the Site Manager queue.',
  update_workflow_status:
    'Workflow state synced across SAP PM, Teams channel, and the Org Brain memory.',
};

export function triggerAction(action: ActionType): ActionResult {
  return {
    actionId: action,
    label: ACTION_LABELS[action],
    status: 'success',
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    detail: ACTION_DETAILS[action],
  };
}
