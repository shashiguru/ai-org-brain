import { Brain, GitBranch, Lightbulb, Loader2, Workflow } from 'lucide-react';
import type { WorkflowIntelligence } from '../../types/workflow';

interface ReasoningViewProps {
  intel: WorkflowIntelligence;
  agentsRunning?: boolean;
}

export function ReasoningView({ intel, agentsRunning }: ReasoningViewProps) {
  const { plan, trace, rootCause, bottlenecks } = intel;

  return (
    <div className="relative grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-5 items-start">
      {agentsRunning && (
        <div className="absolute inset-0 z-10 bg-white/55 backdrop-blur-[1px] rounded-2xl flex items-center justify-center pointer-events-none">
          <div className="flex items-center gap-2 bg-white/90 border border-ink-900/[0.08] shadow-card rounded-full px-3 py-1.5 text-[12px] text-brand-700">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Claude agents thinking…
          </div>
        </div>
      )}
      <div className="card p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="chip-icon bg-brand-50 text-brand-700">
            <GitBranch className="w-4 h-4" />
          </div>
          <div>
            <div className="card-title">Planner Agent</div>
            <div className="text-[12px] text-ink-500">
              6-step resolution plan
            </div>
          </div>
        </div>
        <ol className="relative space-y-1">
          <span className="absolute left-[17px] top-3 bottom-3 w-px bg-ink-900/10" />
          {plan.steps.map((step, i) => (
            <li
              key={step.step}
              className="relative flex items-start gap-3 rounded-xl px-2 py-2 hover:bg-white/60"
            >
              <span className="relative z-10 mt-0.5 w-[26px] h-[26px] rounded-lg bg-white border border-ink-900/[0.08] text-brand-700 text-[10px] font-mono font-semibold flex items-center justify-center shadow-ring flex-shrink-0">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] text-ink-900 font-medium leading-tight">
                  {step.label}
                </div>
                <div className="text-[11px] text-ink-400 font-mono mt-0.5">
                  {step.step}
                </div>
                <div className="text-[11px] text-brand-700 mt-0.5">
                  → {step.agent}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="space-y-5">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="chip-icon bg-mint-50 text-mint-700">
                <Workflow className="w-4 h-4" />
              </div>
              <div>
                <div className="card-title">Supervisor · Execution Trace</div>
                <div className="text-[12px] text-ink-500">
                  Claude-style tool-calling loop
                </div>
              </div>
            </div>
            <span className="pill pill-purple">{trace.length} agents ran</span>
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {trace.map((t, i) => (
              <li
                key={i}
                className="rounded-xl border border-ink-900/[0.06] bg-white/70 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="chip-icon w-7 h-7 bg-brand-50 text-brand-700">
                      <Brain className="w-3.5 h-3.5" />
                    </div>
                    <div className="text-[13px] font-semibold text-ink-900">
                      {t.agent}
                    </div>
                  </div>
                  {t.skillsUsed.length > 0 && (
                    <span className="pill pill-blue text-[10px]">
                      {t.skillsUsed.length} skill
                      {t.skillsUsed.length > 1 ? 's' : ''}
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-ink-500 mt-1.5">{t.role}</div>
                <div className="text-[12.5px] text-ink-800 mt-1.5 leading-snug">
                  {t.output}
                </div>
                {t.skillsUsed.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {t.skillsUsed.map((s) => (
                      <span
                        key={s}
                        className="text-[10px] font-mono rounded-md bg-ink-50 text-ink-700 border border-ink-100 px-1.5 py-0.5"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1.3fr_1fr] gap-5">
          <div className="card p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="chip-icon bg-brand-50 text-brand-700">
                <Lightbulb className="w-4 h-4" />
              </div>
              <div>
                <div className="card-title">Root Cause · Synthesis</div>
                <div className="text-[12px] text-ink-500">
                  Grounded in messages + task graph + memory
                </div>
              </div>
            </div>
            <p className="text-[13.5px] leading-relaxed text-ink-800 bg-gradient-to-br from-brand-50/50 to-white border border-brand-100 rounded-xl p-4">
              {rootCause.summary}
            </p>
            <div className="mt-4">
              <div className="text-[11px] font-semibold text-ink-500 uppercase tracking-[0.12em] mb-2">
                Contributing factors
              </div>
              <ul className="space-y-1.5">
                {rootCause.contributingFactors.map((f, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-[13px] text-ink-700"
                  >
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-sun-500 flex-shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="card p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="chip-icon bg-coral-50 text-coral-600">
                <Workflow className="w-4 h-4" />
              </div>
              <div>
                <div className="card-title">Detected Bottlenecks</div>
                <div className="text-[12px] text-ink-500">
                  Ranked by severity
                </div>
              </div>
            </div>
            <ul className="space-y-2">
              {bottlenecks.map((b) => (
                <li
                  key={b.taskId}
                  className="rounded-xl border border-ink-900/[0.06] bg-white/70 p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-[13px] font-semibold text-ink-900">
                      {b.title}
                    </div>
                    <span
                      className={`pill text-[10px] ${
                        b.severity === 'high'
                          ? 'pill-red'
                          : b.severity === 'medium'
                            ? 'pill-amber'
                            : 'pill-gray'
                      }`}
                    >
                      {b.severity}
                    </span>
                  </div>
                  <div className="text-[11px] text-ink-500 mt-0.5">
                    {b.owner} · {b.delayDays}d delay
                  </div>
                  <div className="text-[12px] text-ink-700 mt-1 leading-snug">
                    {b.reason}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
