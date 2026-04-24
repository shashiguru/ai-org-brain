import {
  Brain,
  FlaskConical,
  LayoutDashboard,
  MessageSquare,
  Network,
  Sparkles,
  Wind,
  Zap,
} from 'lucide-react';
import type { ComponentType } from 'react';

export type ViewId =
  | 'overview'
  | 'reasoning'
  | 'simulation'
  | 'actions'
  | 'chat';

interface NavItem {
  id: ViewId;
  label: string;
  icon: ComponentType<{ className?: string }>;
  hint: string;
  badge?: string;
}

const NAV: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, hint: 'KPIs · Workflow · Alerts' },
  { id: 'reasoning', label: 'Agent Reasoning', icon: Network, hint: 'Planner · Supervisor · Subagents', badge: '6' },
  { id: 'simulation', label: 'Simulation', icon: FlaskConical, hint: 'What-if: apply fix' },
  { id: 'actions', label: 'Actions', icon: Zap, hint: 'Genspark orchestration' },
  { id: 'chat', label: 'AI Chat', icon: MessageSquare, hint: 'Ask the Org Brain' },
];

interface SidebarProps {
  active: ViewId;
  onSelect: (id: ViewId) => void;
  fixApplied: boolean;
}

export function Sidebar({ active, onSelect, fixApplied }: SidebarProps) {
  return (
    <aside className="w-[260px] flex-shrink-0 bg-ink-950 text-ink-100 border-r border-white/5 flex flex-col h-screen sticky top-0">
      <div className="px-5 py-5 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-glow flex-shrink-0"
            style={{
              backgroundImage:
                'linear-gradient(135deg, #6366f1 0%, #8b5cf6 55%, #ec4899 100%)',
            }}
          >
            <Brain className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-semibold text-white tracking-tight leading-tight">
              Org Brain
            </div>
            <div className="text-[11px] text-ink-400 leading-tight">
              AI Workflow Manager
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 pt-4 pb-3">
        <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-500 px-2 mb-2">
          Active Workflow
        </div>
        <div className="rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2.5 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-brand-500/15 text-brand-300 flex items-center justify-center flex-shrink-0">
            <Wind className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-semibold text-white leading-tight truncate">
              Wind Turbine WT-03
            </div>
            <div className="text-[10px] text-ink-400 leading-tight mt-0.5">
              Maintenance Approval
            </div>
          </div>
          <span
            className={`w-2 h-2 rounded-full flex-shrink-0 ${
              fixApplied ? 'bg-mint-500' : 'bg-coral-500 animate-pulse'
            }`}
          />
        </div>
      </div>

      <nav className="px-3 py-2 flex-1 overflow-y-auto">
        <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-500 px-2 mb-2">
          Workspace
        </div>
        <ul className="space-y-1">
          {NAV.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === active;
            return (
              <li key={item.id}>
                <button
                  onClick={() => onSelect(item.id)}
                  className={`w-full group flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all ${
                    isActive
                      ? 'bg-white/10 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]'
                      : 'text-ink-300 hover:bg-white/[0.04] hover:text-white'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                      isActive
                        ? 'bg-brand-500/20 text-brand-300'
                        : 'bg-white/[0.04] text-ink-400 group-hover:text-ink-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-semibold leading-tight">
                      {item.label}
                    </div>
                    <div
                      className={`text-[10.5px] leading-tight mt-0.5 truncate ${
                        isActive ? 'text-ink-300' : 'text-ink-500'
                      }`}
                    >
                      {item.hint}
                    </div>
                  </div>
                  {item.badge && (
                    <span className="text-[10px] font-mono font-semibold rounded-md bg-white/[0.06] border border-white/5 px-1.5 py-0.5 text-ink-300 flex-shrink-0">
                      {item.badge}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="px-4 py-4 border-t border-white/5 space-y-2">
        <div
          className="rounded-xl p-3 relative overflow-hidden"
          style={{
            backgroundImage:
              'linear-gradient(135deg, rgba(99, 102, 241, 0.18) 0%, rgba(139, 92, 246, 0.16) 55%, rgba(236, 72, 153, 0.14) 100%)',
          }}
        >
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-300">
            <Sparkles className="w-3 h-3" />
            Agentic stack
          </div>
          <div className="text-[11px] text-ink-200 mt-1 leading-snug">
            Skills · Planner · Subagents · Supervisor · Memory
          </div>
        </div>
        <div className="text-[10px] text-ink-500 text-center pt-1">
          Sembcorp × Temasek · Hackathon MVP
        </div>
      </div>
    </aside>
  );
}
