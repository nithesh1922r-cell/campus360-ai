import { useEffect, useMemo, useState } from 'react';
import { School } from 'lucide-react';
import RoomCard from '../components/RoomCard';
import { CardSkeleton, EmptyState } from '../components/StateViews';
import { getClassrooms, notifyFaculty } from '../services/classroomService';
import { departments } from '../data/mockData';
import type { Classroom } from '../types';
import { useApp } from '../context/AppContext';

const STATUS_FILTERS = ['All', 'scheduled', 'free', 'attention', 'maintenance'] as const;

export default function Classrooms() {
  const [rooms, setRooms] = useState<Classroom[] | null>(null);
  const [dept, setDept] = useState('All Departments');
  const [status, setStatus] = useState<typeof STATUS_FILTERS[number]>('All');
  const { pushToast } = useApp();

  useEffect(() => { getClassrooms().then(setRooms); }, []);

  const filtered = useMemo(() => {
    if (!rooms) return [];
    return rooms.filter(r => {
      if (dept !== 'All Departments' && r.department !== dept) return false;
      if (status !== 'All' && r.status !== status) return false;
      return true;
    });
  }, [rooms, dept, status]);

  async function handleNotify(room: Classroom) {
    await notifyFaculty(room.id);
    pushToast(`${room.scheduledFaculty ?? 'Faculty'} has been notified about ${room.room}.`, 'success');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-(--color-text-primary)">Classroom Monitoring</h1>
        <p className="mt-1 text-sm text-(--color-text-secondary)">Live session status across every scheduled classroom.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <select value={dept} onChange={e => setDept(e.target.value)} className="input max-w-[220px]">
          <option>All Departments</option>
          {departments.map(d => <option key={d}>{d}</option>)}
        </select>
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map(s => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className={`rounded-lg border px-3 py-1.5 text-xs capitalize transition-colors ${
                status === s ? 'border-(--color-accent-cyan) bg-(--color-accent-cyan-dim) text-(--color-accent-cyan)' : 'border-(--color-border-default) text-(--color-text-secondary) hover:bg-(--color-bg-hover)'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {!rooms ? (
        <CardSkeleton />
      ) : filtered.length === 0 ? (
        <EmptyState icon={School} title="No classrooms match this filter." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map(r => <RoomCard key={r.id} room={r} onNotify={handleNotify} />)}
        </div>
      )}
    </div>
  );
}
