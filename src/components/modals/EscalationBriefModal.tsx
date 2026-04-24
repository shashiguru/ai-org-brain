import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import type { EscalationResponse } from '../../api/orgBrainApi';
import { Modal } from './Modal';

type EscalationSource = 'claude' | 'fallback' | 'partial' | 'offline';

interface EscalationBriefModalProps {
  open: boolean;
  brief: EscalationResponse | null;
  loading: boolean;
  error?: string;
  source: EscalationSource;
  onClose: () => void;
  onRegenerate: () => void;
}

export function EscalationBriefModal({
  open,
  brief,
  loading,
  error,
  source,
  onClose,
  onRegenerate,
}: EscalationBriefModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!brief) return;
    const text = `Subject: ${brief.subject}\nTo: ${brief.recipients.join(
      ', ',
    )}\nPriority: ${brief.priority}\n\n${brief.body}`;
    void navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      icon={
        <div className="chip-icon bg-brand-50 text-brand-700">
          <Mail className="w-4 h-4" />
        </div>
      }
      title="Escalation Brief"
      subtitle="Drafted by the Escalation Agent · send as-is or edit before dispatch"
      rightSlot={
        source === 'claude' ? (
          <span className="pill pill-purple">
            <Sparkles className="w-3 h-3" />
            Claude
          </span>
        ) : source === 'fallback' ? (
          <span className="pill pill-gray">Fallback</span>
        ) : null
      }
      footer={
        <>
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
        </>
      }
    >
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
    </Modal>
  );
}
