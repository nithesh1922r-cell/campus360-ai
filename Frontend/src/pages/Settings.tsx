import { ShieldCheck, Radio, Eye, EyeOff, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { currentUser } from '../data/mockData';
import type { UserRole, LocationVisibility } from '../types';

const VISIBILITY_OPTIONS: { value: LocationVisibility; label: string; icon: typeof Eye }[] = [
  { value: 'exact', label: 'Exact Room', icon: Eye },
  { value: 'building', label: 'Building Only', icon: Eye },
  { value: 'availability', label: 'Availability Only', icon: EyeOff },
  { value: 'hidden', label: 'Hidden', icon: Lock },
];

export default function Settings() {
  const { role, setRole, demoMode, setDemoMode, pushToast } = useApp();

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-(--color-text-primary)">Settings</h1>
        <p className="mt-1 text-sm text-(--color-text-secondary)">Role, privacy, and platform preferences.</p>
      </div>

      <section className="rounded-2xl border border-(--color-border-subtle) bg-(--color-bg-surface) p-5">
        <p className="mb-1 font-display text-sm font-semibold text-(--color-text-primary)">Account</p>
        <p className="text-xs text-(--color-text-secondary)">{currentUser.name} · {currentUser.role}</p>

        <p className="mt-4 mb-2 text-xs font-medium uppercase tracking-wide text-(--color-text-muted)">Demo Role Switcher</p>
        <div className="flex gap-2">
          {(['admin', 'faculty', 'student'] as UserRole[]).map(r => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`flex-1 rounded-lg border px-3 py-2 text-xs capitalize transition-colors ${
                role === r ? 'border-(--color-accent-cyan) bg-(--color-accent-cyan-dim) text-(--color-accent-cyan)' : 'border-(--color-border-default) text-(--color-text-secondary) hover:bg-(--color-bg-hover)'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-(--color-border-subtle) bg-(--color-bg-surface) p-5">
        <p className="mb-3 font-display text-sm font-semibold text-(--color-text-primary)">Location Privacy</p>
        <p className="mb-3 flex items-center gap-1.5 text-xs text-(--color-text-secondary)">
          <ShieldCheck size={13} className="text-(--color-accent-cyan)" /> Controls how much location detail others can see about you. This is a demo preference selector.
        </p>
        <div className="grid grid-cols-2 gap-2">
          {VISIBILITY_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => pushToast(`Location visibility set to "${opt.label}".`, 'success')}
              className="flex items-center gap-2 rounded-lg border border-(--color-border-default) px-3 py-2.5 text-xs text-(--color-text-primary) hover:bg-(--color-bg-hover)"
            >
              <opt.icon size={13} className="text-(--color-accent-cyan)" /> {opt.label}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-(--color-border-subtle) bg-(--color-bg-surface) p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-display text-sm font-semibold text-(--color-text-primary)">Demo Mode</p>
            <p className="mt-0.5 text-xs text-(--color-text-secondary)">Simulate live campus updates for hackathon presentations.</p>
          </div>
          <button
            onClick={() => setDemoMode(!demoMode)}
            className={`flex h-7 w-12 items-center rounded-full p-1 transition-colors ${demoMode ? 'bg-(--color-accent-cyan)' : 'bg-(--color-bg-elevated)'}`}
          >
            <span className={`h-5 w-5 rounded-full bg-white transition-transform ${demoMode ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
        </div>
        {demoMode && (
          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-(--color-accent-cyan)">
            <Radio size={11} className="animate-pulse-glow" /> Demo Data is currently being simulated across the dashboard.
          </p>
        )}
      </section>
    </div>
  );
}
