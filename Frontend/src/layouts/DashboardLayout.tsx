import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import TopNavbar from '../components/TopNavbar';
import ToastHost from '../components/ToastHost';
import { useApp } from '../context/AppContext';

export default function DashboardLayout() {
  const { sidebarCollapsed } = useApp();
  return (
    <div className="grid-glow-bg min-h-screen bg-(--color-bg-void)">
      <Sidebar />
      <div className={`transition-all duration-200 ${sidebarCollapsed ? 'pl-[76px]' : 'pl-64'}`}>
        <TopNavbar />
        <main className="mx-auto max-w-[1400px] px-6 py-6">
          <Outlet />
        </main>
      </div>
      <ToastHost />
    </div>
  );
}
