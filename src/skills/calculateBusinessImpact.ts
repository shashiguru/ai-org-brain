import type { BusinessImpact } from '../types/workflow';

// Skill: calculateBusinessImpact
// Converts workflow delay into dollar risk + workflow health score. Deterministic
// math; LLM is not required but Claude can justify assumptions in production.

export interface CalculateImpactInput {
  currentDelayDays: number;
  targetDelayDays: number;
  revenueLossPerDay: number;
  healthScoreBefore?: number;
  healthScoreAfter?: number;
}

export function calculateBusinessImpact({
  currentDelayDays,
  targetDelayDays,
  revenueLossPerDay,
  healthScoreBefore = 62,
  healthScoreAfter = 87,
}: CalculateImpactInput): BusinessImpact {
  const currentImpact = currentDelayDays * revenueLossPerDay;
  const residualImpact = targetDelayDays * revenueLossPerDay;
  const potentialSaving = Math.max(0, currentImpact - residualImpact);

  return {
    delayDays: currentDelayDays,
    revenueLossPerDay,
    currentImpact,
    potentialSaving,
    healthScoreBefore,
    healthScoreAfter,
  };
}
