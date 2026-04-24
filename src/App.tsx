import { useCallback, useEffect, useMemo, useState } from 'react';
import { runActionAgent } from './agents/actionAgent';
import { runSupervisorAgent } from './agents/supervisorAgent';
import {
  applyGensparkAction,
  buildWorkflowPayload,
  runSupervisor,
  simulateWorkflow,
  type ApiSource,
  type ChatAnalysisContext,
  type GensparkResponse,
} from './api/orgBrainApi';
import {
  mapSupervisorResponse,
  mergeSimulationIntoIntel,
} from './api/orgBrainMapper';
import { ScenarioHome } from './components/ScenarioHome';
import { FloatingChat } from './components/FloatingChat';
import { TopBar } from './components/layout/TopBar';
import { type KpiState } from './components/KpiCards';
import { ReasoningModal } from './components/modals/ReasoningModal';
import { SimulationActionsModal } from './components/modals/SimulationActionsModal';
import { OverviewView } from './components/views/OverviewView';
import { SCENARIOS, type ScenarioData } from './data/scenarios';
import type {
  ActionResult,
  TaskStatus,
  WorkflowIntelligence,
  WorkflowStep,
} from './types/workflow';

function buildFallbackIntel(scenario: ScenarioData): WorkflowIntelligence {
  return runSupervisorAgent({
    messages: scenario.messages,
    tasks: scenario.tasks,
    workflowType: scenario.businessParams.workflowType,
    revenueLossPerDay: scenario.businessParams.revenueLossPerDay,
    currentDelayDays: scenario.businessParams.currentDelayDays,
    targetDelayDays: scenario.businessParams.targetDelayDays,
  });
}

// Default to wind scenario for initial fallback (avoids blank state on first load)
const DEFAULT_SCENARIO = SCENARIOS[0];

export default function App() {
  // null = show home screen; ScenarioData = show workspace for that scenario
  const [selectedScenario, setSelectedScenario] = useState<ScenarioData | null>(null);

  const [intel, setIntel] = useState<WorkflowIntelligence>(
    () => buildFallbackIntel(DEFAULT_SCENARIO),
  );
  const [agentSource, setAgentSource] = useState<ApiSource | 'offline'>('offline');
  const [agentsRunning, setAgentsRunning] = useState(false);
  const [agentWarning, setAgentWarning] = useState<string | undefined>();

  const [simulating, setSimulating] = useState(false);
  const [simulationSource, setSimulationSource] = useState<ApiSource | 'offline'>('offline');
  const [showSimulation, setShowSimulation] = useState(false);

  const [applyingFix, setApplyingFix] = useState(false);
  const [fixApplied, setFixApplied] = useState(false);
  const [actions, setActions] = useState<ActionResult[]>([]);
  const [actionSummary, setActionSummary] = useState<string | undefined>();
  const [gensparkResponse, setGensparkResponse] = useState<GensparkResponse | null>(null);

  const [reasoningOpen, setReasoningOpen] = useState(false);
  const [simActionsOpen, setSimActionsOpen] = useState(false);

  // ----- Run agents for the active scenario -----
  const runAgents = useCallback(async (scenario: ScenarioData) => {
    setAgentsRunning(true);
    setAgentWarning(undefined);
    const result = await runSupervisor(buildWorkflowPayload(scenario));
    if (result.ok) {
      const mapped = mapSupervisorResponse(
        result.data,
        scenario.businessParams.workflowType,
      );
      setIntel(mapped);
      setAgentSource(result.source);
      if (result.warning) setAgentWarning(result.warning);
    } else {
      setAgentSource('offline');
      setAgentWarning(`Backend unreachable — using demo data. (${result.error})`);
    }
    setAgentsRunning(false);
  }, []);

  // Open a scenario: reset workspace state, set fallback intel, then call Claude
  const handleSelectScenario = useCallback(
    (scenario: ScenarioData) => {
      setSelectedScenario(scenario);
      setIntel(buildFallbackIntel(scenario));
      setAgentSource('offline');
      setAgentWarning(undefined);
      setShowSimulation(false);
      setFixApplied(false);
      setActions([]);
      setActionSummary(undefined);
      setGensparkResponse(null);
      setSimulationSource('offline');
      setReasoningOpen(false);
      setSimActionsOpen(false);
      void runAgents(scenario);
    },
    [runAgents],
  );

  // Auto-open first scenario on load so the demo is seamless for judges who
  // bypass the home screen — comment this out if you want home screen first.
  useEffect(() => {
    // Start on home screen — remove this early return to auto-open scenario 1
    return;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleBack = () => {
    setSelectedScenario(null);
    setReasoningOpen(false);
    setSimActionsOpen(false);
  };

  const handleRerun = useCallback(() => {
    if (selectedScenario) void runAgents(selectedScenario);
  }, [selectedScenario, runAgents]);

  // ----- Workflow state (before / after fix) -----
  const workflowAfter: WorkflowStep[] = useMemo(() => {
    if (!gensparkResponse) {
      return intel.workflow.map((step) => {
        const upd = defaultUpdates(step.id, selectedScenario);
        return upd ? { ...step, ...upd } : step;
      });
    }
    const updates = new Map(
      gensparkResponse.workflowUpdates.map((u) => [u.taskId, u.to]),
    );
    return intel.workflow.map((step) => {
      const next = updates.get(step.id);
      if (!next) return step;
      return {
        ...step,
        status: coerceStatus(next),
        blockedBy: next === 'In Progress' || next === 'Escalated' ? undefined : step.blockedBy,
      };
    });
  }, [intel.workflow, gensparkResponse, selectedScenario]);

  const workflowCurrent = fixApplied ? workflowAfter : intel.workflow;

  const kpis: KpiState = useMemo(() => {
    const base: KpiState = {
      activeWorkflows: 1,
      blockedTasks: intel.bottlenecks.filter((b) => b.severity !== 'low').length,
      revenueRisk: intel.impact.currentImpact,
      potentialSaving: intel.simulation.after.potentialSaving,
      workflowHealth: intel.impact.healthScoreBefore,
    };
    if (!fixApplied) return base;
    return { ...base, blockedTasks: 0, workflowHealth: intel.impact.healthScoreAfter };
  }, [fixApplied, intel]);

  const analysisContext: ChatAnalysisContext = useMemo(
    () => ({
      rootCause: intel.rootCause.summary,
      primaryCause: intel.rootCause.primaryCause,
      contributingFactors: intel.rootCause.contributingFactors,
      memoryInsight: intel.rootCause.memoryInsight,
      bottlenecks: intel.bottlenecks,
      businessImpact: {
        delayDays: intel.impact.delayDays,
        riskPerDay: intel.impact.revenueLossPerDay,
        revenueRisk: intel.impact.currentImpact,
        potentialSaving: intel.impact.potentialSaving,
      },
      simulation: {
        recommendedFix: intel.simulation.recommendedFix,
        before: intel.simulation.before,
        after: intel.simulation.after,
        reasoning: '',
      },
      agentTrace: intel.trace.map((t) => ({
        agent: t.agent,
        summary: t.output,
        skillsUsed: t.skillsUsed,
        status: 'completed',
      })),
      fixApplied,
    }),
    [intel, fixApplied],
  );

  // ----- Simulation -----
  const handleSimulate = useCallback(async () => {
    if (!selectedScenario) return;
    setSimulating(true);
    setShowSimulation(false); // keep hidden until results arrive
    const result = await simulateWorkflow(buildWorkflowPayload(selectedScenario), {
      rootCause: intel.rootCause.summary,
      contributingFactors: intel.rootCause.contributingFactors,
      memoryInsight: intel.rootCause.memoryInsight,
      businessImpact: {
        delayDays: intel.impact.delayDays,
        riskPerDay: intel.impact.revenueLossPerDay,
        revenueRisk: intel.impact.currentImpact,
        potentialSaving: intel.impact.potentialSaving,
      },
    });
    if (result.ok) {
      setIntel((prev) => mergeSimulationIntoIntel(prev, result.data));
      setSimulationSource(result.source);
    } else {
      setSimulationSource('offline');
    }
    setSimulating(false);
    setShowSimulation(true); // reveal results only after API returns
  }, [intel, selectedScenario]);

  // ----- Apply fix via Genspark -----
  const handleApplyFix = useCallback(async () => {
    setApplyingFix(true);
    const result = await applyGensparkAction(
      intel.simulation.recommendedFix,
      intel.workflow.map((w, i) => ({
        id: w.id,
        title: w.title,
        owner: w.owner,
        status: w.status,
        durationDays: w.durationDays,
        blockedBy: w.blockedBy,
        order: w.order || i + 1,
      })),
    );
    if (result.ok) {
      setGensparkResponse(result.data);
      setActions(
        result.data.actions.map((a, i) => ({
          actionId: mapActionTitleToId(a.title, i),
          label: a.title,
          status: 'success',
          timestamp: formatTimestamp(a.timestamp),
          detail: a.description,
        })),
      );
      setActionSummary(
        `Genspark orchestrated ${result.data.actions.length} actions. ${result.data.note}`,
      );
    } else {
      const local = runActionAgent();
      setActions(local.actions);
      setActionSummary(
        `Backend unavailable — dispatched via local fallback recipe. ${local.summary}`,
      );
      setGensparkResponse(null);
    }
    setFixApplied(true);
    setShowSimulation(true);
    setApplyingFix(false);
  }, [intel]);

  // ----- Reset workspace -----
  const handleReset = () => {
    setShowSimulation(false);
    setFixApplied(false);
    setActions([]);
    setActionSummary(undefined);
    setGensparkResponse(null);
    setSimulationSource('offline');
    setSimActionsOpen(false);
    setReasoningOpen(false);
    if (selectedScenario) void runAgents(selectedScenario);
  };

  const handleOpenSimulation = () => {
    setSimActionsOpen(true);
    if (!showSimulation && !simulating) void handleSimulate();
  };

  // ── Show home screen ──
  if (!selectedScenario) {
    return <ScenarioHome onSelect={handleSelectScenario} />;
  }

  // ── Show workspace for selected scenario ──
  return (
    <div className="flex h-screen w-full flex-col overflow-hidden">
      <TopBar
        fixApplied={fixApplied}
        onReset={handleReset}
        onRunAgents={handleRerun}
        agentsRunning={agentsRunning}
        agentSource={agentSource}
        agentWarning={agentWarning}
        scenarioTitle={selectedScenario.title}
        scenarioSubtitle={selectedScenario.subtitle}
        onBack={handleBack}
      />

      <main className="flex min-h-0 flex-1 min-w-0 max-w-full overflow-hidden px-4 lg:px-6 py-3">
        <div className="animate-fade-in flex min-h-0 min-w-0 max-w-full mx-auto w-full max-w-[1600px] flex-col">
          <OverviewView
            intel={intel}
            workflow={workflowCurrent}
            kpis={kpis}
            fixApplied={fixApplied}
            scenarioTitle={selectedScenario.title}
            scenarioSubtitle={selectedScenario.subtitle}
            messages={selectedScenario.messages}
            onGoReasoning={() => setReasoningOpen(true)}
            onGoSimulation={handleOpenSimulation}
          />
        </div>
      </main>

      <ReasoningModal
        open={reasoningOpen}
        onClose={() => setReasoningOpen(false)}
        intel={intel}
        agentsRunning={agentsRunning}
        agentSource={agentSource}
        onRerun={handleRerun}
      />

      <SimulationActionsModal
        open={simActionsOpen}
        onClose={() => setSimActionsOpen(false)}
        simulation={intel.simulation}
        showResults={showSimulation}
        simulating={simulating}
        simulationSource={simulationSource}
        onSimulate={handleSimulate}
        fixApplied={fixApplied}
        applyingFix={applyingFix}
        onApplyFix={handleApplyFix}
        actions={actions}
        actionSummary={actionSummary}
        gensparkNote={gensparkResponse?.note}
        workflowBefore={intel.workflow}
        workflowAfter={workflowAfter}
        analysis={analysisContext}
      />

      <FloatingChat
        intel={intel}
        fixApplied={fixApplied}
        analysis={analysisContext}
      />
    </div>
  );
}

// For scenarios that don't have specific updates defined, use generic defaults
function defaultUpdates(
  taskId: string,
  scenario: ScenarioData | null,
): Partial<WorkflowStep> | null {
  // Find blocked/delayed tasks in the scenario and promote them
  if (!scenario) return null;
  const task = scenario.tasks.find((t) => t.id === taskId);
  if (!task) return null;
  if (task.status === 'Delayed') return { status: 'Escalated', blockedBy: undefined };
  if (task.status === 'Blocked') return { status: 'In Progress', blockedBy: undefined };
  if (task.status === 'Pending') {
    // Only promote first pending task
    const pendingIdx = scenario.tasks.filter((t) => t.status === 'Pending').indexOf(task);
    if (pendingIdx === 0) return { status: 'In Progress' };
  }
  return null;
}

function coerceStatus(s: string): TaskStatus {
  const valid: TaskStatus[] = [
    'Completed', 'In Progress', 'Blocked', 'Delayed', 'Pending', 'Escalated',
  ];
  return valid.find((v) => v.toLowerCase() === s.toLowerCase()) ?? 'Pending';
}

function formatTimestamp(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return iso;
  }
}

function mapActionTitleToId(title: string, index: number): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  return slug || `action_${index}`;
}
