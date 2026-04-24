import { Loader2, Network, Sparkles } from 'lucide-react';
import type { ApiSource } from '../../api/orgBrainApi';
import type { WorkflowIntelligence } from '../../types/workflow';
import { ReasoningView } from '../views/ReasoningView';
import { Modal } from './Modal';

interface ReasoningModalProps {
  open: boolean;
  onClose: () => void;
  intel: WorkflowIntelligence;
  agentsRunning: boolean;
  agentSource: ApiSource | 'offline';
  onRerun: () => void;
}

export function ReasoningModal({
  open,
  onClose,
  intel,
  agentsRunning,
  agentSource,
  onRerun,
}: ReasoningModalProps) {
  return (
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
          <Network className="w-5 h-5" />
        </div>
      }
      title="Agent Reasoning"
      subtitle="How the Planner, Supervisor, and subagents decided — grounded in messages, tasks, and memory."
      rightSlot={<SourcePill source={agentSource} running={agentsRunning} />}
      footer={
        <>
          <div className="text-[11.5px] text-ink-500">
            Plan · Execution trace · Root cause · Bottlenecks
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onRerun}
              disabled={agentsRunning}
              className="btn-ghost"
            >
              {agentsRunning ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              {agentsRunning ? 'Claude thinking…' : 'Re-run agents'}
            </button>
            <button onClick={onClose} className="btn-primary">
              Done
            </button>
          </div>
        </>
      }
    >
      <ReasoningView intel={intel} agentsRunning={agentsRunning} />
    </Modal>
  );
}

function SourcePill({
  source,
  running,
}: {
  source: ApiSource | 'offline';
  running: boolean;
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
    return <span className="pill pill-amber">Claude partial</span>;
  }
  return <span className="pill pill-gray">Demo fallback</span>;
}
