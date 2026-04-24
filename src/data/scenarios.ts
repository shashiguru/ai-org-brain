// All demo scenarios for the Org Brain home page.
// Each scenario carries its own messages, tasks, and business params
// so the full agentic pipeline runs independently per workflow.

import type { Message, WorkflowTask } from '../types/workflow';

export type ScenarioStatus = 'critical' | 'at-risk';

export interface ScenarioBusinessParams {
  revenueLossPerDay: number;
  currentDelayDays: number;
  targetDelayDays: number;
  workflowType: string;
}

export interface ScenarioData {
  id: string;
  sector: string;        // e.g. "RENEWABLES"
  sectorType: string;    // e.g. "WIND"
  title: string;
  subtitle: string;      // location / unit
  description: string;
  status: ScenarioStatus;
  accentColor: string;   // tailwind color class prefix for icon bg
  blockedCount: number;
  pendingCount: number;
  totalSteps: number;
  completedSteps: number;
  messages: Message[];
  tasks: WorkflowTask[];
  businessParams: ScenarioBusinessParams;
}

// ─────────────────────────────────────────────────────────────────────────────
// Scenario 1 — Wind Turbine Maintenance (existing data)
// ─────────────────────────────────────────────────────────────────────────────
const windMessages: Message[] = [
  { id: 'M1', from: 'Priya Raman', role: 'Site Engineer', text: 'Turbine WT-03 vibration anomaly detected. Need urgent maintenance approval.', timestamp: 'Day 1 · 08:14' },
  { id: 'M2', from: 'Daniel Lim', role: 'Site Manager', text: 'Please confirm budget before we approve downtime.', timestamp: 'Day 1 · 10:02' },
  { id: 'M3', from: 'Anisha Tan', role: 'Finance', text: 'Budget review is pending. Need vendor estimate.', timestamp: 'Day 1 · 14:30' },
  { id: 'M4', from: 'Priya Raman', role: 'Site Engineer', text: 'Vendor estimate was shared yesterday.', timestamp: 'Day 2 · 09:15' },
  { id: 'M5', from: 'Marcus Ong', role: 'Operations Lead', text: 'This is impacting generation. Any update?', timestamp: 'Day 2 · 16:40' },
  { id: 'M6', from: 'Anisha Tan', role: 'Finance', text: 'Approval is still pending.', timestamp: 'Day 3 · 11:20' },
  { id: 'M7', from: 'Kavitha Menon', role: 'Regional Head', text: 'I was not aware this was blocking production.', timestamp: 'Day 3 · 17:55' },
];

const windTasks: WorkflowTask[] = [
  { id: 'T1', title: 'Detect turbine anomaly', owner: 'Site Engineer', status: 'Completed', durationDays: 0 },
  { id: 'T2', title: 'Submit maintenance request', owner: 'Site Engineer', status: 'Completed', durationDays: 1 },
  { id: 'T3', title: 'Approve maintenance downtime', owner: 'Site Manager', status: 'Blocked', durationDays: 3, blockedBy: 'Finance budget approval' },
  { id: 'T4', title: 'Review budget', owner: 'Finance', status: 'Delayed', durationDays: 3 },
  { id: 'T5', title: 'Schedule field team', owner: 'Operations', status: 'Pending', durationDays: 0 },
  { id: 'T6', title: 'Execute maintenance', owner: 'Field Team', status: 'Pending', durationDays: 0 },
];

// ─────────────────────────────────────────────────────────────────────────────
// Scenario 2 — Solar Farm Inverter Fleet Replacement
// ─────────────────────────────────────────────────────────────────────────────
const solarMessages: Message[] = [
  { id: 'M1', from: 'Wei Lin', role: 'Asset Manager', text: 'Inverter bank degradation confirmed — efficiency down 18%. Ten units need replacement before Q3 peak.', timestamp: 'Day 1 · 07:45' },
  { id: 'M2', from: 'James Koh', role: 'Procurement', text: 'RFQ submitted. Three vendors shortlisted. Total CAPEX request: $2.1M. Routing for Finance approval.', timestamp: 'Day 1 · 13:10' },
  { id: 'M3', from: 'Sandra Lee', role: 'Finance', text: 'CAPEX above $1M requires Legal sign-off before we can approve. Escalating to Legal.', timestamp: 'Day 2 · 09:30' },
  { id: 'M4', from: 'Rajan Pillai', role: 'Legal', text: 'Reviewing overseas vendor compliance. Need additional documentation — ISO certs and local agent disclosure.', timestamp: 'Day 2 · 15:55' },
  { id: 'M5', from: 'Wei Lin', role: 'Asset Manager', text: 'Generation output dropped another 4% today. Missing monthly Q3 production target.', timestamp: 'Day 3 · 08:20' },
  { id: 'M6', from: 'James Koh', role: 'Procurement', text: 'Vendor has provided all requested documents. Legal review should be unblocked.', timestamp: 'Day 3 · 14:00' },
  { id: 'M7', from: 'Rajan Pillai', role: 'Legal', text: 'Still pending second review. Compliance checklist has one open item.', timestamp: 'Day 4 · 11:45' },
  { id: 'M8', from: 'Kavitha Menon', role: 'Regional Head', text: 'What is the latest on the Jurong inverter replacement? We are behind target.', timestamp: 'Day 4 · 16:30' },
];

const solarTasks: WorkflowTask[] = [
  { id: 'T1', title: 'Raise inverter replacement RFQ', owner: 'Procurement', status: 'Completed', durationDays: 0 },
  { id: 'T2', title: 'Evaluate vendor proposals', owner: 'Asset Manager', status: 'Completed', durationDays: 1 },
  { id: 'T3', title: 'Submit $2.1M CAPEX request', owner: 'Finance', status: 'Completed', durationDays: 1 },
  { id: 'T4', title: 'Finance & Legal CAPEX approval', owner: 'Finance', status: 'Blocked', durationDays: 4, blockedBy: 'Legal compliance review pending' },
  { id: 'T5', title: 'Legal compliance review', owner: 'Legal', status: 'Delayed', durationDays: 4 },
  { id: 'T6', title: 'Schedule installation crew', owner: 'Operations', status: 'Pending', durationDays: 0 },
];

// ─────────────────────────────────────────────────────────────────────────────
// Scenario 3 — Water Treatment Permit Renewal (CRITICAL)
// ─────────────────────────────────────────────────────────────────────────────
const waterMessages: Message[] = [
  { id: 'M1', from: 'Arun Kumar', role: 'Plant Director', text: 'Operating permit renewal submitted to PUB. Expiry in 12 days. Tracking closely.', timestamp: 'Day 1 · 08:00' },
  { id: 'M2', from: 'PUB Portal', role: 'Regulator', text: 'Application received. Initial assessment commenced. Estimated review: 5 business days.', timestamp: 'Day 1 · 09:15' },
  { id: 'M3', from: 'Grace Tan', role: 'Compliance Officer', text: 'PUB technical review is requesting supplementary data — updated effluent analysis report.', timestamp: 'Day 3 · 11:00' },
  { id: 'M4', from: 'Arun Kumar', role: 'Plant Director', text: 'Effluent report was included in the original submission. Escalating to PUB liaison.', timestamp: 'Day 3 · 14:30' },
  { id: 'M5', from: 'PUB Liaison', role: 'Regulator', text: 'Report found. However, a new format is required under the 2025 framework update. Please resubmit.', timestamp: 'Day 4 · 09:00' },
  { id: 'M6', from: 'Grace Tan', role: 'Compliance Officer', text: 'Reformatting report now. This will take at least 2 days.', timestamp: 'Day 4 · 10:45' },
  { id: 'M7', from: 'Legal Counsel', role: 'Legal', text: 'Operating without a valid permit after expiry triggers a mandatory shutdown. We need escalation.', timestamp: 'Day 5 · 08:30' },
  { id: 'M8', from: 'Kavitha Menon', role: 'Regional Head', text: 'This is now a P0. Any permit lapse at a PUB-regulated plant is unacceptable. What do we need?', timestamp: 'Day 5 · 10:00' },
];

const waterTasks: WorkflowTask[] = [
  { id: 'T1', title: 'Compile permit renewal documentation', owner: 'Compliance Officer', status: 'Completed', durationDays: 1 },
  { id: 'T2', title: 'Submit to PUB regulatory portal', owner: 'Compliance Officer', status: 'Completed', durationDays: 0 },
  { id: 'T3', title: 'Initial PUB assessment', owner: 'Regulator', status: 'Completed', durationDays: 2 },
  { id: 'T4', title: 'PUB technical review', owner: 'Regulator', status: 'Blocked', durationDays: 5, blockedBy: 'Awaiting reformatted effluent report' },
  { id: 'T5', title: 'Reformat and resubmit effluent report', owner: 'Compliance Officer', status: 'Delayed', durationDays: 5 },
  { id: 'T6', title: 'Permit issued and operational clearance', owner: 'Plant Director', status: 'Pending', durationDays: 0 },
];

// ─────────────────────────────────────────────────────────────────────────────
// Scenario 4 — Waste-to-Energy Feedstock Contract
// ─────────────────────────────────────────────────────────────────────────────
const wteMessages: Message[] = [
  { id: 'M1', from: 'Leon Wee', role: 'Supply Chain Manager', text: 'Master feedstock agreement with NEA drafted. Routing for internal review before legal sign-off.', timestamp: 'Day 1 · 09:00' },
  { id: 'M2', from: 'Ops Team', role: 'Operations', text: 'Contract terms reviewed. Tonnage volumes and gate fee rates approved from our side.', timestamp: 'Day 1 · 15:00' },
  { id: 'M3', from: 'Michelle Loh', role: 'Legal', text: 'Two redline items on indemnity and force majeure clauses. Sending back to NEA for revision.', timestamp: 'Day 1 · 18:10' },
  { id: 'M4', from: 'Leon Wee', role: 'Supply Chain Manager', text: 'NEA has not responded to the redline. Q3 supply window opens in 2 days.', timestamp: 'Day 2 · 10:30' },
  { id: 'M5', from: 'Sandra Lim', role: 'Finance', text: 'Finance cannot sign off until Legal clears the redline. Contract terms not locked.', timestamp: 'Day 2 · 11:00' },
  { id: 'M6', from: 'Leon Wee', role: 'Supply Chain Manager', text: 'If we miss the Q3 window, we will need to source spot feedstock at 30% premium.', timestamp: 'Day 2 · 16:45' },
  { id: 'M7', from: 'Kavitha Menon', role: 'Regional Head', text: 'Get NEA on a call today. We cannot afford spot pricing for Q3.', timestamp: 'Day 2 · 17:30' },
];

const wteTasks: WorkflowTask[] = [
  { id: 'T1', title: 'Draft master feedstock agreement', owner: 'Supply Chain', status: 'Completed', durationDays: 0 },
  { id: 'T2', title: 'Internal operations review', owner: 'Operations', status: 'Completed', durationDays: 1 },
  { id: 'T3', title: 'Legal redline review', owner: 'Legal', status: 'Blocked', durationDays: 2, blockedBy: 'Awaiting NEA 2nd redline response' },
  { id: 'T4', title: 'Finance signoff on contract terms', owner: 'Finance', status: 'Delayed', durationDays: 2 },
  { id: 'T5', title: 'Contract execution and supplier notification', owner: 'Supply Chain', status: 'Pending', durationDays: 0 },
];

// ─────────────────────────────────────────────────────────────────────────────
// Export
// ─────────────────────────────────────────────────────────────────────────────
export const SCENARIOS: ScenarioData[] = [
  {
    id: 'wind-turbine',
    sector: 'RENEWABLES',
    sectorType: 'WIND',
    title: 'Wind Turbine Maintenance',
    subtitle: 'Offshore · Singapore Strait · Unit WT-03',
    description: 'Routine maintenance approval on an offshore turbine is stalled on finance, risking downtime revenue.',
    status: 'at-risk',
    accentColor: 'brand',
    blockedCount: 1,
    pendingCount: 3,
    totalSteps: 6,
    completedSteps: 2,
    messages: windMessages,
    tasks: windTasks,
    businessParams: {
      revenueLossPerDay: 12000,
      currentDelayDays: 3,
      targetDelayDays: 1,
      workflowType: 'Maintenance Approval',
    },
  },
  {
    id: 'solar-inverter',
    sector: 'RENEWABLES',
    sectorType: 'SOLAR',
    title: 'Solar Farm Inverter Fleet Replacement',
    subtitle: 'Jurong Solar Farm · SF-Jurong',
    description: 'Ten inverter replacements blocked behind a $2.1M procurement approval while generation output keeps slipping.',
    status: 'at-risk',
    accentColor: 'sun',
    blockedCount: 1,
    pendingCount: 2,
    totalSteps: 6,
    completedSteps: 3,
    messages: solarMessages,
    tasks: solarTasks,
    businessParams: {
      revenueLossPerDay: 21000,
      currentDelayDays: 4,
      targetDelayDays: 1,
      workflowType: 'Procurement Approval',
    },
  },
  {
    id: 'water-permit',
    sector: 'UTILITIES',
    sectorType: 'WATER',
    title: 'Water Treatment Permit Renewal',
    subtitle: 'North District Plant · PUB-regulated',
    description: 'Annual operating permit renewal is held up in regulator review; continuity certification is at risk before expiry.',
    status: 'critical',
    accentColor: 'coral',
    blockedCount: 1,
    pendingCount: 2,
    totalSteps: 6,
    completedSteps: 3,
    messages: waterMessages,
    tasks: waterTasks,
    businessParams: {
      revenueLossPerDay: 25000,
      currentDelayDays: 5,
      targetDelayDays: 1,
      workflowType: 'Regulatory Permit Renewal',
    },
  },
  {
    id: 'wte-feedstock',
    sector: 'ENERGY',
    sectorType: 'WTE',
    title: 'Waste-to-Energy Feedstock Contract',
    subtitle: 'Tuas WTE Plant · Q3 supply',
    description: 'Master feedstock agreement blocked on legal redline, gating finance signoff and contract execution.',
    status: 'at-risk',
    accentColor: 'mint',
    blockedCount: 1,
    pendingCount: 1,
    totalSteps: 5,
    completedSteps: 2,
    messages: wteMessages,
    tasks: wteTasks,
    businessParams: {
      revenueLossPerDay: 24000,
      currentDelayDays: 2,
      targetDelayDays: 0,
      workflowType: 'Contract Execution',
    },
  },
];
