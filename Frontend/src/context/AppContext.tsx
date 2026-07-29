import { createContext, useContext, useState, useEffect, useRef, type ReactNode } from 'react';
import type { UserRole, Notification } from '../types';
import { mockNotifications } from '../data/mockData';

interface Toast { id: number; message: string; tone: 'info' | 'success' | 'warning' }

interface AppContextValue {
  role: UserRole;
  setRole: (r: UserRole) => void;
  demoMode: boolean;
  setDemoMode: (v: boolean) => void;
  notifications: Notification[];
  setNotifications: React.Dispatch<React.SetStateAction<Notification[]>>;
  unreadCount: number;
  toasts: Toast[];
  pushToast: (message: string, tone?: Toast['tone']) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const DEMO_EVENTS = [
  'CAD Lab occupancy updated: 45 / 60.',
  'Seminar Hall B is now available.',
  'New notification: Conference Hall booking approved.',
  'ME303 status changed to Free.',
  'Dr. Karthik Raman updated availability to Available.',
  'IoT Lab session extended by 20 minutes.',
];

export function AppProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<UserRole>('admin');
  const [demoMode, setDemoMode] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const toastId = useRef(0);

  function pushToast(message: string, tone: Toast['tone'] = 'info') {
    const id = ++toastId.current;
    setToasts(prev => [...prev, { id, message, tone }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4200);
  }

  useEffect(() => {
    if (!demoMode) return;
    const interval = setInterval(() => {
      const message = DEMO_EVENTS[Math.floor(Math.random() * DEMO_EVENTS.length)];
      pushToast(message, 'info');
      setNotifications(prev => [
        { id: `demo_${Date.now()}`, category: 'System', message, time: 'just now', read: false, severity: 'info' },
        ...prev,
      ]);
    }, 14000);
    return () => clearInterval(interval);
  }, [demoMode]);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <AppContext.Provider
      value={{ role, setRole, demoMode, setDemoMode, notifications, setNotifications, unreadCount, toasts, pushToast, sidebarCollapsed, setSidebarCollapsed }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
