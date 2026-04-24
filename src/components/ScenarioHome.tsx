import {
  AlertTriangle,
  ArrowRight,
  Brain,
  Droplets,
  Flame,
  Sun,
  Wind,
  Zap,
} from 'lucide-react';
import type { ComponentType } from 'react';
import { SCENARIOS, type ScenarioData } from '../data/scenarios';

interface ScenarioHomeProps {
  onSelect: (scenario: ScenarioData) => void;
}

const SECTOR_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  'RENEWABLES-WIND': Wind,
  'RENEWABLES-SOLAR': Sun,
  'UTILITIES-WATER': Droplets,
  'ENERGY-WTE': Flame,
};

const ACCENT: Record<string, { icon: string; bar: string; sector: string }> = {
  brand: {
    icon: 'bg-brand-50 text-brand-600',
    bar: 'bg-brand-500',
    sector: 'text-brand-600',
  },
  sun: {
    icon: 'bg-sun-50 text-sun-600',
    bar: 'bg-sun-500',
    sector: 'text-sun-600',
  },
  coral: {
    icon: 'bg-coral-50 text-coral-600',
    bar: 'bg-coral-500',
    sector: 'text-coral-600',
  },
  mint: {
    icon: 'bg-mint-50 text-mint-700',
    bar: 'bg-mint-500',
    sector: 'text-mint-700',
  },
};

export function ScenarioHome({ onSelect }: ScenarioHomeProps) {
  return (
    <div className="flex h-screen w-full flex-col overflow-hidden">
      {/* ── Top brand bar ── */}
      <header className="flex-shrink-0 border-b border-ink-900/[0.06] bg-white/80 backdrop-blur-xl px-6 lg:px-10 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-glow flex-shrink-0"
            style={{
              backgroundImage:
                'linear-gradient(135deg, #6366f1 0%, #8b5cf6 55%, #ec4899 100%)',
            }}
          >
            <Brain className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[14px] font-semibold text-ink-900 tracking-tight leading-tight">
              AI Workflow Manager
              <span className="text-ink-400 font-normal"> · Org Brain</span>
            </div>
            <div className="text-[11px] text-ink-500 leading-tight">
              Situation room for enterprise workflows across Sembcorp assets
            </div>
          </div>
        </div>
        <span className="hidden md:flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-[11px] font-semibold text-brand-700">
          <Zap className="w-3 h-3" />
          LIVE DEMO
        </span>
      </header>

      {/* ── Main content ── */}
      <main className="flex-1 min-h-0 overflow-y-auto px-6 lg:px-10 py-8">
        <div className="max-w-[1200px] mx-auto">
          {/* Hero text */}
          <div className="mb-8">
            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-600 mb-2">
              Active use cases
            </div>
            <h1 className="text-[28px] sm:text-[34px] font-semibold text-ink-900 tracking-tight leading-tight">
              Pick a workflow to open its live situation room.
            </h1>
            <p className="mt-3 max-w-2xl text-[14px] text-ink-500 leading-relaxed">
              Each card below is a real-time workflow across Sembcorp's portfolio — wind, solar, water, waste-to-energy.
              Open one and the agentic swarm will trace the workflow, detect the bottleneck, quantify the impact,
              simulate a fix, and recommend actions.
            </p>
          </div>

          {/* Scenario grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {SCENARIOS.map((scenario) => (
              <ScenarioCard
                key={scenario.id}
                scenario={scenario}
                onSelect={onSelect}
              />
            ))}
          </div>

          {/* Footer note */}
          <p className="mt-8 text-center text-[11px] text-ink-400">
            <span className="font-semibold text-brand-700">Claude</span> reasoning agents analyse and simulate workflow decisions ·{' '}
            <span className="font-semibold text-mint-700">Genspark-style</span> orchestration triggers enterprise actions.
          </p>
        </div>
      </main>
    </div>
  );
}

function ScenarioCard({
  scenario,
  onSelect,
}: {
  scenario: ScenarioData;
  onSelect: (s: ScenarioData) => void;
}) {
  const iconKey = `${scenario.sector}-${scenario.sectorType}`;
  const Icon = SECTOR_ICONS[iconKey] ?? Wind;
  const accent = ACCENT[scenario.accentColor] ?? ACCENT.brand;
  const isCritical = scenario.status === 'critical';
  const revenueRisk =
    scenario.businessParams.revenueLossPerDay *
    scenario.businessParams.currentDelayDays;

  return (
    <button
      onClick={() => onSelect(scenario)}
      className="group card text-left relative overflow-hidden transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:outline-none"
    >
      {/* Accent top bar */}
      <div className={`absolute top-0 left-0 right-0 h-[3px] ${accent.bar}`} />

      <div className="p-5">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className={`chip-icon ${accent.icon} w-10 h-10 flex-shrink-0`}>
            <Icon className="w-5 h-5" />
          </div>
          <StatusBadge critical={isCritical} />
        </div>

        {/* Sector label */}
        <div className={`text-[10.5px] font-semibold uppercase tracking-[0.14em] ${accent.sector} mb-1`}>
          {scenario.sector} · {scenario.sectorType}
        </div>

        {/* Title + subtitle */}
        <h2 className="text-[17px] font-semibold text-ink-900 leading-snug tracking-tight">
          {scenario.title}
        </h2>
        <div className="text-[12px] text-ink-500 mt-0.5 mb-2.5">
          {scenario.subtitle}
        </div>

        {/* Description */}
        <p className="text-[13px] text-ink-600 leading-snug line-clamp-2 mb-4">
          {scenario.description}
        </p>

        {/* Stats row */}
        <div className="flex items-stretch gap-0 rounded-xl border border-ink-900/[0.07] bg-white/60 overflow-hidden mb-4">
          <Stat
            label="Revenue risk"
            value={`$${(revenueRisk / 1000).toFixed(0)}K`}
            valueClass={isCritical ? 'text-coral-600' : 'text-sun-600'}
          />
          <div className="w-px bg-ink-900/[0.06]" />
          <Stat
            label="Delay"
            value={`${scenario.businessParams.currentDelayDays}d`}
            valueClass="text-ink-900"
          />
          <div className="w-px bg-ink-900/[0.06]" />
          <Stat
            label="Steps"
            value={`${scenario.completedSteps}/${scenario.totalSteps}`}
            valueClass="text-ink-900"
          />
        </div>

        {/* Footer row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-[11.5px] text-ink-500">
            <span className="flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-coral-500" />
              {scenario.blockedCount} blocked
            </span>
            <span className="flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-ink-300" />
              {scenario.pendingCount} pending
            </span>
          </div>
          <span className="flex items-center gap-1 text-[12.5px] font-semibold text-brand-600 group-hover:gap-2 transition-all">
            Open workspace
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </button>
  );
}

function Stat({
  label,
  value,
  valueClass,
}: {
  label: string;
  value: string;
  valueClass: string;
}) {
  return (
    <div className="flex-1 px-3 py-2.5">
      <div className="text-[9.5px] font-semibold uppercase tracking-[0.1em] text-ink-400 mb-0.5">
        {label}
      </div>
      <div className={`text-[16px] font-semibold tabular-nums leading-tight ${valueClass}`}>
        {value}
      </div>
    </div>
  );
}

function StatusBadge({ critical }: { critical: boolean }) {
  return (
    <span
      className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold flex-shrink-0 ${
        critical
          ? 'bg-coral-50 text-coral-700 border border-coral-200'
          : 'bg-sun-50 text-sun-700 border border-sun-200'
      }`}
    >
      <AlertTriangle className="w-2.5 h-2.5" />
      {critical ? 'CRITICAL' : 'AT RISK'}
    </span>
  );
}
