import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Circle,
  Cpu,
  DollarSign,
  FlaskConical,
  HeartPulse,
  Loader2,
  Mail,
  Play,
  Rocket,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ComponentType } from 'react';
import {
  generateEscalationBrief,
  type ApiSource,
  type ChatAnalysisContext,
  type EscalationResponse,
} from '../../api/orgBrainApi';
import type {
  ActionResult,
  SimulationResult,
  WorkflowStep,
} from '../../types/workflow';
import { EscalationBriefModal } from './EscalationBriefModal';
import { Modal } from './Modal';

interface SimulationActionsModalProps {
  open: boolean;
  onClose: () => void;

  simulation: SimulationResult;
  showResults: boolean;
  simulating: boolean;
  simulationSource: ApiSource | 'offline';
  onSimulate: () => void;

  fixApplied: boolean;
  applyingFix: boolean;
  onApplyFix: () => void;

  actions: ActionResult[];
  actionSummary?: string;
  gensparkNote?: string;

  workflowBefore: WorkflowStep[];
  workflowAfter: WorkflowStep[];

  analysis: ChatAnalysisContext;
}

type EscalationSource = 'claude' | 'fallback' | 'partial' | 'offline';

// Combined "Simulate + Act" popup. One modal that drives the whole fix flow:
// run simulation → see before/after → dispatch via Genspark → see action log
// + workflow state diff. Replaces the old separate Simulation + Actions pages.
export function SimulationActionsModal({
  open,
  onClose,
  simulation,
  showResults,
  simulating,
  simulationSource,
  onSimulate,
  fixApplied,
  applyingFix,
  onApplyFix,
  actions,
  actionSummary,
  gensparkNote,
  workflowBefore,
  workflowAfter,
  analysis,
}: SimulationActionsModalProps) {
  const [brief, setBrief] = useState<EscalationResponse | null>(null);
  const [briefLoading, setBriefLoading] = useState(false);
  const [briefError, setBriefError] = useState<string | undefined>();
  const [briefOpen, setBriefOpen] = useState(false);
  const [briefSource, setBriefSource] = useState<EscalationSource>('offline');

  const handleGenerateBrief = async () => {
    setBriefLoading(true);
    setBriefError(undefined);
    setBriefOpen(true);
    const result = await generateEscalationBrief(undefined, analysis);
    if (result.ok) {
      setBrief(result.data);
      setBriefSource(result.source);
    } else {
      setBrief(null);
      setBriefSource('offline');
      setBriefError(result.error);
    }
    setBriefLoading(false);
  };

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        size="xl"
        icon={
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-glow"
            style={{
              backgroundImage:
                'linear-gradient(135deg, #6366f1 0%, #8b5cf6 55%, #4f46e5 100%)',
            }}
          >
            <FlaskConical className="w-5 h-5" />
          </div>
        }
        title="Simulate & Act"
        subtitle={simulation.recommendedFix}
        rightSlot={
          <SimulationSourcePill
            simulating={simulating}
            source={simulationSource}
            shown={showResults}
          />
        }
        footer={
          <>
            <button
              onClick={handleGenerateBrief}
              disabled={briefLoading}
              className="btn-ghost"
            >
              {briefLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Mail className="w-4 h-4" />
              )}
              {briefLoading ? 'Drafting…' : 'Generate Escalation Brief'}
            </button>
            <div className="flex items-center gap-2">
              {!showResults ? (
                <button
                  onClick={onSimulate}
                  disabled={simulating}
                  className="btn-primary"
                >
                  {simulating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                  {simulating ? 'Claude simulating…' : 'Run Simulation'}
                </button>
              ) : (
                <>
                  <button
                    onClick={onSimulate}
                    disabled={simulating}
                    className="btn-ghost"
                  >
                    {simulating ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Play className="w-4 h-4" />
                    )}
                    {simulating ? 'Simulating…' : 'Re-simulate'}
                  </button>
                  <button
                    onClick={onApplyFix}
                    disabled={fixApplied || applyingFix}
                    className="btn-success"
                  >
                    {applyingFix ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Rocket className="w-4 h-4" />
                    )}
                    {fixApplied
                      ? 'Fix Applied'
                      : applyingFix
                        ? 'Dispatching…'
                        : 'Apply Fix via Genspark'}
                  </button>
                </>
              )}
            </div>
          </>
        }
      >
        <div className="space-y-6">
          {/* ─── Simulation ─── */}
          {!showResults && !simulating && (
            <div className="rounded-2xl border border-brand-100 bg-gradient-to-br from-brand-50/60 to-white p-8 text-center">
              <div className="w-14 h-14 rounded-2xl bg-white shadow-ring text-brand-700 flex items-center justify-center mx-auto">
                <FlaskConical className="w-6 h-6" />
              </div>
              <h3 className="mt-4 text-[16px] font-semibold text-ink-900">
                Ready to simulate the recommended fix
              </h3>
              <p className="mt-1 text-[13px] text-ink-500 max-w-md mx-auto leading-snug">
                Claude will predict the new delay, revenue saved, and workflow
                health — without touching any enterprise system.
              </p>
              <button
                onClick={onSimulate}
                disabled={simulating}
                className="btn-primary mt-4"
              >
                <Play className="w-4 h-4" />
                Run Simulation
              </button>
            </div>
          )}

          {simulating && !showResults && (
            <SimulationProgress />
          )}

          {showResults && (
            <div className="animate-slide-up space-y-5">
              <div className="grid grid-cols-[1fr_auto_1fr] gap-4 items-stretch">
                <ScenarioCard
                  tone="red"
                  title="Before"
                  label="Current state"
                  metrics={[
                    {
                      icon: Calendar,
                      label: 'Delay',
                      value: `${simulation.before.delayDays}`,
                      unit: 'days',
                    },
                    {
                      icon: DollarSign,
                      label: 'Revenue risk',
                      value: `$${(simulation.before.revenueRisk / 1000).toFixed(0)}K`,
                      unit: 'USD',
                    },
                    {
                      icon: HeartPulse,
                      label: 'Workflow health',
                      value: `${simulation.before.healthScore}`,
                      unit: '%',
                      progress: simulation.before.healthScore,
                    },
                  ]}
                />

                <div className="flex flex-col items-center justify-center gap-2 py-6">
                  <div className="hidden lg:block h-16 w-px bg-gradient-to-b from-transparent via-brand-300 to-transparent" />
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white shadow-glow"
                    style={{
                      backgroundImage:
                        'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                    }}
                  >
                    <ArrowRight className="w-5 h-5" />
                  </div>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-700 text-center">
                    AI Fix
                  </div>
                  <div className="hidden lg:block h-16 w-px bg-gradient-to-b from-transparent via-brand-300 to-transparent" />
                </div>

                <ScenarioCard
                  tone="green"
                  title="After"
                  label="Predicted with fix"
                  metrics={[
                    {
                      icon: Calendar,
                      label: 'Delay',
                      value: `${simulation.after.delayDays}`,
                      unit: 'day',
                      delta: `−${simulation.daysSaved}d`,
                    },
                    {
                      icon: TrendingUp,
                      label: 'Potential saving',
                      value: `$${(simulation.after.potentialSaving / 1000).toFixed(0)}K`,
                      unit: 'USD',
                      delta: 'recovered',
                    },
                    {
                      icon: HeartPulse,
                      label: 'Workflow health',
                      value: `${simulation.after.healthScore}`,
                      unit: '%',
                      progress: simulation.after.healthScore,
                      delta: `+${simulation.after.healthScore - simulation.before.healthScore}`,
                    },
                  ]}
                />
              </div>

              <div
                className="rounded-2xl border border-mint-100 p-4"
                style={{
                  backgroundImage:
                    'linear-gradient(135deg, rgba(209, 250, 229, 0.5) 0%, rgba(255, 255, 255, 0.6) 100%)',
                }}
              >
                <div className="flex items-start gap-3">
                  <div className="chip-icon bg-white text-mint-700 shadow-ring">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="card-title text-mint-700">
                      Recommended fix
                    </div>
                    <div className="text-[14px] font-semibold text-ink-900 mt-0.5">
                      {simulation.recommendedFix}
                    </div>
                    <div className="text-[12.5px] text-ink-600 mt-1 leading-snug">
                      Predicted to save{' '}
                      <span className="font-semibold text-mint-700">
                        {simulation.daysSaved} days
                      </span>{' '}
                      and recover{' '}
                      <span className="font-semibold text-mint-700">
                        ${simulation.after.potentialSaving.toLocaleString()}
                      </span>{' '}
                      of revenue at risk.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ─── Actions (only meaningful once simulation ran) ─── */}
          {showResults && (
            <div className="border-t border-ink-900/[0.06] pt-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="chip-icon bg-mint-50 text-mint-700">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <div className="card-title">
                    Action Agent · Genspark Orchestration
                  </div>
                  <div className="text-[12px] text-ink-500">
                    {fixApplied
                      ? 'Dispatched to Teams, Outlook, SAP PM, and the workflow graph'
                      : 'Ready to dispatch once you approve the fix'}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[1.1fr_1fr] gap-5 items-start">
                <div className="rounded-2xl border border-ink-900/[0.06] bg-white/70 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                      <div className="text-[12px] font-semibold text-ink-800">
                        Action Log
                      </div>
                    </div>
                    <span
                      className={`pill text-[10px] ${
                        fixApplied ? 'pill-green' : 'pill-gray'
                      }`}
                    >
                      {fixApplied ? `${actions.length} dispatched` : 'Ready'}
                    </span>
                  </div>

                  {fixApplied && actions.length > 0 ? (
                    <ul className="space-y-2">
                      {actions.map((a, i) => (
                        <li
                          key={`${a.actionId}-${i}`}
                          className="flex items-start gap-3 rounded-xl border border-mint-100 bg-gradient-to-br from-mint-50/50 to-white p-3"
                          style={{
                            animation: 'slideUp 0.4s ease-out both',
                            animationDelay: `${i * 90}ms`,
                          }}
                        >
                          <div className="chip-icon w-7 h-7 flex-shrink-0 bg-white text-mint-600 shadow-ring">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <div className="text-[12.5px] font-semibold text-ink-900">
                                {a.label}
                              </div>
                              <span className="text-[10px] font-mono text-ink-400 flex-shrink-0">
                                {a.timestamp}
                              </span>
                            </div>
                            <div className="text-[11.5px] text-ink-600 mt-0.5 leading-snug">
                              {a.detail}
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <ul className="space-y-2">
                      {PLACEHOLDER_ACTIONS.map((a) => (
                        <li
                          key={a.label}
                          className="flex items-start gap-3 rounded-xl border border-ink-900/[0.06] bg-white/60 p-3"
                        >
                          <div className="chip-icon w-7 h-7 flex-shrink-0 bg-ink-50 text-ink-400">
                            <Circle className="w-3.5 h-3.5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-[12.5px] font-semibold text-ink-900">
                              {a.label}
                            </div>
                            <div className="text-[11.5px] text-ink-600 mt-0.5 leading-snug">
                              {a.detail}
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}

                  {fixApplied && actionSummary && (
                    <div className="mt-3 rounded-xl border border-mint-200 bg-mint-50/60 p-3 text-[12px] text-mint-800 leading-snug">
                      {actionSummary}
                    </div>
                  )}
                  {fixApplied && gensparkNote && (
                    <div className="mt-2 text-[11px] text-ink-400 italic">
                      {gensparkNote}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-ink-900/[0.06] bg-white/70 p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <ShieldAlert className="w-3.5 h-3.5 text-sun-600" />
                    <div className="text-[12px] font-semibold text-ink-800">
                      Workflow State · Before / After
                    </div>
                  </div>
                  <ul className="space-y-2">
                    {workflowBefore.map((before, i) => {
                      const after = workflowAfter[i];
                      const changed = before.status !== after?.status;
                      return (
                        <li
                          key={before.id}
                          className={`rounded-xl border p-2.5 ${
                            changed
                              ? 'border-brand-200 bg-gradient-to-br from-brand-50/40 to-white'
                              : 'border-ink-900/[0.06] bg-white/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="text-[12.5px] font-semibold text-ink-900 leading-tight truncate">
                              {before.title}
                            </div>
                            <span className="text-[10px] font-mono text-ink-400 flex-shrink-0">
                              {before.owner}
                            </span>
                          </div>
                          <div className="mt-1.5 flex items-center gap-2 text-[11px]">
                            <StatusBadge status={before.status} />
                            <span className="text-ink-300">→</span>
                            <StatusBadge
                              status={after?.status ?? before.status}
                              highlight={changed}
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </Modal>

      <EscalationBriefModal
        open={briefOpen}
        brief={brief}
        loading={briefLoading}
        error={briefError}
        source={briefSource}
        onClose={() => setBriefOpen(false)}
        onRegenerate={handleGenerateBrief}
      />
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Animated progress stepper shown while Claude simulates
// ─────────────────────────────────────────────────────────────────────────────
const SIM_STEPS = [
  { label: 'Extracting workflow context', detail: 'Reading task graph and signal feed…', ms: 600 },
  { label: 'Detecting bottlenecks', detail: 'Mapping critical path blockers…', ms: 1200 },
  { label: 'Running root cause analysis', detail: 'Tracing dependency chain with Claude…', ms: 2200 },
  { label: 'Simulating fix outcome', detail: 'Predicting delay and health score changes…', ms: 3800 },
  { label: 'Calculating business impact', detail: 'Quantifying revenue recovery and savings…', ms: 5200 },
  { label: 'Compiling simulation report', detail: 'Generating before / after snapshot…', ms: 6800 },
];

function SimulationProgress() {
  const [completedIdx, setCompletedIdx] = useState(-1);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    SIM_STEPS.forEach((step, i) => {
      // Mark step as active
      timers.push(setTimeout(() => setActiveIdx(i), step.ms));
      // Mark step as complete shortly before the next one starts
      if (i < SIM_STEPS.length - 1) {
        timers.push(
          setTimeout(() => setCompletedIdx(i), SIM_STEPS[i + 1].ms - 200),
        );
      }
    });
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="rounded-2xl border border-brand-100 bg-gradient-to-br from-brand-50/40 to-white p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-glow flex-shrink-0"
          style={{
            backgroundImage: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 55%, #4f46e5 100%)',
          }}
        >
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <div className="text-[14px] font-semibold text-ink-900">
            Claude is simulating the fix…
          </div>
          <div className="text-[12px] text-ink-500 mt-0.5">
            Agentic pipeline running · Please wait
          </div>
        </div>
        <Loader2 className="w-5 h-5 text-brand-500 animate-spin ml-auto flex-shrink-0" />
      </div>

      {/* Step list */}
      <ol className="space-y-3">
        {SIM_STEPS.map((step, i) => {
          const done = i <= completedIdx;
          const active = i === activeIdx && !done;
          const pending = i > activeIdx;
          return (
            <li key={step.label} className="flex items-start gap-3">
              {/* Icon */}
              <div className="flex-shrink-0 mt-0.5">
                {done ? (
                  <div className="w-6 h-6 rounded-full bg-mint-500 flex items-center justify-center">
                    <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                  </div>
                ) : active ? (
                  <div className="w-6 h-6 rounded-full border-2 border-brand-400 flex items-center justify-center">
                    <Loader2 className="w-3 h-3 text-brand-500 animate-spin" />
                  </div>
                ) : (
                  <div className="w-6 h-6 rounded-full border-2 border-ink-200 flex items-center justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-ink-300" />
                  </div>
                )}
              </div>

              {/* Text */}
              <div className="flex-1 min-w-0">
                <div
                  className={`text-[13px] font-semibold leading-tight transition-colors ${
                    done
                      ? 'text-mint-700'
                      : active
                        ? 'text-ink-900'
                        : pending
                          ? 'text-ink-400'
                          : 'text-ink-500'
                  }`}
                >
                  {step.label}
                  {done && (
                    <span className="ml-2 text-[10px] font-medium text-mint-600 bg-mint-50 px-1.5 py-0.5 rounded-full">
                      done
                    </span>
                  )}
                </div>
                {(active || done) && (
                  <div
                    className={`text-[11.5px] mt-0.5 transition-colors ${
                      done ? 'text-mint-600' : 'text-ink-500'
                    }`}
                  >
                    {step.detail}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {/* Progress bar */}
      <div className="mt-5 h-1 rounded-full bg-ink-100 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-brand-500 to-violet-500 transition-all duration-700 ease-out"
          style={{
            width: `${Math.round(((activeIdx + 1) / SIM_STEPS.length) * 100)}%`,
          }}
        />
      </div>
      <div className="mt-1.5 text-right text-[10.5px] text-ink-400 tabular-nums">
        Step {activeIdx + 1} / {SIM_STEPS.length}
      </div>
    </div>
  );
}

const PLACEHOLDER_ACTIONS = [
  {
    label: 'Notify Regional Head',
    detail: 'Priority Teams + email brief dispatched with full workflow context.',
  },
  {
    label: 'Assign Finance Backup Reviewer',
    detail: 'Reassigned "Review budget" to the backup reviewer pool (SLA 24h).',
  },
  {
    label: 'Escalate Maintenance Approval',
    detail: 'Raise priority to P1 and unblock the Site Manager queue.',
  },
  {
    label: 'Update Workflow Status',
    detail: 'Sync SAP PM, Teams channel, and the Org Brain memory.',
  },
];

function StatusBadge({
  status,
  highlight,
}: {
  status: string;
  highlight?: boolean;
}) {
  const cls =
    status === 'Completed'
      ? 'pill-green'
      : status === 'In Progress'
        ? 'pill-blue'
        : status === 'Blocked'
          ? 'pill-red'
          : status === 'Delayed'
            ? 'pill-amber'
            : status === 'Escalated'
              ? 'pill-purple'
              : 'pill-gray';
  return (
    <span
      className={`pill ${cls} ${
        highlight ? 'ring-2 ring-brand-200 ring-offset-1 ring-offset-white' : ''
      }`}
    >
      {status}
    </span>
  );
}

function SimulationSourcePill({
  simulating,
  source,
  shown,
}: {
  simulating: boolean;
  source: ApiSource | 'offline';
  shown: boolean;
}) {
  if (simulating) {
    return (
      <span className="pill pill-blue">
        <Loader2 className="w-3 h-3 animate-spin" />
        Claude simulating…
      </span>
    );
  }
  if (!shown || source === 'offline') return null;
  if (source === 'claude') {
    return (
      <span className="pill pill-purple">
        <Sparkles className="w-3 h-3" />
        Claude live
      </span>
    );
  }
  if (source === 'partial') {
    return (
      <span className="pill pill-amber">
        <Cpu className="w-3 h-3" />
        Claude partial
      </span>
    );
  }
  return (
    <span className="pill pill-gray">
      <Cpu className="w-3 h-3" />
      Fallback demo
    </span>
  );
}

interface Metric {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
  unit?: string;
  progress?: number;
  delta?: string;
}

function ScenarioCard({
  tone,
  title,
  label,
  metrics,
}: {
  tone: 'red' | 'green';
  title: string;
  label: string;
  metrics: Metric[];
}) {
  const toneCard =
    tone === 'red'
      ? 'border-coral-200 bg-gradient-to-br from-coral-50/60 to-white'
      : 'border-mint-200 bg-gradient-to-br from-mint-50/60 to-white';
  const titleColor = tone === 'red' ? 'text-coral-700' : 'text-mint-700';
  const accentBar =
    tone === 'red'
      ? 'from-coral-500 to-coral-600'
      : 'from-mint-500 to-mint-600';
  const deltaColor =
    tone === 'red' ? 'text-coral-600 bg-coral-50' : 'text-mint-700 bg-mint-50';
  const progressColor = tone === 'red' ? 'bg-coral-500' : 'bg-mint-500';

  return (
    <div
      className={`relative rounded-2xl border ${toneCard} p-5 overflow-hidden`}
    >
      <div
        className={`absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r ${accentBar}`}
      />
      <div className="flex items-center justify-between">
        <div
          className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${titleColor}`}
        >
          {title}
        </div>
        <div className="text-[11px] text-ink-500">{label}</div>
      </div>

      <div className="mt-3 space-y-3">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div key={m.label}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[10.5px] text-ink-500 uppercase tracking-wider font-semibold">
                  <Icon className="w-3 h-3" />
                  {m.label}
                </div>
                {m.delta && (
                  <span
                    className={`text-[10px] font-mono font-semibold rounded-md px-1.5 py-0.5 ${deltaColor}`}
                  >
                    {m.delta}
                  </span>
                )}
              </div>
              <div className="mt-0.5 flex items-baseline gap-1.5">
                <span className="text-[26px] font-semibold text-ink-900 tracking-tight tabular-nums leading-none">
                  {m.value}
                </span>
                {m.unit && (
                  <span className="text-[11px] text-ink-500 font-medium">
                    {m.unit}
                  </span>
                )}
              </div>
              {typeof m.progress === 'number' && (
                <div className="mt-1.5 h-1.5 rounded-full bg-white/80 border border-ink-900/[0.06] overflow-hidden">
                  <div
                    className={`h-full ${progressColor} transition-all duration-700`}
                    style={{ width: `${m.progress}%` }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
