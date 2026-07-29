import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, Radio, ChevronDown, PlayCircle, PauseCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { UserRole } from '../types';

const ROLE_LABEL: Record<UserRole, string> = { admin: 'Admin', faculty: 'Faculty', student: 'Student' };

export default function TopNavbar() {
  const { role, setRole, demoMode, setDemoMode, unreadCount, pushToast } = useApp();
  const [now, setNow] = useState(new Date());
  const [search, setSearch] = useState('');
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!search.trim()) return;
    pushToast(`Searching campus for "${search}"...`, 'info');
    navigate('/venues');
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-(--color-border-subtle) bg-(--color-bg-base)/90 px-6 backdrop-blur">
      <form onSubmit={handleSearchSubmit} className="flex max-w-md flex-1 items-center gap-2 rounded-lg border border-(--color-border-default) bg-(--color-bg-surface) px-3 py-2">
        <Search size={15} className="text-(--color-text-muted)" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search venues, classrooms, labs, staff..."
          className="w-full bg-transparent text-sm text-(--color-text-primary) outline-none placeholder:text-(--color-text-muted)"
        />
      </form>

      <div className="ml-auto flex items-center gap-3">
        <button
          onClick={() => { setDemoMode(!demoMode); pushToast(demoMode ? 'Demo Mode paused.' : 'Demo Mode enabled — simulating live campus activity.', 'info'); }}
          className={`hidden items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors md:flex ${
            demoMode ? 'border-(--color-accent-cyan)/40 bg-(--color-accent-cyan-dim) text-(--color-accent-cyan)' : 'border-(--color-border-default) text-(--color-text-secondary)'
          }`}
        >
          {demoMode ? <PauseCircle size={13} /> : <PlayCircle size={13} />}
          {demoMode ? 'Demo Mode: On' : 'Demo Mode: Off'}
        </button>

        <div className="relative">
          <button
            onClick={() => setRoleMenuOpen(!roleMenuOpen)}
            className="flex items-center gap-1.5 rounded-lg border border-(--color-border-default) px-3 py-1.5 text-xs font-medium text-(--color-text-secondary) hover:bg-(--color-bg-hover)"
          >
            Viewing as: <span className="text-(--color-text-primary)">{ROLE_LABEL[role]}</span>
            <ChevronDown size={12} />
          </button>
          {roleMenuOpen && (
            <div className="absolute right-0 z-40 mt-1 w-40 overflow-hidden rounded-lg border border-(--color-border-default) bg-(--color-bg-elevated) shadow-xl">
              {(Object.keys(ROLE_LABEL) as UserRole[]).map(r => (
                <button
                  key={r}
                  onClick={() => { setRole(r); setRoleMenuOpen(false); pushToast(`Switched to ${ROLE_LABEL[r]} view.`, 'info'); }}
                  className={`block w-full px-3 py-2 text-left text-xs hover:bg-(--color-bg-hover) ${role === r ? 'text-(--color-accent-cyan)' : 'text-(--color-text-secondary)'}`}
                >
                  {ROLE_LABEL[r]}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="hidden items-center gap-1.5 rounded-lg border border-(--color-status-available)/30 bg-(--color-status-available-dim) px-3 py-1.5 text-xs font-medium text-(--color-status-available) lg:flex">
          <Radio size={12} className="animate-pulse-glow" /> AI Online
        </div>

        <div className="hidden flex-col items-end leading-tight sm:flex">
          <span className="font-mono text-xs text-(--color-text-primary)">{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
          <span className="text-[10px] text-(--color-text-muted)">{now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
        </div>

        <button onClick={() => navigate('/notifications')} className="relative rounded-lg p-2 text-(--color-text-secondary) hover:bg-(--color-bg-hover) hover:text-(--color-text-primary)">
          <Bell size={17} />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-(--color-status-attention) text-[9px] font-bold text-white">
              {unreadCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
