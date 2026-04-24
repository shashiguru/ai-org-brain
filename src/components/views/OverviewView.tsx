import { FlaskConical, Lightbulb, MessageCircle, Network } from 'lucide-react';
import type { Message, WorkflowIntelligence, WorkflowStep } from '../../types/workflow';
import { AlertsPanel } from '../AlertsPanel';
import { KpiCards, type KpiState } from '../KpiCards';
import { WorkflowGraph } from '../WorkflowGraph';

interface OverviewViewProps {
  intel: WorkflowIntelligence;
  workflow: WorkflowStep[];
  kpis: KpiState;
  fixApplied: boolean;
  scenarioTitle?: string;
  scenarioSubtitle?: string;
  messages?: Message[];
  onGoReasoning: () => void;
  onGoSimulation: () => void;
}

export function OverviewView({
  intel,
  workflow,
  kpis,
  fixApplied,
  scenarioTitle,
  scenarioSubtitle,
  messages,
  onGoReasoning,
  onGoSimulation,
}: OverviewViewProps) {
  return (
    <div className="flex h-full min-h-0 flex-col gap-2.5 min-w-0 max-w-full">
      <HeroBar
        intel={intel}
        fixApplied={fixApplied}
        onGoReasoning={onGoReasoning}
        onGoSimulation={onGoSimulation}
      />

      <KpiCards kpis={kpis} fixApplied={fixApplied} />

      {/* Workflow (main) + aside. Shares remaining vertical space so nothing
          overflows the viewport. Aside drops onto a second row only on small screens. */}
      <div
        className="grid min-h-0 flex-1 min-w-0 grid-cols-1 items-stretch gap-2.5 md:grid-cols-[minmax(0,1fr)_minmax(0,17rem)] xl:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]"
        style={{ gridTemplateRows: 'minmax(0, 1fr)' }}
      >
        <div className="min-w-0 min-h-0 max-w-full">
          <WorkflowGraph
            steps={workflow}
            title={scenarioTitle}
            subtitle={scenarioSubtitle}
          />
        </div>
        <aside className="flex min-w-0 min-h-0 max-w-full flex-col gap-2.5">
          <AlertsPanel alerts={intel.alerts} />
          <MessageFeed messages={messages ?? []} />
        </aside>
      </div>
    </div>
  );
}

function HeroBar({
  intel,
  fixApplied,
  onGoReasoning,
  onGoSimulation,
}: {
  intel: WorkflowIntelligence;
  fixApplied: boolean;
  onGoReasoning: () => void;
  onGoSimulation: () => void;
}) {
  const headline = fixApplied
    ? 'Workflow recovered — agents unblocked the approval chain'
    : intel.rootCause.primaryCause;

  return (
    <div
      className="card flex items-center gap-4 px-4 py-3 sm:px-5"
      style={{
        backgroundImage:
          'linear-gradient(135deg, rgba(224, 231, 255, 0.45) 0%, rgba(253, 244, 255, 0.42) 55%, rgba(255, 255, 255, 0.55) 100%)',
      }}
    >
      <div
        className="chip-icon flex-shrink-0 text-white shadow-glow"
        style={{
          backgroundImage:
            'linear-gradient(135deg, #6366f1 0%, #8b5cf6 55%, #4f46e5 100%)',
        }}
      >
        <Lightbulb className="w-4 h-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-brand-700">
          Workflow intelligence
          {fixApplied ? (
            <span className="pill pill-green text-[9.5px]">Fix Applied</span>
          ) : (
            <span className="pill pill-red text-[9.5px]">Action required</span>
          )}
        </div>
        <h1 className="truncate text-[15px] sm:text-[16px] font-semibold text-ink-900 tracking-tight leading-tight mt-0.5">
          {headline}
        </h1>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          onClick={onGoReasoning}
          className="btn-ghost !py-2 !px-3 text-[12.5px]"
        >
          <Network className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Agent Reasoning</span>
        </button>
        <button
          onClick={onGoSimulation}
          className="btn-primary !py-2 !px-3 text-[12.5px]"
        >
          <FlaskConical className="w-3.5 h-3.5" />
          {fixApplied ? 'Review Simulation' : 'Simulate & Act'}
        </button>
      </div>
    </div>
  );
}

function MessageFeed({ messages }: { messages: Message[] }) {
  return (
    <div className="card flex min-h-0 min-w-0 max-w-full flex-1 flex-col p-4">
      <div className="mb-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="chip-icon bg-ink-50 text-ink-700 w-8 h-8">
            <MessageCircle className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="card-title">Signal Feed</div>
            <div className="text-[11px] text-ink-500 leading-tight">
              Teams · Email
            </div>
          </div>
        </div>
        <span className="pill pill-gray text-[10px]">{messages.length}</span>
      </div>
      <ul className="min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-1">
        {messages.map((m) => (
          <li
            key={m.id}
            className="rounded-lg border border-ink-900/[0.06] bg-white/60 px-2.5 py-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-[11.5px] font-semibold text-ink-900 truncate">
                {m.from}
                <span className="ml-1.5 text-[10px] font-medium text-ink-400 uppercase tracking-wider">
                  {m.role}
                </span>
              </div>
              <div className="text-[9.5px] font-mono text-ink-400 flex-shrink-0">
                {m.timestamp}
              </div>
            </div>
            <div className="text-[11.5px] text-ink-700 mt-0.5 leading-snug line-clamp-2">
              {m.text}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
