import { CheckCircle2, Users, CalendarClock, Clock3, AlertTriangle, PowerOff, Lock, Activity, Wrench, DoorOpen } from 'lucide-react';
import type { EntityStatus } from '../types';

const STATUS_CONFIG: Record<EntityStatus, { label: string; color: string; bg: string; icon: typeof CheckCircle2; glow?: boolean }> = {
  available: { label: 'Available', color: 'var(--color-status-available)', bg: 'var(--color-status-available-dim)', icon: CheckCircle2 },
  free: { label: 'Free', color: 'var(--color-status-available)', bg: 'var(--color-status-available-dim)', icon: DoorOpen },
  occupied: { label: 'Occupied', color: 'var(--color-status-occupied)', bg: 'var(--color-status-occupied-dim)', icon: Users },
  booked: { label: 'Booked', color: 'var(--color-status-booked)', bg: 'var(--color-status-booked-dim)', icon: CalendarClock },
  scheduled: { label: 'Scheduled', color: 'var(--color-status-scheduled)', bg: 'var(--color-status-scheduled-dim)', icon: Clock3 },
  active: { label: 'Active', color: 'var(--color-status-scheduled)', bg: 'var(--color-status-scheduled-dim)', icon: Activity },
  attention: { label: 'Attention Required', color: 'var(--color-status-attention)', bg: 'var(--color-status-attention-dim)', icon: AlertTriangle, glow: true },
  offline: { label: 'Offline', color: 'var(--color-status-offline)', bg: 'var(--color-status-offline-dim)', icon: PowerOff },
  restricted: { label: 'Restricted', color: 'var(--color-status-restricted)', bg: 'var(--color-status-restricted-dim)', icon: Lock },
  maintenance: { label: 'Maintenance', color: 'var(--color-status-occupied)', bg: 'var(--color-status-occupied-dim)', icon: Wrench },
};

export default function StatusBadge({ status, size = 'md' }: { status: EntityStatus; size?: 'sm' | 'md' }) {
  const cfg = STATUS_CONFIG[status];
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-mono font-medium tracking-wide uppercase ${
        size === 'sm' ? 'text-[10px] px-2 py-0.5' : 'text-[11px] px-2.5 py-1'
      }`}
      style={{ color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.color}33` }}
    >
      <Icon size={size === 'sm' ? 11 : 12} className={cfg.glow ? 'animate-pulse-glow' : ''} />
      {cfg.label}
    </span>
  );
}
