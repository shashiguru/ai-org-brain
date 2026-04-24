import { Brain, Loader2, Send, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { askOrgBrain, type ChatAnalysisContext } from '../../api/orgBrainApi';
import type { WorkflowIntelligence } from '../../types/workflow';

interface ChatViewProps {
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
  'What is the business impact?',
  'What fix do you recommend?',
  'How did the agents decide this?',
];

export function ChatView({ intel, fixApplied, analysis }: ChatViewProps) {
  const [turns, setTurns] = useState<ChatTurn[]>([
    {
      role: 'ai',
      text: "I've analysed the Wind Turbine WT-03 maintenance workflow. Ask me why it's delayed, who's blocking, the business impact, or how the agents decided — grounded only in the live workflow data.",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [turns, loading]);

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
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void handleAsk(input);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-5 items-start">
      <div
        className="card flex flex-col overflow-hidden"
        style={{ height: 'calc(100vh - 220px)', minHeight: 560 }}
      >
        <div className="px-5 py-3.5 border-b border-ink-900/[0.06] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="chip-icon bg-brand-50 text-brand-700 w-8 h-8">
              <Brain className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[13px] font-semibold text-ink-900">
                Org Brain · Workflow Copilot
              </div>
              <div className="text-[11px] text-ink-500">
                Grounded answers over messages, tasks, and memory
              </div>
            </div>
          </div>
          <span className="pill pill-purple">
            <Sparkles className="w-3 h-3" />
            Claude-powered
          </span>
        </div>

        <div
          ref={scrollerRef}
          className="flex-1 overflow-y-auto px-5 py-5 space-y-3"
        >
          {turns.map((t, i) => (
            <div
              key={i}
              className={`flex items-start gap-3 animate-fade-in ${
                t.role === 'user' ? 'justify-end' : ''
              }`}
            >
              {t.role === 'ai' && (
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-white shadow-ring flex-shrink-0 mt-0.5"
                  style={{
                    backgroundImage:
                      'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                  }}
                >
                  <Brain className="w-3.5 h-3.5" />
                </div>
              )}
              <div
                className={`rounded-2xl px-4 py-2.5 text-[13.5px] max-w-[78%] leading-snug ${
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
                {t.role === 'ai' &&
                  (t.sources?.length || t.source) && (
                    <div className="mt-1.5 flex flex-wrap items-center gap-1">
                      {t.source && t.source !== 'offline' && (
                        <span
                          className={`pill text-[9.5px] ${
                            t.source === 'claude'
                              ? 'pill-purple'
                              : 'pill-gray'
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
                          Offline · demo answer
                        </span>
                      )}
                      {t.sources?.map((s) => (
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
            <div className="flex items-start gap-3 animate-fade-in">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center text-white shadow-ring flex-shrink-0 mt-0.5"
                style={{
                  backgroundImage:
                    'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                }}
              >
                <Brain className="w-3.5 h-3.5" />
              </div>
              <div className="rounded-2xl px-4 py-2.5 text-[13px] bg-white border border-ink-900/[0.06] text-ink-600 inline-flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-600" />
                Claude is reasoning over the workflow…
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-ink-900/[0.06]">
          <div className="text-[10px] uppercase tracking-[0.14em] font-semibold text-ink-500 mb-2">
            Suggested questions
          </div>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => void handleAsk(s)}
                disabled={loading}
                className="text-[12px] px-2.5 py-1.5 rounded-full bg-white border border-ink-900/[0.08] hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 transition-colors text-ink-700 disabled:opacity-60 disabled:hover:border-ink-900/[0.08] disabled:hover:bg-white disabled:hover:text-ink-700"
              >
                {s}
              </button>
            ))}
          </div>
          <form
            onSubmit={onSubmit}
            className="flex items-center gap-2 rounded-xl border border-ink-900/[0.08] bg-white/70 px-3 py-2.5 focus-within:border-brand-300"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about delays, blockers, fixes, or agent reasoning…"
              className="flex-1 bg-transparent text-[13px] text-ink-900 placeholder:text-ink-400 focus:outline-none"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="w-8 h-8 rounded-lg bg-brand-600 hover:bg-brand-700 text-white flex items-center justify-center disabled:bg-ink-100 disabled:text-ink-400"
            >
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
            </button>
          </form>
        </div>
      </div>

      <div className="space-y-4">
        <div className="card p-4">
          <div className="card-title">Grounded context</div>
          <ul className="mt-2 space-y-1.5 text-[12px] text-ink-600">
            <li className="flex justify-between">
              <span>Messages analysed</span>
              <span className="font-semibold text-ink-900">7</span>
            </li>
            <li className="flex justify-between">
              <span>Tasks in graph</span>
              <span className="font-semibold text-ink-900">
                {intel.workflow.length}
              </span>
            </li>
            <li className="flex justify-between">
              <span>Bottlenecks</span>
              <span className="font-semibold text-coral-700">
                {intel.bottlenecks.length}
              </span>
            </li>
            <li className="flex justify-between">
              <span>Revenue risk</span>
              <span className="font-semibold text-ink-900">
                ${intel.impact.currentImpact.toLocaleString()}
              </span>
            </li>
            <li className="flex justify-between">
              <span>Memory matches</span>
              <span className="font-semibold text-brand-700">
                {intel.rootCause.memoryInsight ? 1 : 0}
              </span>
            </li>
          </ul>
        </div>

        <div className="card p-4">
          <div className="card-title">Available skills</div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[
              'extractWorkflow',
              'detectBottlenecks',
              'analyzeRootCause',
              'calculateBusinessImpact',
              'simulateFix',
              'triggerAction',
            ].map((s) => (
              <span
                key={s}
                className="text-[10.5px] font-mono rounded-md bg-ink-50 text-ink-700 border border-ink-100 px-1.5 py-0.5"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>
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
    return `Recommended fix: ${simulation.recommendedFix}\n\nPredicted outcome: delay ${simulation.before.delayDays}d → ${simulation.after.delayDays}d, health ${simulation.before.healthScore}% → ${simulation.after.healthScore}%, saving $${simulation.after.potentialSaving.toLocaleString()}.${fixApplied ? '\n\nFix has been dispatched via Genspark.' : ''}`;
  }
  if (q.includes('agent') || q.includes('decide') || q.includes('how')) {
    return `The Supervisor ran a 6-step plan from the Planner Agent, then delegated to subagents:\n${trace
      .map((t) => `• ${t.agent}: ${t.role}`)
      .join('\n')}`;
  }
  return 'Backend unreachable — I can still answer from the demo data. Try one of the suggested questions above.';
}
