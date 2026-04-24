import {
  Brain,
  ChevronDown,
  Loader2,
  MessageSquare,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { askOrgBrain, type ChatAnalysisContext } from '../api/orgBrainApi';
import type { WorkflowIntelligence } from '../types/workflow';

interface FloatingChatProps {
  intel: WorkflowIntelligence;
  fixApplied: boolean;
  analysis: ChatAnalysisContext;
}

interface ChatTurn {
  role: 'user' | 'ai';
  text: string;
  sources?: string[];
  source?: 'claude' | 'fallback' | 'partial' | 'offline';
}

const SUGGESTIONS = [
  'Why is this delayed?',
  'Who is blocking the workflow?',
  'What fix do you recommend?',
  'What is the business impact?',
];

// Persistent chat dock in the bottom-right corner. Starts as a compact
// gradient FAB; clicking it opens a polished chat panel without navigating
// away from the main dashboard. Same backend as the old full-page chat.
export function FloatingChat({
  intel,
  fixApplied,
  analysis,
}: FloatingChatProps) {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(false);
  const [turns, setTurns] = useState<ChatTurn[]>([
    {
      role: 'ai',
      text: "Hi — I've analysed the Wind Turbine WT-03 maintenance workflow. Ask me why it's delayed, who's blocking, the business impact, or how the agents decided.",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollerRef.current;
    if (el && open) el.scrollTop = el.scrollHeight;
  }, [turns, loading, open]);

  const handleAsk = async (q: string) => {
    if (!q.trim() || loading) return;
    setTurns((t) => [...t, { role: 'user', text: q }]);
    setInput('');
    setLoading(true);

    const result = await askOrgBrain(q, undefined, analysis);
    if (result.ok) {
      setTurns((t) => [
        ...t,
        {
          role: 'ai',
          text: result.data.answer,
          sources: result.data.sourcesUsed,
          source: result.source,
        },
      ]);
    } else {
      setTurns((t) => [
        ...t,
        {
          role: 'ai',
          text: buildFallbackAnswer(q, intel, fixApplied),
          source: 'offline',
        },
      ]);
    }
    setLoading(false);
    if (!open) setUnread(true);
  };

  const toggle = () => {
    setOpen((o) => !o);
    if (!open) setUnread(false);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3 pointer-events-none">
      {open && (
        <div
          className="card pointer-events-auto w-[380px] max-w-[calc(100vw-2rem)] h-[560px] max-h-[calc(100vh-7rem)] flex flex-col overflow-hidden animate-fade-in shadow-cardHover"
          style={{ boxShadow: '0 24px 64px -20px rgba(15, 20, 32, 0.28)' }}
        >
          <div
            className="px-4 py-3 border-b border-ink-900/[0.06] flex items-center justify-between gap-2 flex-shrink-0"
            style={{
              backgroundImage:
                'linear-gradient(135deg, rgba(99, 102, 241, 0.08) 0%, rgba(139, 92, 246, 0.06) 55%, rgba(236, 72, 153, 0.05) 100%)',
            }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white shadow-ring flex-shrink-0"
                style={{
                  backgroundImage:
                    'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                }}
              >
                <Brain className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-ink-900 leading-tight">
                  Org Brain Copilot
                </div>
                <div className="text-[10.5px] text-ink-500 leading-tight flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5 text-brand-600" />
                  Claude-powered · grounded in this workflow
                </div>
              </div>
            </div>
            <button
              onClick={toggle}
              className="w-7 h-7 rounded-lg text-ink-500 hover:bg-white/70 flex items-center justify-center flex-shrink-0"
              aria-label="Minimise chat"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          <div
            ref={scrollerRef}
            className="flex-1 overflow-y-auto px-4 py-4 space-y-3"
          >
            {turns.map((t, i) => (
              <div
                key={i}
                className={`flex items-start gap-2 animate-fade-in ${
                  t.role === 'user' ? 'justify-end' : ''
                }`}
              >
                {t.role === 'ai' && (
                  <div
                    className="w-6 h-6 rounded-lg flex items-center justify-center text-white shadow-ring flex-shrink-0 mt-0.5"
                    style={{
                      backgroundImage:
                        'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                    }}
                  >
                    <Brain className="w-3 h-3" />
                  </div>
                )}
                <div
                  className={`rounded-2xl px-3 py-2 text-[12.5px] max-w-[80%] leading-snug ${
                    t.role === 'user'
                      ? 'text-white shadow-glow'
                      : 'bg-white border border-ink-900/[0.06] text-ink-800'
                  }`}
                  style={
                    t.role === 'user'
                      ? {
                          backgroundImage:
                            'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                        }
                      : undefined
                  }
                >
                  <div className="whitespace-pre-line">{t.text}</div>
                  {t.role === 'ai' && (t.sources?.length || t.source) && (
                    <div className="mt-1.5 flex flex-wrap items-center gap-1">
                      {t.source && t.source !== 'offline' && (
                        <span
                          className={`pill text-[9.5px] ${
                            t.source === 'claude' ? 'pill-purple' : 'pill-gray'
                          }`}
                        >
                          {t.source === 'claude'
                            ? 'Claude'
                            : t.source === 'partial'
                              ? 'Claude partial'
                              : 'Fallback'}
                        </span>
                      )}
                      {t.source === 'offline' && (
                        <span className="pill pill-gray text-[9.5px]">
                          Offline · demo
                        </span>
                      )}
                      {t.sources?.slice(0, 3).map((s) => (
                        <span
                          key={s}
                          className="text-[9.5px] font-mono rounded-md bg-ink-50 text-ink-500 border border-ink-100 px-1.5 py-0.5"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-start gap-2 animate-fade-in">
                <div
                  className="w-6 h-6 rounded-lg flex items-center justify-center text-white shadow-ring flex-shrink-0 mt-0.5"
                  style={{
                    backgroundImage:
                      'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                  }}
                >
                  <Brain className="w-3 h-3" />
                </div>
                <div className="rounded-2xl px-3 py-2 text-[12px] bg-white border border-ink-900/[0.06] text-ink-600 inline-flex items-center gap-2">
                  <Loader2 className="w-3 h-3 animate-spin text-brand-600" />
                  Claude is reasoning…
                </div>
              </div>
            )}
          </div>

          {turns.length <= 1 && !loading && (
            <div className="px-4 pb-2 pt-1 flex-shrink-0">
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => void handleAsk(s)}
                    className="text-[11px] px-2 py-1 rounded-full bg-white border border-ink-900/[0.08] hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 transition-colors text-ink-700"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleAsk(input);
            }}
            className="m-3 flex items-center gap-2 rounded-xl border border-ink-900/[0.08] bg-white/70 px-3 py-2 focus-within:border-brand-300 flex-shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask the Org Brain…"
              className="flex-1 bg-transparent text-[12.5px] text-ink-900 placeholder:text-ink-400 focus:outline-none min-w-0"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="w-7 h-7 rounded-lg bg-brand-600 hover:bg-brand-700 text-white flex items-center justify-center disabled:bg-ink-100 disabled:text-ink-400 flex-shrink-0"
            >
              {loading ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Send className="w-3 h-3" />
              )}
            </button>
          </form>
        </div>
      )}

      <button
        onClick={toggle}
        className="pointer-events-auto relative flex items-center gap-2 pl-3 pr-4 py-2.5 rounded-full text-white font-semibold text-[13px] shadow-glow transition-transform hover:-translate-y-px active:scale-[0.98]"
        style={{
          backgroundImage:
            'linear-gradient(135deg, #6366f1 0%, #8b5cf6 55%, #ec4899 100%)',
          boxShadow: '0 18px 48px -14px rgba(139, 92, 246, 0.65)',
        }}
        aria-label={open ? 'Close chat' : 'Open Org Brain chat'}
      >
        <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
          {open ? (
            <X className="w-3.5 h-3.5" />
          ) : (
            <MessageSquare className="w-3.5 h-3.5" />
          )}
        </div>
        <span className="hidden sm:inline">
          {open ? 'Close' : 'Ask the Org Brain'}
        </span>
        {!open && unread && (
          <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-coral-500 border-2 border-white" />
        )}
      </button>
    </div>
  );
}

function buildFallbackAnswer(
  question: string,
  intel: WorkflowIntelligence,
  fixApplied: boolean,
): string {
  const q = question.toLowerCase();
  const { rootCause, impact, simulation, bottlenecks, trace } = intel;

  if (q.includes('why') && q.includes('delay')) {
    return `${rootCause.summary}\n\nPrimary cause: ${rootCause.primaryCause}`;
  }
  if (q.includes('who') && (q.includes('block') || q.includes('workflow'))) {
    const owners = bottlenecks
      .map((b) => `• ${b.owner} — ${b.title} (${b.reason})`)
      .join('\n');
    return `The critical-path blockers are:\n${owners}`;
  }
  if (q.includes('business') || q.includes('impact')) {
    return `Current delay: ${impact.delayDays} days at $${impact.revenueLossPerDay.toLocaleString()}/day.\nCurrent revenue risk: $${impact.currentImpact.toLocaleString()}.\nPotential saving if fixed now: $${impact.potentialSaving.toLocaleString()}.`;
  }
  if (q.includes('recommend') || q.includes('fix')) {
    return `Recommended fix: ${simulation.recommendedFix}\n\nPredicted: delay ${simulation.before.delayDays}d → ${simulation.after.delayDays}d, health ${simulation.before.healthScore}% → ${simulation.after.healthScore}%, saving $${simulation.after.potentialSaving.toLocaleString()}.${fixApplied ? '\n\nFix has been dispatched via Genspark.' : ''}`;
  }
  if (q.includes('agent') || q.includes('decide') || q.includes('how')) {
    return `The Supervisor ran a 6-step plan from the Planner Agent, then delegated to subagents:\n${trace
      .map((t) => `• ${t.agent}: ${t.role}`)
      .join('\n')}`;
  }
  return 'Backend unreachable — I can still answer from the demo data. Try one of the suggested questions above.';
}
