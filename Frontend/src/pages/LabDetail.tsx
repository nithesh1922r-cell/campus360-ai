import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Users, Clock3, Wrench, ShieldOff, Thermometer, Droplets, Wind, Volume2, Lightbulb, Video } from 'lucide-react';
import { getLabById } from '../services/labService';
import { mockSensorData } from '../data/mockData';
import StatusBadge from '../components/StatusBadge';
import type { Laboratory } from '../types';

export default function LabDetail() {
  const { id } = useParams();
  const [lab, setLab] = useState<Laboratory | null | undefined>(undefined);

  useEffect(() => { if (id) getLabById(id).then(setLab); }, [id]);

  if (lab === undefined) return <p className="text-sm text-(--color-text-secondary)">Loading laboratory detail...</p>;
  if (!lab) return <p className="text-sm text-(--color-text-secondary)">Laboratory not found.</p>;

  const sensor = mockSensorData[lab.name];

  return (
    <div className="max-w-4xl space-y-6">
      <Link to="/labs" className="inline-flex items-center gap-1.5 text-xs text-(--color-text-secondary) hover:text-(--color-text-primary)">
        <ArrowLeft size={13} /> Back to Laboratories
      </Link>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-(--color-text-primary)">{lab.name}</h1>
          <p className="mt-1 text-sm text-(--color-text-secondary)">{lab.department} · {lab.block}</p>
        </div>
        <StatusBadge status={lab.status} />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-(--color-border-subtle) bg-(--color-bg-surface) p-5">
          <p className="mb-3 text-xs font-medium uppercase tracking-wide text-(--color-text-muted)">Current Session</p>
          {lab.currentClass ? (
            <div className="space-y-1.5 text-sm text-(--color-text-primary)">
              <p>{lab.currentClass}</p>
              <p className="text-(--color-text-secondary)">{lab.session}</p>
              <p className="text-(--color-text-secondary)">{lab.faculty}</p>
            </div>
          ) : <p className="text-sm text-(--color-text-muted)">No active session.</p>}
          <div className="mt-4 flex items-center gap-4 text-xs text-(--color-text-secondary)">
            <span className="flex items-center gap-1.5"><Users size={13} /> {lab.occupancy} / {lab.capacity}</span>
            {lab.nextSession && <span className="flex items-center gap-1.5"><Clock3 size={13} /> Next: {lab.nextSession}</span>}
          </div>
        </div>

        <div className="rounded-2xl border border-(--color-border-subtle) bg-(--color-bg-surface) p-5">
          <p className="mb-3 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-(--color-text-muted)">
            <Video size={13} /> Live Room View
          </p>
          {sensor && sensor.liveFeedAvailable ? (
            <div className="flex h-32 items-center justify-center rounded-lg bg-(--color-bg-elevated) text-xs text-(--color-text-muted)">
              Authorized Live Room Feed
            </div>
          ) : (
            <div className="flex h-20 items-center justify-center rounded-lg border border-dashed border-(--color-border-default) text-xs text-(--color-text-muted)">
              Live feed unavailable — demo mode
            </div>
          )}
          {sensor ? (
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-(--color-text-secondary)">
              <span className="flex items-center gap-1.5"><Thermometer size={12} /> {sensor.temperature}°C</span>
              <span className="flex items-center gap-1.5"><Droplets size={12} /> {sensor.humidity}% humidity</span>
              <span className="flex items-center gap-1.5"><Wind size={12} /> Air: {sensor.airQuality}</span>
              <span className="flex items-center gap-1.5"><Volume2 size={12} /> Noise: {sensor.noise}</span>
              <span className="flex items-center gap-1.5"><Lightbulb size={12} /> Lighting: {sensor.lighting}</span>
            </div>
          ) : (
            <p className="mt-3 text-xs text-(--color-text-muted)">Sensor data not available for this space yet.</p>
          )}
          <p className="mt-3 text-[10px] text-(--color-text-muted)">Ambience monitoring only — no facial recognition is used. Identity/location data comes from the Presence module.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-(--color-border-subtle) bg-(--color-bg-surface) p-5">
          <p className="mb-3 text-xs font-medium uppercase tracking-wide text-(--color-text-muted)">Equipment</p>
          <ul className="space-y-1.5 text-sm text-(--color-text-secondary)">
            {lab.equipment.map(eq => <li key={eq} className="flex items-center gap-2"><Wrench size={12} /> {eq}</li>)}
          </ul>
        </div>
        <div className="rounded-2xl border border-(--color-border-subtle) bg-(--color-bg-surface) p-5">
          <p className="mb-3 text-xs font-medium uppercase tracking-wide text-(--color-text-muted)">Reported Issues</p>
          {lab.reportedIssues.length ? (
            <ul className="space-y-1.5 text-sm text-(--color-status-occupied)">
              {lab.reportedIssues.map(i => <li key={i} className="flex items-center gap-2"><ShieldOff size={12} /> {i}</li>)}
            </ul>
          ) : <p className="text-sm text-(--color-text-muted)">No issues reported.</p>}
        </div>
      </div>
    </div>
  );
}
