import type { AgentPlan } from '../types/workflow';

// Planner Agent — produces the reasoning plan that the Supervisor executes.
// Claude-style planning: decompose the goal into ordered, skill-backed steps.
//
// TODO(claude): replace static plan with a Claude prompt that plans dynamically
// based on workflow type, severity, and available skills.

export function runPlannerAgent(goal: string): AgentPlan {
  return {
    goal,
    steps: [
      {
        step: 'extract_workflow',
        label: 'Extract workflow from messages & tasks',
        agent: 'Analyzer Agent',
      },
      {
        step: 'detect_bottleneck',
        label: 'Detect bottlenecks and blockers',
        agent: 'Analyzer Agent',
      },
      {
        step: 'analyze_root_cause',
        label: 'Diagnose root cause with memory',
        agent: 'Diagnosis Agent',
      },
      {
        step: 'calculate_impact',
        label: 'Quantify business & revenue impact',
        agent: 'Diagnosis Agent',
      },
      {
        step: 'simulate_fix',
        label: 'Simulate recommended intervention',
        agent: 'Simulation Agent',
      },
      {
        step: 'recommend_action',
        label: 'Recommend Genspark actions',
        agent: 'Action Agent',
      },
    ],
  };
}
