import { AlertTriangle, Bell } from 'lucide-react';

interface AlertsPanelProps {
  alerts: string[];
}

export function AlertsPanel({ alerts }: AlertsPanelProps) {
  return (
    <div className="card min-w-0 max-w-full p-4">
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2.5">
          <div className="chip-icon bg-coral-50 text-coral-600 w-8 h-8">
            <Bell className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="card-title">AI Alerts</div>
            <div className="text-[11px] text-ink-500 leading-tight">
              Live detections
            </div>
          </div>
        </div>
        <span className="pill pill-red text-[10px]">{alerts.length}</span>
      </div>

      <ul className="space-y-1.5">
        {alerts.map((a, i) => (
          <li
            key={i}
            className="flex items-start gap-2 rounded-lg border border-ink-900/[0.06] bg-white/60 px-2.5 py-1.5 text-[11.5px] text-ink-800 leading-snug"
          >
            <AlertTriangle className="w-3.5 h-3.5 mt-0.5 text-sun-500 flex-shrink-0" />
            <span className="min-w-0 break-words">{a}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
