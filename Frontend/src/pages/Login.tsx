import { useNavigate } from 'react-router-dom';
import { Satellite, ArrowRight, ShieldCheck } from 'lucide-react';
import { useState } from 'react';

export default function Login() {
  const navigate = useNavigate();
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');

  return (
    <div className="grid-glow-bg relative flex min-h-screen items-center justify-center overflow-hidden bg-(--color-bg-void) px-4">
      <div className="pointer-events-none absolute top-1/2 left-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-(--color-accent-cyan)/[0.06] blur-3xl" />

      <div className="relative w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-(--color-accent-cyan-dim) text-(--color-accent-cyan)">
            <Satellite size={26} />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-(--color-text-primary)">CAMPUS360 AI</h1>
          <p className="mt-1 text-sm text-(--color-text-secondary)">Your Campus. One Intelligent Network.</p>
        </div>

        <div className="rounded-2xl border border-(--color-border-default) bg-(--color-bg-surface) p-6 shadow-2xl">
          <label className="mb-3 block">
            <span className="mb-1.5 block text-xs font-medium text-(--color-text-secondary)">Institution ID</span>
            <input value={id} onChange={e => setId(e.target.value)} placeholder="e.g. SEC-2026-MECH-041" className="input" />
          </label>
          <label className="mb-5 block">
            <span className="mb-1.5 block text-xs font-medium text-(--color-text-secondary)">Password</span>
            <input value={password} onChange={e => setPassword(e.target.value)} type="password" placeholder="••••••••" className="input" />
          </label>

          <button
            onClick={() => navigate('/')}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-(--color-accent-cyan) py-2.5 text-sm font-semibold text-(--color-bg-void) transition-opacity hover:opacity-90"
          >
            Sign In <ArrowRight size={15} />
          </button>

          <div className="my-4 flex items-center gap-3 text-[11px] text-(--color-text-muted)">
            <span className="h-px flex-1 bg-(--color-border-subtle)" /> OR <span className="h-px flex-1 bg-(--color-border-subtle)" />
          </div>

          <button
            onClick={() => navigate('/')}
            className="w-full rounded-lg border border-(--color-border-default) py-2.5 text-sm font-medium text-(--color-text-primary) hover:bg-(--color-bg-hover)"
          >
            Enter Demo Dashboard
          </button>
        </div>

        <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-[11px] text-(--color-text-muted)">
          <ShieldCheck size={12} /> Authentication is not active in this preview build.
        </p>
      </div>
    </div>
  );
}
