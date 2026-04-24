import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  Copy,
  Loader2,
  Mail,
  Rocket,
  ShieldAlert,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import {
  generateEscalationBrief,
  type ChatAnalysisContext,
  type EscalationResponse,
} from '../../api/orgBrainApi';
import type { ActionResult, WorkflowStep } from '../../types/workflow';

interface ActionsViewProps {
  actions: ActionResult[];
  summary?: string;
  fixApplied: boolean;
  applyingFix?: boolean;
  onApply: () => void;
  workflowBefore: WorkflowStep[];
  workflowAfter: WorkflowStep[];
  gensparkNote?: string;
  recommendedFix: string;
  analysis: ChatAnalysisContext;
}

export function ActionsView({
  actions,
  summary,
  fixApplied,
  applyingFix,
  onApply,
  workflowBefore,
  workflowAfter,
  gensparkNote,
  recommendedFix,
  analysis,
}: ActionsViewProps) {
  const [brief, setBrief] = useState<EscalationResponse | null>(null);
  const [briefLoading, setBriefLoading] = useState(false);
  const [briefError, setBriefError] = useState<string | undefined>();
  const [briefOpen, setBriefOpen] = useState(false);
  const [briefSource, setBriefSource] = useState<
    'claude' | 'fallback' | 'partial' | 'offline'
  >('offline');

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
    <div className="space-y-5">
      <div className="card p-6">
        <div className="flex items-start justify-between gap-6 flex-wrap">
          <div className="flex items-start gap-3">
            <div className="chip-icon bg-mint-50 text-mint-700">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <div className="card-title">Action Agent · Genspark Orchestration</div>
              <h3 className="card-heading mt-0.5">
                Dispatch the recommended fix to enterprise systems
              </h3>
              <p className="text-[13px] text-ink-500 mt-1 max-w-2xl">
                Genspark-style orchestration: each action maps to a Super Agent
                recipe against Teams, Outlook, SAP PM, and the workflow graph.
              </p>
              {recommendedFix && (
                <div className="mt-2 text-[12.5px] text-ink-700">
                  <span className="font-semibold text-brand-700">
                    Recommended fix:
                  </span>{' '}
                  {recommendedFix}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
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
            <button
              onClick={onApply}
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
                  ? 'Dispatching via Genspark…'
                  : 'Apply Fix via Genspark'}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-5 items-start">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="chip-icon bg-brand-50 text-brand-700">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="card-title">Action Log</div>
                <div className="text-[12px] text-ink-500">
                  {fixApplied
                    ? 'Dispatched by Genspark orchestration'
                    : 'Prepared, not yet executed'}
                </div>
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
                  className="flex items-start gap-3 rounded-xl border border-mint-100 bg-gradient-to-br from-mint-50/50 to-white p-3 transition-all"
                  style={{
                    animation: 'slideUp 0.4s ease-out both',
                    animationDelay: `${i * 90}ms`,
                  }}
                >
                  <div className="chip-icon w-8 h-8 flex-shrink-0 bg-white text-mint-600 shadow-ring">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-[13px] font-semibold text-ink-900">
                        {a.label}
                      </div>
                      <span className="text-[10px] font-mono text-ink-400 flex-shrink-0">
                        {a.timestamp}
                      </span>
                    </div>
                    <div className="text-[12px] text-ink-600 mt-0.5 leading-snug">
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
                  <div className="chip-icon w-8 h-8 flex-shrink-0 bg-ink-50 text-ink-400">
                    <Circle className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-semibold text-ink-900">
                      {a.label}
                    </div>
                    <div className="text-[12px] text-ink-600 mt-0.5 leading-snug">
                      {a.detail}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {fixApplied && summary && (
            <div className="mt-4 rounded-xl border border-mint-200 bg-mint-50/60 p-3 text-[12.5px] text-mint-800 leading-snug">
              {summary}
            </div>
          )}
          {fixApplied && gensparkNote && (
            <div className="mt-2 text-[11px] text-ink-400 italic">
              {gensparkNote}
            </div>
          )}
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="chip-icon bg-sun-50 text-sun-600">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div>
                <div className="card-title">Workflow State · Before / After</div>
                <div className="text-[12px] text-ink-500">
                  Status diff driven by the action log
                </div>
              </div>
            </div>
          </div>

          <ul className="space-y-2">
            {workflowBefore.map((before, i) => {
              const after = workflowAfter[i];
              const changed = before.status !== after.status;
              return (
                <li
                  key={before.id}
                  className={`rounded-xl border p-3 ${
                    changed
                      ? 'border-brand-200 bg-gradient-to-br from-brand-50/40 to-white'
                      : 'border-ink-900/[0.06] bg-white/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-[13px] font-semibold text-ink-900 leading-tight truncate">
                      {before.title}
                    </div>
                    <span className="text-[10px] font-mono text-ink-400 flex-shrink-0">
                      {before.owner}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 text-[11px]">
                    <StatusBadge status={before.status} />
                    <span className="text-ink-300">→</span>
                    <StatusBadge status={after.status} highlight={changed} />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {briefOpen && (
        <EscalationBriefModal
          brief={brief}
          loading={briefLoading}
          error={briefError}
          source={briefSource}
          onClose={() => setBriefOpen(false)}
          onRegenerate={handleGenerateBrief}
        />
      )}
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
      className={`pill ${cls} ${highlight ? 'ring-2 ring-brand-200 ring-offset-1 ring-offset-white' : ''}`}
    >
      {status}
    </span>
  );
}

function EscalationBriefModal({
  brief,
  loading,
  error,
  source,
  onClose,
  onRegenerate,
}: {
  brief: EscalationResponse | null;
  loading: boolean;
  error?: string;
  source: 'claude' | 'fallback' | 'partial' | 'offline';
  onClose: () => void;
  onRegenerate: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!brief) return;
    const text = `Subject: ${brief.subject}\nTo: ${brief.recipients.join(', ')}\nPriority: ${brief.priority}\n\n${brief.body}`;
    void navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-ink-900/40 backdrop-blur-sm flex items-center justify-center p-6 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="card max-w-[680px] w-full max-h-[85vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-ink-900/[0.06] flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="chip-icon bg-brand-50 text-brand-700">
              <Mail className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="card-title">Escalation Brief</div>
              <div className="text-[11px] text-ink-500 mt-0.5">
                Drafted by the Escalation Agent · send as-is or edit before dispatch
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {source === 'claude' && (
              <span className="pill pill-purple">
                <Sparkles className="w-3 h-3" />
                Claude
              </span>
            )}
            {source === 'fallback' && (
              <span className="pill pill-gray">Fallback</span>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg text-ink-500 hover:bg-ink-50 flex items-center justify-center"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {loading && (
            <div className="flex items-center justify-center py-10 text-ink-500 text-[13px]">
              <Loader2 className="w-5 h-5 animate-spin mr-2 text-brand-600" />
              Claude is drafting the escalation…
            </div>
          )}
          {!loading && error && !brief && (
            <div className="flex items-start gap-2 rounded-xl border border-coral-200 bg-coral-50/60 p-3 text-[12.5px] text-coral-700">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>Backend unavailable — please retry. ({error})</span>
            </div>
          )}
          {!loading && brief && (
            <div className="space-y-4">
              <div>
                <div className="text-[10px] uppercase tracking-[0.14em] font-semibold text-ink-500 mb-1">
                  Subject
                </div>
                <div className="text-[14.5px] font-semibold text-ink-900 leading-snug">
                  {brief.subject}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.14em] font-semibold text-ink-500 mb-1">
                    Recipients
                  </div>
                  <ul className="space-y-0.5">
                    {brief.recipients.map((r) => (
                      <li
                        key={r}
                        className="text-[12.5px] text-ink-800 leading-snug"
                      >
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-[0.14em] font-semibold text-ink-500 mb-1">
                    Priority
                  </div>
                  <span
                    className={`pill ${
                      brief.priority === 'Critical' || brief.priority === 'High'
                        ? 'pill-red'
                        : brief.priority === 'Medium'
                          ? 'pill-amber'
                          : 'pill-gray'
                    }`}
                  >
                    {brief.priority}
                  </span>
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-[0.14em] font-semibold text-ink-500 mb-1">
                  Body
                </div>
                <pre className="whitespace-pre-wrap font-sans text-[13px] leading-relaxed text-ink-800 bg-white/60 border border-ink-900/[0.06] rounded-xl p-4">
                  {brief.body}
                </pre>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-3 border-t border-ink-900/[0.06] flex items-center justify-between gap-3">
          <button
            onClick={onRegenerate}
            disabled={loading}
            className="btn-ghost"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            Regenerate
          </button>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="btn-ghost">
              Close
            </button>
            <button
              onClick={handleCopy}
              disabled={!brief || loading}
              className="btn-primary"
            >
              {copied ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              {copied ? 'Copied' : 'Copy brief'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
