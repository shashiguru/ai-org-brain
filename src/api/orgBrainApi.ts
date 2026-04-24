// Frontend API client for the Org Brain backend.
// All requests go through the same `request()` helper so timeouts, fallbacks,
// and error shape are consistent. Every endpoint returns a discriminated union
// { ok: true, data, source } | { ok: false, error } so the UI never throws.

import {
  mockBusinessParams,
  mockMessages,
  mockTasks,
} from '../data/mockWorkflow';
import type { ScenarioData } from '../data/scenarios';
import { workflowMemory } from '../memory/workflowMemory';
import type {
  Bottleneck,
  Message,
  MemoryEntry,
  WorkflowTask,
} from '../types/workflow';

const API_BASE = '/api';
const DEFAULT_TIMEOUT_MS = 25000;

export type ApiSource = 'claude' | 'fallback' | 'partial';

export interface ApiOk<T> {
  ok: true;
  data: T;
  source: ApiSource;
  warning?: string;
}

export interface ApiErr {
  ok: false;
  error: string;
}

export type ApiResult<T> = ApiOk<T> | ApiErr;

export interface WorkflowPayloadLite {
  messages: Message[];
  tasks: WorkflowTask[];
  businessParams: typeof mockBusinessParams;
  memory: MemoryEntry[];
  scenario?: string;
}

export function buildWorkflowPayload(scenario?: ScenarioData): WorkflowPayloadLite {
  if (scenario) {
    return {
      scenario: `Sembcorp ${scenario.sector} — ${scenario.title}: ${scenario.description}`,
      messages: scenario.messages,
      tasks: scenario.tasks,
      businessParams: scenario.businessParams,
      memory: workflowMemory,
    };
  }
  return {
    scenario:
      'Sembcorp wind farm — Turbine WT-03 urgent maintenance approval is stuck ' +
      'across Site Engineer → Site Manager → Finance → Operations.',
    messages: mockMessages,
    tasks: mockTasks,
    businessParams: mockBusinessParams,
    memory: workflowMemory,
  };
}

export interface SupervisorPlanStep {
  step: string;
  agent: string;
  skill: string;
  status: string;
}

export interface SupervisorTraceStep {
  agent: string;
  summary: string;
  skillsUsed: string[];
  status: string;
}

export interface SupervisorWorkflowStep {
  id: string;
  title: string;
  owner: string;
  status: string;
  durationDays: number;
  blockedBy?: string;
  order: number;
}

export interface SupervisorBusinessImpact {
  delayDays: number;
  riskPerDay: number;
  revenueRisk: number;
  potentialSaving: number;
}

export interface SupervisorSimulation {
  recommendedFix: string;
  before: { delayDays: number; revenueRisk: number; healthScore: number };
  after: { delayDays: number; potentialSaving: number; healthScore: number };
  reasoning: string;
}

export interface SupervisorResponse {
  plan: SupervisorPlanStep[];
  agentTrace: SupervisorTraceStep[];
  workflowSteps: SupervisorWorkflowStep[];
  bottlenecks: Bottleneck[];
  alerts: string[];
  rootCause: string;
  primaryCause: string;
  contributingFactors: string[];
  businessImpact: SupervisorBusinessImpact;
  simulation: SupervisorSimulation;
  memoryInsight: string;
  recommendedActions: string[];
  meta?: { source: ApiSource; warnings?: string[]; claudeConfigured?: boolean };
}

export interface AnalysisResponse {
  workflowSteps: SupervisorWorkflowStep[];
  bottlenecks: Bottleneck[];
  alerts: string[];
  rootCause: string;
  contributingFactors: string[];
  memoryInsight: string;
  businessImpact: SupervisorBusinessImpact;
  meta?: { source: ApiSource; warnings?: string[] };
}

export interface SimulationResponse extends SupervisorSimulation {
  meta?: { source: ApiSource; warning?: string };
}

export interface ChatResponse {
  answer: string;
  sourcesUsed: string[];
  meta?: { source: ApiSource; warning?: string };
}

export interface EscalationResponse {
  subject: string;
  body: string;
  recipients: string[];
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  meta?: { source: ApiSource; warning?: string };
}

export interface GensparkResponse {
  provider: 'Genspark Orchestration';
  status: 'success' | 'failed';
  actions: Array<{ title: string; description: string; timestamp: string }>;
  workflowUpdates: Array<{ taskId: string; from: string; to: string }>;
  recommendedFix: string;
  note: string;
}

export interface HealthResponse {
  ok: boolean;
  claude: boolean;
  model: string | null;
  provider: string;
}

async function request<T>(
  path: string,
  body?: unknown,
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
): Promise<ApiResult<T>> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method: body ? 'POST' : 'GET',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      return {
        ok: false,
        error: `Backend ${res.status}${text ? `: ${text}` : ''}`,
      };
    }
    const data = (await res.json()) as T & {
      meta?: { source?: ApiSource; warnings?: string[]; warning?: string };
    };
    const source = data?.meta?.source ?? 'claude';
    const warning =
      data?.meta?.warning ||
      (Array.isArray(data?.meta?.warnings) && data.meta.warnings.length
        ? data.meta.warnings.join(' · ')
        : undefined);
    return { ok: true, data: data as T, source, warning };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { ok: false, error: message };
  } finally {
    window.clearTimeout(timer);
  }
}

export function checkHealth(): Promise<ApiResult<HealthResponse>> {
  return request<HealthResponse>('/health');
}

export function runSupervisor(
  payload: WorkflowPayloadLite = buildWorkflowPayload(),
): Promise<ApiResult<SupervisorResponse>> {
  return request<SupervisorResponse>('/supervisor/run', payload, 45000);
}

export function analyzeWorkflow(
  payload: WorkflowPayloadLite = buildWorkflowPayload(),
): Promise<ApiResult<AnalysisResponse>> {
  return request<AnalysisResponse>('/workflow/analyze', payload, 30000);
}

export function simulateWorkflow(
  payload: WorkflowPayloadLite = buildWorkflowPayload(),
  analysis?: Partial<AnalysisResponse>,
): Promise<ApiResult<SimulationResponse>> {
  return request<SimulationResponse>(
    '/workflow/simulate',
    { workflow: payload, analysis },
    25000,
  );
}

export interface ChatAnalysisContext {
  rootCause?: string;
  primaryCause?: string;
  contributingFactors?: string[];
  memoryInsight?: string;
  bottlenecks?: Bottleneck[];
  businessImpact?: SupervisorBusinessImpact;
  simulation?: SupervisorSimulation;
  agentTrace?: SupervisorTraceStep[];
  fixApplied?: boolean;
}

export function askOrgBrain(
  question: string,
  payload: WorkflowPayloadLite = buildWorkflowPayload(),
  analysis: ChatAnalysisContext = {},
): Promise<ApiResult<ChatResponse>> {
  return request<ChatResponse>(
    '/chat',
    { question, workflow: payload, analysis },
    25000,
  );
}

export function generateEscalationBrief(
  payload: WorkflowPayloadLite = buildWorkflowPayload(),
  analysis: ChatAnalysisContext = {},
): Promise<ApiResult<EscalationResponse>> {
  return request<EscalationResponse>(
    '/escalation/brief',
    { workflow: payload, analysis },
    30000,
  );
}

export function applyGensparkAction(
  recommendedFix: string,
  workflowSteps?: SupervisorWorkflowStep[],
): Promise<ApiResult<GensparkResponse>> {
  return request<GensparkResponse>(
    '/genspark/apply-action',
    { recommendedFix, workflowSteps },
    15000,
  );
}
