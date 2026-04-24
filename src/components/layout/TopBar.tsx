import {
  AlertTriangle,
  ArrowLeft,
  Brain,
  CheckCircle2,
  Cpu,
  Loader2,
  Play,
  Radio,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { ApiSource } from '../../api/orgBrainApi';

interface TopBarProps {
  fixApplied: boolean;
  onReset: () => void;
  onRunAgents?: () => void;
  agentsRunning?: boolean;
  agentSource?: ApiSource | 'offline';
  agentWarning?: string;
  scenarioTitle?: string;
  scenarioSubtitle?: string;
  onBack?: () => void;
}

export function TopBar({
  fixApplied,
  onReset,
  onRunAgents,
  agentsRunning,
  agentSource,
  agentWarning,
  scenarioTitle,
  scenarioSubtitle,
  onBack,
}: TopBarProps) {
  return (
    <header className="flex-shrink-0 z-20 min-w-0 max-w-full border-b border-ink-900/[0.06] bg-white/70 backdrop-blur-xl overflow-x-hidden">
      <div className="px-4 lg:px-6 py-2.5 flex min-w-0 items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {onBack && (
            <button
              onClick={onBack}
              className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-ink-500 hover:bg-ink-50 hover:text-ink-900 transition-colors"
              title="Back to scenarios"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-glow flex-shrink-0"
            style={{
              backgroundImage:
                'linear-gradient(135deg, #6366f1 0%, #8b5cf6 55%, #ec4899 100%)',
            }}
          >
            <Brain className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[14px] font-semibold text-ink-900 tracking-tight leading-tight truncate">
              Org Brain
              <span className="text-ink-400 font-normal">
                {' '}
                · AI Workflow Manager
              </span>
            </div>
            <div className="hidden md:flex items-center gap-1.5 text-[11.5px] text-ink-500 leading-tight mt-0.5 min-w-0">
              <span className="truncate font-medium text-brand-600">
                {scenarioTitle ?? 'Wind Turbine WT-03'}
              </span>
              {scenarioSubtitle && (
                <>
                  <span className="text-ink-300">·</span>
                  <span className="truncate">{scenarioSubtitle}</span>
                </>
              )}
              <span
                className={`ml-1 w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                  fixApplied ? 'bg-mint-500' : 'bg-coral-500 animate-pulse'
                }`}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <AgentSourceBadge source={agentSource} running={agentsRunning} />
          <div className="hidden 2xl:inline-flex items-center gap-2 rounded-full border border-ink-900/[0.08] bg-white/70 px-3 py-1.5 text-[11px] text-ink-600">
            <Radio className="w-3 h-3 text-mint-600 animate-pulse" />
            <span>
              Live ·{' '}
              <span className="font-semibold text-ink-800">
                {fixApplied ? 'Fix dispatched' : 'Bottleneck detected'}
              </span>
            </span>
          </div>
          {fixApplied && (
            <span className="pill pill-green">
              <CheckCircle2 className="w-3 h-3" />
              Fix Applied
            </span>
          )}
          {onRunAgents && (
            <button
              onClick={onRunAgents}
              className="btn-ghost !py-2 !px-3 text-[12.5px]"
              disabled={agentsRunning}
              title="Re-run Agents"
            >
              {agentsRunning ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Play className="w-3.5 h-3.5" />
              )}
              <span className="hidden md:inline">
                {agentsRunning ? 'Running…' : 'Re-run'}
              </span>
            </button>
          )}
          <button
            onClick={onReset}
            className="btn-ghost !py-2 !px-3 text-[12.5px]"
            title="Reset Demo"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Reset</span>
          </button>
        </div>
      </div>

      {agentWarning && (
        <div className="px-4 lg:px-6 pb-1.5 -mt-1">
          <div className="flex items-center gap-1.5 rounded-md border border-sun-200/80 bg-sun-50/80 px-2 py-1 text-[10.5px] text-sun-700 max-w-full">
            <AlertTriangle className="w-3 h-3 flex-shrink-0" />
            <span className="truncate leading-tight">{agentWarning}</span>
          </div>
        </div>
      )}
    </header>
  );
}

function AgentSourceBadge({
  source,
  running,
}: {
  source?: ApiSource | 'offline';
  running?: boolean;
}) {
  if (running) {
    return (
      <span className="pill pill-blue">
        <Loader2 className="w-3 h-3 animate-spin" />
        Claude agents thinking…
      </span>
    );
  }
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
      Demo fallback
    </span>
  );
}
