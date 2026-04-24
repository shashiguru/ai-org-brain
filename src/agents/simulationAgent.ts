import { simulateFix } from '../skills/simulateFix';
import type { BusinessImpact, SimulationResult } from '../types/workflow';

// Simulation Agent — runs what-if analysis on the proposed fix.

export interface SimulationAgentInput {
  impact: BusinessImpact;
  targetDelayDays: number;
  recommendedFix?: string;
}

export interface SimulationAgentOutput {
  simulation: SimulationResult;
  skillsUsed: string[];
}

export function runSimulationAgent(
  input: SimulationAgentInput,
): SimulationAgentOutput {
  const simulation = simulateFix({
    impact: input.impact,
    targetDelayDays: input.targetDelayDays,
    recommendedFix: input.recommendedFix,
  });

  return {
    simulation,
    skillsUsed: ['simulateFix'],
  };
}
