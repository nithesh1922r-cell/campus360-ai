import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Sparkles, DoorOpen, School, FlaskConical, Radar,
  CalendarClock, Bell, BarChart3, Settings, ChevronsLeft, ChevronsRight, LogOut, Satellite,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { currentUser } from '../data/mockData';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/assistant', label: 'AI Assistant', icon: Sparkles },
  { to: '/venues', label: 'Venues', icon: DoorOpen },
  { to: '/classrooms', label: 'Classrooms', icon: School },
  { to: '/labs', label: 'Laboratories', icon: FlaskConical },
  { to: '/presence', label: 'Campus Presence', icon: Radar },
  { to: '/schedule', label: 'My Schedule', icon: CalendarClock },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  const { sidebarCollapsed, setSidebarCollapsed, unreadCount } = useApp();

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-(--color-border-subtle) bg-(--color-bg-base) transition-all duration-200 ${
        sidebarCollapsed ? 'w-[76px]' : 'w-64'
      }`}
    >
      <div className="flex h-16 items-center gap-2.5 border-b border-(--color-border-subtle) px-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-(--color-accent-cyan-dim) text-(--color-accent-cyan)">
          <Satellite size={18} />
        </div>
        {!sidebarCollapsed && (
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold tracking-tight text-(--color-text-primary)">CAMPUS360 AI</p>
            <p className="truncate text-[10px] font-mono uppercase tracking-wider text-(--color-text-muted)">Command Center</p>
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                isActive
                  ? 'bg-(--color-accent-cyan-dim) text-(--color-accent-cyan)'
                  : 'text-(--color-text-secondary) hover:bg-(--color-bg-hover) hover:text-(--color-text-primary)'
              }`
            }
            title={sidebarCollapsed ? item.label : undefined}
          >
            <item.icon size={17} className="shrink-0" />
            {!sidebarCollapsed && <span className="flex-1 truncate">{item.label}</span>}
            {!sidebarCollapsed && item.to === '/notifications' && unreadCount > 0 && (
              <span className="rounded-full bg-(--color-status-attention) px-1.5 py-0.5 text-[10px] font-semibold text-white">{unreadCount}</span>
            )}
          </NavLink>
        ))}
      </nav>

      <button
        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
        className="mx-3 mb-2 flex items-center justify-center gap-2 rounded-lg border border-(--color-border-subtle) py-2 text-xs text-(--color-text-muted) hover:bg-(--color-bg-hover)"
      >
        {sidebarCollapsed ? <ChevronsRight size={14} /> : <><ChevronsLeft size={14} /> Collapse</>}
      </button>

      <div className="border-t border-(--color-border-subtle) p-3">
        <div className={`flex items-center gap-2.5 rounded-lg p-2 ${sidebarCollapsed ? 'justify-center' : ''}`}>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-(--color-accent-blue)/20 font-display text-xs font-semibold text-(--color-accent-blue)">
            DS
          </div>
          {!sidebarCollapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-(--color-text-primary)">{currentUser.name}</p>
              <p className="truncate text-[11px] text-(--color-text-muted)">{currentUser.role}</p>
            </div>
          )}
          {!sidebarCollapsed && (
            <button title="Logout" className="rounded-lg p-1.5 text-(--color-text-muted) hover:bg-(--color-bg-hover) hover:text-(--color-status-attention)">
              <LogOut size={15} />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
