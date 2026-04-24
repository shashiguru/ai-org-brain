import type { BusinessImpact, SimulationResult } from '../types/workflow';

// Skill: simulateFix
// Predicts the outcome of applying a recommended intervention. In production,
// Claude would run a what-if reasoning step over the workflow graph + memory.
//
// TODO(claude): upgrade to Claude-powered simulation that reasons about multiple
// possible fixes and ranks them.

export interface SimulateFixInput {
  impact: BusinessImpact;
  targetDelayDays: number;
  recommendedFix?: string;
}

export function simulateFix({
  impact,
  targetDelayDays,
  recommendedFix = 'Escalate to Regional Head and assign Finance Backup Reviewer.',
}: SimulateFixInput): SimulationResult {
  const daysSaved = Math.max(0, impact.delayDays - targetDelayDays);
  const potentialSaving = daysSaved * impact.revenueLossPerDay;

  return {
    before: {
      delayDays: impact.delayDays,
      revenueRisk: impact.currentImpact,
      healthScore: impact.healthScoreBefore,
    },
    after: {
      delayDays: targetDelayDays,
      potentialSaving,
      healthScore: impact.healthScoreAfter,
    },
    recommendedFix,
    daysSaved,
  };
}
