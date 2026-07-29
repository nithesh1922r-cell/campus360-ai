import { useEffect, useState } from 'react';
import { Search, Radar, ShieldCheck } from 'lucide-react';
import PersonCard from '../components/PersonCard';
import { CardSkeleton, EmptyState } from '../components/StateViews';
import { searchPeople, requestMeeting } from '../services/presenceService';
import type { Person } from '../types';
import { useApp } from '../context/AppContext';

export default function Presence() {
  const [people, setPeople] = useState<Person[] | null>(null);
  const [query, setQuery] = useState('');
  const { role, pushToast } = useApp();

  useEffect(() => { searchPeople(query).then(setPeople); }, [query]);

  async function handleRequestMeeting(person: Person) {
    await requestMeeting(person.id);
    pushToast(`Meeting request sent to ${person.name}.`, 'success');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-(--color-text-primary)">Campus Presence</h1>
        <p className="mt-1 text-sm text-(--color-text-secondary)">Find faculty and staff availability — visibility is always set by the individual.</p>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-(--color-border-default) bg-(--color-bg-surface) px-3.5 py-2.5">
        <Search size={15} className="text-(--color-text-muted)" />
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search staff/student..."
          className="w-full bg-transparent text-sm text-(--color-text-primary) outline-none placeholder:text-(--color-text-muted)"
        />
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-(--color-border-subtle) bg-(--color-bg-elevated)/50 px-3.5 py-2.5 text-xs text-(--color-text-secondary)">
        <ShieldCheck size={13} className="text-(--color-accent-cyan)" />
        You're viewing this as <strong className="text-(--color-text-primary) capitalize">{role}</strong> — the location detail shown depends on both your role and each person's privacy setting.
      </div>

      {!people ? (
        <CardSkeleton />
      ) : people.length === 0 ? (
        <EmptyState icon={Radar} title="No matching staff or students found." subtitle="Try a different name, role, or department." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {people.map(p => <PersonCard key={p.id} person={p} requestingRole={role} onRequestMeeting={handleRequestMeeting} />)}
        </div>
      )}
    </div>
  );
}
