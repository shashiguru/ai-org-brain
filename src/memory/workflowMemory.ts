import type { MemoryEntry } from '../types/workflow';

// Long-term workflow memory. In production this would be backed by a vector
// store (e.g. embeddings of past incidents + resolutions) and retrieved via
// Claude's reasoning layer. For the MVP we use a small curated set.

export const workflowMemory: MemoryEntry[] = [
  {
    workflowType: 'Maintenance Approval',
    pastIssue: 'Finance approval delay',
    fixApplied: 'Escalated to Regional Head and assigned backup reviewer',
    result: 'Saved 2 days in approval cycle',
  },
  {
    workflowType: 'Vendor Onboarding',
    pastIssue: 'Legal review queue congestion',
    fixApplied: 'Parallelised compliance and legal checks',
    result: 'Reduced onboarding from 11 to 6 days',
  },
  {
    workflowType: 'Capex Request',
    pastIssue: 'Regional sign-off bottleneck',
    fixApplied: 'Introduced threshold-based auto-approval + backup approver',
    result: 'Cleared 60% of requests without escalation',
  },
];

export function findRelevantMemory(workflowType: string): MemoryEntry | undefined {
  return workflowMemory.find(
    (m) => m.workflowType.toLowerCase() === workflowType.toLowerCase(),
  );
}
