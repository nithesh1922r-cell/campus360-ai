import type { LucideIcon } from 'lucide-react';
import { Inbox, WifiOff } from 'lucide-react';

export function CardSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-52 animate-pulse rounded-2xl border border-(--color-border-subtle) bg-(--color-bg-surface)" />
      ))}
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, subtitle }: { icon?: LucideIcon; title: string; subtitle?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-(--color-border-default) bg-(--color-bg-surface)/50 py-16 text-center">
      <Icon size={26} className="mb-3 text-(--color-text-muted)" />
      <p className="text-sm font-medium text-(--color-text-primary)">{title}</p>
      {subtitle && <p className="mt-1 max-w-xs text-xs text-(--color-text-muted)">{subtitle}</p>}
    </div>
  );
}

export function ErrorState({ message = 'Unable to connect to Campus360 service.' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-(--color-status-attention)/25 bg-(--color-status-attention-dim) py-16 text-center">
      <WifiOff size={26} className="mb-3 text-(--color-status-attention)" />
      <p className="text-sm font-medium text-(--color-status-attention)">{message}</p>
    </div>
  );
}
