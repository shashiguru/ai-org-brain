import type { Message, WorkflowTask } from '../types/workflow';

// Scenario: Wind turbine WT-03 maintenance approval delay at a Sembcorp wind farm.
// This dataset feeds the agentic pipeline (skills -> agents -> supervisor).
// Replace with real data sources (Teams, email, Jira, SAP, etc.) in production.

export const mockMessages: Message[] = [
  {
    id: 'M1',
    from: 'Priya Raman',
    role: 'Site Engineer',
    text: 'Turbine WT-03 vibration anomaly detected. Need urgent maintenance approval.',
    timestamp: 'Day 1 · 08:14',
  },
  {
    id: 'M2',
    from: 'Daniel Lim',
    role: 'Site Manager',
    text: 'Please confirm budget before we approve downtime.',
    timestamp: 'Day 1 · 10:02',
  },
  {
    id: 'M3',
    from: 'Anisha Tan',
    role: 'Finance',
    text: 'Budget review is pending. Need vendor estimate.',
    timestamp: 'Day 1 · 14:30',
  },
  {
    id: 'M4',
    from: 'Priya Raman',
    role: 'Site Engineer',
    text: 'Vendor estimate was shared yesterday.',
    timestamp: 'Day 2 · 09:15',
  },
  {
    id: 'M5',
    from: 'Marcus Ong',
    role: 'Operations Lead',
    text: 'This is impacting generation. Any update?',
    timestamp: 'Day 2 · 16:40',
  },
  {
    id: 'M6',
    from: 'Anisha Tan',
    role: 'Finance',
    text: 'Approval is still pending.',
    timestamp: 'Day 3 · 11:20',
  },
  {
    id: 'M7',
    from: 'Kavitha Menon',
    role: 'Regional Head',
    text: 'I was not aware this was blocking production.',
    timestamp: 'Day 3 · 17:55',
  },
];

export const mockTasks: WorkflowTask[] = [
  {
    id: 'T1',
    title: 'Detect turbine anomaly',
    owner: 'Site Engineer',
    status: 'Completed',
    durationDays: 0,
  },
  {
    id: 'T2',
    title: 'Submit maintenance request',
    owner: 'Site Engineer',
    status: 'Completed',
    durationDays: 1,
  },
  {
    id: 'T3',
    title: 'Approve maintenance downtime',
    owner: 'Site Manager',
    status: 'Blocked',
    durationDays: 3,
    blockedBy: 'Finance budget approval',
  },
  {
    id: 'T4',
    title: 'Review budget',
    owner: 'Finance',
    status: 'Delayed',
    durationDays: 3,
  },
  {
    id: 'T5',
    title: 'Schedule field team',
    owner: 'Operations',
    status: 'Pending',
    durationDays: 0,
  },
];

// Baseline business parameters for the scenario.
export const mockBusinessParams = {
  revenueLossPerDay: 12000, // USD/day of lost generation
  currentDelayDays: 3,
  targetDelayDays: 1,
  workflowType: 'Maintenance Approval',
};
