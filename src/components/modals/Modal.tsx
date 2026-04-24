import { X } from 'lucide-react';
import { useEffect } from 'react';
import type { ReactNode } from 'react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  rightSlot?: ReactNode;
  footer?: ReactNode;
  size?: 'md' | 'lg' | 'xl';
  children: ReactNode;
}

// Shared modal shell used for the Agent Reasoning and Simulation & Actions
// popups. It handles focus/scroll-lock, escape-to-close, and backdrop clicks so
// individual modals only worry about their content.
export function Modal({
  open,
  onClose,
  title,
  subtitle,
  icon,
  rightSlot,
  footer,
  size = 'lg',
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const widthClass =
    size === 'xl'
      ? 'max-w-[1180px]'
      : size === 'lg'
        ? 'max-w-[960px]'
        : 'max-w-[680px]';

  return (
    <div
      className="fixed inset-0 z-50 bg-ink-900/40 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fade-in"
      onClick={onClose}
    >
      <div
        className={`card w-full ${widthClass} max-h-[90vh] flex flex-col overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-ink-900/[0.06] flex items-start justify-between gap-4 flex-shrink-0">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            {icon && <div className="flex-shrink-0">{icon}</div>}
            <div className="min-w-0">
              <div className="text-[15px] font-semibold text-ink-900 leading-tight">
                {title}
              </div>
              {subtitle && (
                <div className="text-[12px] text-ink-500 mt-0.5 leading-snug">
                  {subtitle}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {rightSlot}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg text-ink-500 hover:bg-ink-50 flex items-center justify-center"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

        {footer && (
          <div className="px-6 py-3 border-t border-ink-900/[0.06] flex items-center justify-between gap-3 flex-shrink-0 bg-white/60">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
