import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LabCard from '../components/LabCard';
import { CardSkeleton } from '../components/StateViews';
import { getLabs } from '../services/labService';
import type { Laboratory } from '../types';

export default function Labs() {
  const [labs, setLabs] = useState<Laboratory[] | null>(null);
  const navigate = useNavigate();

  useEffect(() => { getLabs().then(setLabs); }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-(--color-text-primary)">Laboratory Intelligence</h1>
        <p className="mt-1 text-sm text-(--color-text-secondary)">Occupancy, active sessions, and equipment status across all labs.</p>
      </div>

      {!labs ? (
        <CardSkeleton />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {labs.map(l => <LabCard key={l.id} lab={l} onOpen={lab => navigate(`/labs/${lab.id}`)} />)}
        </div>
      )}
    </div>
  );
}
