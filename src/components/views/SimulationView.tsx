import {
  ArrowRight,
  Calendar,
  Cpu,
  DollarSign,
  FlaskConical,
  HeartPulse,
  Loader2,
  Play,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { ApiSource } from '../../api/orgBrainApi';
import type { SimulationResult } from '../../types/workflow';

interface SimulationViewProps {
  simulation: SimulationResult;
  showResults: boolean;
  simulating?: boolean;
  simulationSource?: ApiSource | 'offline';
  onSimulate: () => void;
  onApplyFix: () => void;
  applyingFix?: boolean;
  fixApplied: boolean;
}

export function SimulationView({
  simulation,
  showResults,
  simulating,
  simulationSource,
  onSimulate,
  onApplyFix,
  applyingFix,
  fixApplied,
}: SimulationViewProps) {
  return (
    <div className="space-y-5">
      <div className="card p-6">
        <div className="flex items-start justify-between gap-6 flex-wrap">
          <div className="flex items-start gap-3">
            <div className="chip-icon bg-sun-50 text-sun-600">
              <FlaskConical className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <div className="card-title">What-if Simulation</div>
                <SimulationSourcePill
                  simulating={simulating}
                  source={simulationSource}
                  shown={showResults}
                />
              </div>
              <h3 className="card-heading mt-0.5">
                {simulation.recommendedFix}
              </h3>
              <p className="text-[13px] text-ink-500 mt-1 max-w-2xl">
                Predicted outcome of applying the recommended fix to the blocked
                maintenance approval workflow. Based on historical memory +
                current task graph.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!showResults && (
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
            )}
            {showResults && !fixApplied && (
              <>
                <button
                  onClick={onSimulate}
                  disabled={simulating}
                  className="btn-ghost"
                  title="Re-run simulation"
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
                  disabled={applyingFix}
                  className="btn-success"
                >
                  {applyingFix ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  {applyingFix ? 'Dispatching…' : 'Apply Fix via Genspark'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {!showResults && !simulating && (
        <div className="card p-10 text-center">
          <div className="w-14 h-14 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center mx-auto">
            <FlaskConical className="w-6 h-6" />
          </div>
          <h3 className="mt-4 text-[17px] font-semibold text-ink-900">
            Ready to simulate
          </h3>
          <p className="mt-1 text-[13px] text-ink-500 max-w-md mx-auto">
            The Simulation Agent will predict revenue saving, days recovered,
            and the new workflow health score — without touching any enterprise
            system.
          </p>
        </div>
      )}

      {simulating && !showResults && (
        <div className="card p-10 text-center">
          <Loader2 className="w-10 h-10 text-brand-600 mx-auto animate-spin" />
          <h3 className="mt-4 text-[15px] font-semibold text-ink-900">
            Claude is running the simulation…
          </h3>
          <p className="mt-1 text-[12.5px] text-ink-500 max-w-md mx-auto">
            Projecting the delay reduction, revenue recovered, and the new
            workflow health score from the recommended fix.
          </p>
        </div>
      )}

      {showResults && (
        <div className="animate-fade-in grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-5 items-stretch">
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
            <div className="hidden lg:block h-20 w-px bg-gradient-to-b from-transparent via-brand-300 to-transparent" />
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
            <div className="hidden lg:block h-20 w-px bg-gradient-to-b from-transparent via-brand-300 to-transparent" />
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
      )}

      {showResults && (
        <div
          className="card p-5 animate-fade-in border-mint-100"
          style={{
            backgroundImage:
              'linear-gradient(135deg, rgba(209, 250, 229, 0.45) 0%, rgba(255, 255, 255, 0.5) 100%)',
          }}
        >
          <div className="flex items-start gap-4 flex-wrap">
            <div className="chip-icon bg-white text-mint-700 shadow-ring">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="card-title text-mint-700">Recommended fix</div>
              <div className="text-[15px] font-semibold text-ink-900 mt-0.5">
                {simulation.recommendedFix}
              </div>
              <div className="text-[12.5px] text-ink-600 mt-1">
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
            {!fixApplied && (
              <button
                onClick={onApplyFix}
                disabled={applyingFix}
                className="btn-success"
              >
                {applyingFix ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                {applyingFix ? 'Dispatching…' : 'Apply Fix via Genspark'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function SimulationSourcePill({
  simulating,
  source,
  shown,
}: {
  simulating?: boolean;
  source?: ApiSource | 'offline';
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
  if (!shown || !source || source === 'offline') return null;
  if (source === 'claude') {
    return (
      <span className="pill pill-purple">
        <Sparkles className="w-3 h-3" />
        Claude live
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

      <div className="mt-4 space-y-4">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div key={m.label}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[11.5px] text-ink-500 uppercase tracking-wider font-semibold">
                  <Icon className="w-3.5 h-3.5" />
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
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-[32px] font-semibold text-ink-900 tracking-tight tabular-nums leading-none">
                  {m.value}
                </span>
                {m.unit && (
                  <span className="text-[12px] text-ink-500 font-medium">
                    {m.unit}
                  </span>
                )}
              </div>
              {typeof m.progress === 'number' && (
                <div className="mt-2 h-1.5 rounded-full bg-white/80 border border-ink-900/[0.06] overflow-hidden">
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
