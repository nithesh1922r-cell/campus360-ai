import { CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';

const TONE_ICON = { info: Info, success: CheckCircle2, warning: AlertTriangle };
const TONE_COLOR = {
  info: 'var(--color-accent-cyan)',
  success: 'var(--color-status-available)',
  warning: 'var(--color-status-occupied)',
};

export default function ToastHost() {
  const { toasts } = useApp();
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-80 flex-col gap-2">
      {toasts.map(t => {
        const Icon = TONE_ICON[t.tone];
        const color = TONE_COLOR[t.tone];
        return (
          <div
            key={t.id}
            className="animate-fade-up pointer-events-auto flex items-start gap-2.5 rounded-xl border border-(--color-border-default) bg-(--color-bg-elevated)/95 p-3.5 shadow-2xl backdrop-blur"
          >
            <Icon size={16} style={{ color }} className="mt-0.5 shrink-0" />
            <p className="text-sm leading-snug text-(--color-text-primary)">{t.message}</p>
          </div>
        );
      })}
    </div>
  );
}
