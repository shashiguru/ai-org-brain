import {
  Activity,
  AlertOctagon,
  DollarSign,
  HeartPulse,
  TrendingUp,
} from 'lucide-react';
import type { ComponentType } from 'react';

export interface KpiState {
  activeWorkflows: number;
  blockedTasks: number;
  revenueRisk: number;
  potentialSaving: number;
  workflowHealth: number;
}

interface KpiCardsProps {
  kpis: KpiState;
  fixApplied: boolean;
}

interface KpiDef {
  key: keyof KpiState;
  label: string;
  icon: ComponentType<{ className?: string }>;
  format: (v: number) => string;
  tone: 'blue' | 'red' | 'amber' | 'green' | 'purple';
  trend?: string;
}

const KPIS: KpiDef[] = [
  {
    key: 'activeWorkflows',
    label: 'Active Workflows',
    icon: Activity,
    format: (v) => v.toString(),
    tone: 'blue',
    trend: 'Monitored live',
  },
  {
    key: 'blockedTasks',
    label: 'Blocked Tasks',
    icon: AlertOctagon,
    format: (v) => v.toString(),
    tone: 'red',
    trend: 'On critical path',
  },
  {
    key: 'revenueRisk',
    label: 'Revenue Risk',
    icon: DollarSign,
    format: (v) => `$${v.toLocaleString()}`,
    tone: 'amber',
    trend: '12K USD / day',
  },
  {
    key: 'potentialSaving',
    label: 'Potential Saving',
    icon: TrendingUp,
    format: (v) => `$${v.toLocaleString()}`,
    tone: 'green',
    trend: 'With AI fix',
  },
  {
    key: 'workflowHealth',
    label: 'Workflow Health',
    icon: HeartPulse,
    format: (v) => `${v}%`,
    tone: 'purple',
    trend: 'Org Brain score',
  },
];

const TONE: Record<
  KpiDef['tone'],
  { chip: string; bar: string; glow: string }
> = {
  blue: {
    chip: 'bg-brand-50 text-brand-700',
    bar: 'from-brand-400 via-brand-500 to-brand-600',
    glow: 'rgba(99, 102, 241, 0.20)',
  },
  red: {
    chip: 'bg-coral-50 text-coral-600',
    bar: 'from-coral-500 via-coral-500 to-coral-600',
    glow: 'rgba(244, 63, 94, 0.18)',
  },
  amber: {
    chip: 'bg-sun-50 text-sun-600',
    bar: 'from-sun-500 via-sun-500 to-sun-600',
    glow: 'rgba(245, 158, 11, 0.20)',
  },
  green: {
    chip: 'bg-mint-50 text-mint-700',
    bar: 'from-mint-500 via-mint-500 to-mint-600',
    glow: 'rgba(16, 185, 129, 0.20)',
  },
  purple: {
    chip: 'bg-brand-50 text-brand-700',
    bar: 'from-brand-400 via-brand-500 to-fuchsia-500',
    glow: 'rgba(139, 92, 246, 0.22)',
  },
};

export function KpiCards({ kpis, fixApplied }: KpiCardsProps) {
  return (
    <div className="grid min-w-0 max-w-full grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
      {KPIS.map((def, i) => {
        const Icon = def.icon;
        const tone = TONE[def.tone];
        const value = kpis[def.key];
        const improved =
          fixApplied &&
          (def.key === 'workflowHealth' ||
            def.key === 'potentialSaving' ||
            def.key === 'blockedTasks');

        return (
          <div
            key={def.key}
            className="card relative flex items-center gap-3 overflow-hidden px-3.5 py-2.5 animate-slide-up"
            style={{
              animationDelay: `${i * 50}ms`,
              animationFillMode: 'both',
            }}
          >
            <div
              className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${tone.bar}`}
            />
            <div
              className={`chip-icon flex-shrink-0 ${tone.chip} w-9 h-9`}
            >
              <Icon className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1.5">
                <div className="text-[9.5px] font-semibold uppercase tracking-[0.08em] text-ink-500 truncate">
                  {def.label}
                </div>
                {improved && (
                  <span className="pill pill-green text-[9px] flex-shrink-0">
                    +
                  </span>
                )}
              </div>
              <div className="text-[18px] font-semibold text-ink-900 tracking-tight tabular-nums leading-tight">
                {def.format(value)}
              </div>
              {def.trend && (
                <div className="text-[9.5px] text-ink-400 leading-tight truncate">
                  {def.trend}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
