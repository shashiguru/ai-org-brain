import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Loader2,
  ShieldAlert,
  Zap,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { TaskStatus, WorkflowStep } from '../types/workflow';

interface WorkflowGraphProps {
  steps: WorkflowStep[];
  title?: string;
  subtitle?: string;
}

const STATUS_META: Record<
  TaskStatus,
  {
    pill: string;
    card: string;
    ring: string;
    icon: ComponentType<{ className?: string }>;
    dot: string;
    iconColor: string;
  }
> = {
  Completed: {
    pill: 'pill-green',
    card: 'border-mint-100 bg-mint-50/40',
    ring: 'ring-mint-200',
    icon: CheckCircle2,
    dot: 'bg-mint-500',
    iconColor: 'text-mint-600',
  },
  'In Progress': {
    pill: 'pill-blue',
    card: 'border-brand-100 bg-brand-50/50',
    ring: 'ring-brand-200',
    icon: Loader2,
    dot: 'bg-brand-500',
    iconColor: 'text-brand-600',
  },
  Blocked: {
    pill: 'pill-red',
    card: 'border-coral-200 bg-coral-50/50',
    ring: 'ring-coral-200',
    icon: ShieldAlert,
    dot: 'bg-coral-500',
    iconColor: 'text-coral-600',
  },
  Delayed: {
    pill: 'pill-amber',
    card: 'border-sun-200 bg-sun-50/50',
    ring: 'ring-sun-200',
    icon: AlertTriangle,
    dot: 'bg-sun-500',
    iconColor: 'text-sun-600',
  },
  Pending: {
    pill: 'pill-gray',
    card: 'border-ink-100 bg-white',
    ring: 'ring-ink-200',
    icon: Clock,
    dot: 'bg-ink-300',
    iconColor: 'text-ink-400',
  },
  Escalated: {
    pill: 'pill-purple',
    card: 'border-brand-100 bg-gradient-to-br from-brand-50/70 to-fuchsia-50/60',
    ring: 'ring-fuchsia-200',
    icon: Zap,
    dot: 'bg-brand-500',
    iconColor: 'text-brand-600',
  },
};

/** Clear vertical pipeline: reads top → bottom like a real approval chain (no mystery grid). */
export function WorkflowGraph({ steps, title, subtitle }: WorkflowGraphProps) {
  return (
    <div className="card flex min-h-0 min-w-0 max-w-full h-full flex-col overflow-hidden px-4 py-3 sm:px-5 sm:py-4">
      <div className="mb-2 flex min-w-0 items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="card-title">Critical path</div>
          <h3 className="card-heading mt-0.5 truncate">
            {title ?? 'Wind Turbine WT-03'}
            {subtitle && (
              <span className="font-normal text-ink-400"> · {subtitle}</span>
            )}
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10.5px] text-ink-500 justify-end max-w-[55%]">
          <Legend color="bg-mint-500" label="Done" />
          <Legend color="bg-brand-500" label="Active" />
          <Legend color="bg-sun-500" label="Delayed" />
          <Legend color="bg-coral-500" label="Blocked" />
          <Legend color="bg-ink-300" label="Pending" />
        </div>
      </div>

      <ol className="list-none pl-0 min-h-0 flex-1 overflow-y-auto pr-1">
        {steps.map((step, idx) => {
          const meta = STATUS_META[step.status];
          const Icon = meta.icon;
          const isLast = idx === steps.length - 1;
          const elapsed =
            step.durationDays === 0
              ? '< 1 day'
              : `${step.durationDays} day${step.durationDays > 1 ? 's' : ''}`;
          return (
            <li
              key={step.id}
              className="flex min-w-0 gap-0 animate-slide-up"
              style={{
                animationDelay: `${idx * 50}ms`,
                animationFillMode: 'both',
              }}
            >
              {/* Step rail: number + vertical connector (classic timeline) */}
              <div
                className="flex w-7 shrink-0 flex-col items-center sm:w-8"
                aria-hidden
              >
                <div
                  className={`z-[1] flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-white shadow-card ring-2 ${meta.ring}`}
                >
                  <span className="text-[10px] font-bold tabular-nums text-ink-800">
                    {idx + 1}
                  </span>
                </div>
                {!isLast && (
                  <div
                    className="my-0.5 w-0.5 flex-shrink-0 bg-ink-200"
                    style={{ minHeight: '0.5rem' }}
                  />
                )}
              </div>

              <div
                className={`min-w-0 flex-1 pl-2 sm:pl-2.5 ${isLast ? 'pb-0' : 'pb-1.5'}`}
              >
                <div
                  className={`rounded-lg border ${meta.card} px-2.5 py-1.5 shadow-sm ring-1 ring-black/[0.03]`}
                >
                  {/* Row 1: icon + title + status pill */}
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${meta.iconColor} ${
                        step.status === 'In Progress' ? 'animate-spin' : ''
                      }`}
                    />
                    <span className="font-semibold text-ink-900 truncate text-[13.5px] leading-tight flex-1 min-w-0">
                      {step.title}
                    </span>
                    <span className={`pill ${meta.pill} shrink-0 text-[10px]`}>
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dot}`}
                      />
                      {step.status}
                    </span>
                  </div>

                  {/* Row 2: meta inline */}
                  <div className="mt-1 flex items-center gap-x-2.5 gap-y-0.5 text-[11px] text-ink-500 flex-wrap min-w-0">
                    <InlineMeta label="Owner" value={step.owner} />
                    <Divider />
                    <InlineMeta label="Elapsed" value={elapsed} tabular />
                    <Divider />
                    <span className="font-mono text-[10px] text-ink-400">
                      {step.id}
                    </span>
                    {step.blockedBy && (
                      <>
                        <Divider />
                        <span className="inline-flex items-center gap-1 text-coral-700">
                          <span className="font-semibold uppercase tracking-wider text-[9px]">
                            Blocked by
                          </span>
                          <span className="truncate">{step.blockedBy}</span>
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`h-1.5 w-1.5 rounded-full ${color}`} />
      {label}
    </span>
  );
}

function InlineMeta({
  label,
  value,
  tabular,
}: {
  label: string;
  value: string;
  tabular?: boolean;
}) {
  return (
    <span className="inline-flex items-baseline gap-1 min-w-0">
      <span className="text-[9.5px] font-semibold uppercase tracking-wider text-ink-400">
        {label}
      </span>
      <span
        className={`text-[12px] font-medium text-ink-700 truncate ${
          tabular ? 'tabular-nums' : ''
        }`}
      >
        {value}
      </span>
    </span>
  );
}

function Divider() {
  return <span className="h-3 w-px bg-ink-200/80" aria-hidden />;
}
