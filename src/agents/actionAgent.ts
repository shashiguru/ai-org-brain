import { triggerAction, type ActionType } from '../skills/triggerAction';
import type { ActionResult } from '../types/workflow';

// Action Agent — Genspark-style orchestration layer.
// Executes a recommended fix as a sequence of concrete enterprise actions.
//
// TODO(genspark): wire each ActionType to a Genspark Super Agent recipe.

export interface ActionAgentOutput {
  actions: ActionResult[];
  summary: string;
  skillsUsed: string[];
}

const DEFAULT_ACTIONS: ActionType[] = [
  'notify_regional_head',
  'assign_finance_backup',
  'escalate_maintenance_approval',
  'update_workflow_status',
];

export function runActionAgent(
  actions: ActionType[] = DEFAULT_ACTIONS,
): ActionAgentOutput {
  const results = actions.map((a) => triggerAction(a));

  return {
    actions: results,
    summary: 'Expected completion improved by 2 days.',
    skillsUsed: ['triggerAction'],
  };
}
