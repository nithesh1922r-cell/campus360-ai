import { BellRing, Clock3, User } from 'lucide-react';
import type { Classroom } from '../types';
import StatusBadge from './StatusBadge';

export default function RoomCard({ room, onNotify }: { room: Classroom; onNotify: (room: Classroom) => void }) {
  return (
    <div className="rounded-2xl border border-(--color-border-subtle) bg-(--color-bg-surface) p-5">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-display text-base font-semibold text-(--color-text-primary)">{room.room}</h3>
          <p className="text-xs text-(--color-text-secondary)">{room.department} · {room.className}</p>
        </div>
        <StatusBadge status={room.status} size="sm" />
      </div>

      {room.scheduledSubject ? (
        <div className="mt-4 space-y-1.5 text-sm">
          <p className="text-(--color-text-primary)">{room.scheduledSubject}</p>
          <p className="flex items-center gap-1.5 text-xs text-(--color-text-secondary)"><User size={12} /> {room.scheduledFaculty}</p>
          <p className="flex items-center gap-1.5 text-xs text-(--color-text-secondary)"><Clock3 size={12} /> {room.startTime} – {room.endTime}</p>
        </div>
      ) : (
        <p className="mt-4 text-sm text-(--color-text-muted)">No session currently scheduled.</p>
      )}

      {room.note && (
        <p className="mt-3 rounded-lg border border-(--color-status-attention)/25 bg-(--color-status-attention-dim) px-3 py-2 text-xs text-(--color-status-attention)">
          {room.note}
        </p>
      )}

      {room.status === 'attention' && (
        <button
          onClick={() => onNotify(room)}
          className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg bg-(--color-status-attention) py-2 text-xs font-semibold text-(--color-bg-void) hover:opacity-90"
        >
          <BellRing size={13} /> Notify Faculty
        </button>
      )}
    </div>
  );
}
