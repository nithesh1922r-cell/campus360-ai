import { useEffect, useMemo, useState } from 'react';
import { Search, DoorOpen, Loader2, Sparkles } from 'lucide-react';
import VenueCard from '../components/VenueCard';
import BookingModal from '../components/BookingModal';
import { CardSkeleton, EmptyState } from '../components/StateViews';
import { getVenues, searchVenueAgent, type VenueAgentResponse } from '../services/venueService';
import type { Venue, Facility } from '../types';
import { useNavigate } from 'react-router-dom';

const TABS = ['All Venues', 'Available', 'Booked', 'Classrooms as Venues'] as const;
const FACILITIES: Facility[] = ['AC', 'Projector', 'Smart Board', 'Audio System', 'Wi-Fi'];

export default function Venues() {
  const [venues, setVenues] = useState<Venue[] | null>(null);
  const [tab, setTab] = useState<typeof TABS[number]>('All Venues');
  const [capacity, setCapacity] = useState('');
  const [block, setBlock] = useState('All Blocks');
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [bookingVenue, setBookingVenue] = useState<Venue | null>(null);
  const [searchDate, setSearchDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [searchTime, setSearchTime] = useState('14:00');
  const [isSearching, setIsSearching] = useState(false);
  const [aiResult, setAiResult] = useState<VenueAgentResponse | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => { getVenues().then(setVenues); }, []);

  const blocks = useMemo(() => ['All Blocks', ...new Set((venues ?? []).map(v => v.block))], [venues]);

  const filtered = useMemo(() => {
    if (!venues) return [];
    return venues.filter(v => {
      if (tab === 'Available' && v.status !== 'available') return false;
      if (tab === 'Booked' && v.status === 'available') return false;
      if (tab === 'Classrooms as Venues' && !v.isClassroomAsVenue) return false;
      if (capacity && v.capacity < Number(capacity)) return false;
      if (block !== 'All Blocks' && v.block !== block) return false;
      if (facilities.length && !facilities.every(f => v.facilities.includes(f))) return false;
      return true;
    });
  }, [venues, tab, capacity, block, facilities]);

  function toggleFacility(f: Facility) {
    setFacilities(prev => (prev.includes(f) ? prev.filter(x => x !== f) : [...prev, f]));
  }

  async function handleFindVenue() {
    if (!searchDate || !searchTime) {
      setAiError('Please select a date and start time before asking the AI assistant.');
      return;
    }

    setIsSearching(true);
    setAiError(null);
    setAiResult(null);

    try {
      const startMinutes = new Date(`1970-01-01T${searchTime}:00`).getTime();
      const endMinutes = startMinutes + 60 * 60 * 1000;
      const endTime = new Date(endMinutes).toISOString().slice(11, 16);

      const response = await searchVenueAgent({
        date: searchDate,
        start_time: searchTime,
        end_time: endTime,
        participants: Number(capacity) || 0,
        ac: facilities.includes('AC'),
        projector: facilities.includes('Projector'),
        smart_board: facilities.includes('Smart Board'),
        wifi: facilities.includes('Wi-Fi'),
        audio_system: facilities.includes('Audio System'),
      });

      setAiResult(response);
      if (!response.recommended && response.alternatives.length === 0) {
        setAiError('No venue matched your requirements. Try adjusting the capacity or facility filters.');
      }
    } catch (error) {
      setAiError(error instanceof Error ? error.message : 'The AI venue agent could not be reached.');
    } finally {
      setIsSearching(false);
    }
  }

  const recommendedVenue = useMemo(() => {
    if (!aiResult?.recommended) return null;
    return {
      id: String(aiResult.recommended.id),
      name: aiResult.recommended.name,
      type: 'Classroom' as Venue['type'],
      block: aiResult.recommended.block,
      floor: '',
      capacity: aiResult.recommended.capacity,
      status: 'available' as Venue['status'],
      facilities: facilities.filter(Boolean) as Venue['facilities'],
    };
  }, [aiResult, facilities]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-(--color-text-primary)">Venue Intelligence</h1>
        <p className="mt-1 text-sm text-(--color-text-secondary)">Search, filter, and book campus spaces in real time.</p>
      </div>

      <div className="rounded-2xl border border-(--color-border-subtle) bg-(--color-bg-surface) p-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <input type="date" className="input" value={searchDate} onChange={e => setSearchDate(e.target.value)} />
          <input type="time" className="input" value={searchTime} onChange={e => setSearchTime(e.target.value)} />
          <input type="number" placeholder="Min capacity" value={capacity} onChange={e => setCapacity(e.target.value)} className="input" />
          <select value={block} onChange={e => setBlock(e.target.value)} className="input">
            {blocks.map(b => <option key={b}>{b}</option>)}
          </select>
          <button onClick={handleFindVenue} className="flex items-center justify-center gap-1.5 rounded-lg bg-(--color-accent-cyan) py-2.5 text-xs font-semibold text-(--color-bg-void) hover:opacity-90">
            <Search size={13} /> Find Available Venue
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {FACILITIES.map(f => (
            <button
              key={f}
              onClick={() => toggleFacility(f)}
              className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                facilities.includes(f)
                  ? 'border-(--color-accent-cyan) bg-(--color-accent-cyan-dim) text-(--color-accent-cyan)'
                  : 'border-(--color-border-default) text-(--color-text-secondary) hover:bg-(--color-bg-hover)'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-(--color-border-subtle) bg-(--color-bg-surface) p-4">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-(--color-accent-cyan)" />
          <h2 className="font-display text-lg font-semibold text-(--color-text-primary)">AI Recommended Venue</h2>
        </div>

        {isSearching ? (
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-(--color-border-subtle) bg-(--color-bg-elevated) px-4 py-3 text-sm text-(--color-text-secondary)">
            <Loader2 size={16} className="animate-spin text-(--color-accent-cyan)" />
            <span>The AI venue agent is checking availability and fit...</span>
          </div>
        ) : aiError ? (
          <div className="mt-4 rounded-xl border border-(--color-status-attention)/40 bg-(--color-status-attention-dim) px-4 py-3 text-sm text-(--color-text-primary)">
            {aiError}
          </div>
        ) : aiResult?.recommended ? (
          <div className="mt-4 rounded-xl border border-(--color-accent-cyan)/40 bg-(--color-accent-cyan-dim) p-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-(--color-accent-cyan)">Recommended</p>
                <h3 className="mt-1 font-display text-xl font-semibold text-(--color-text-primary)">{aiResult.recommended.name}</h3>
                <p className="mt-1 text-sm text-(--color-text-secondary)">
                  Capacity: <span className="font-medium text-(--color-text-primary)">{aiResult.recommended.capacity}</span>
                </p>
                <p className="mt-1 text-sm text-(--color-text-secondary)">
                  Block / Location: <span className="font-medium text-(--color-text-primary)">{aiResult.recommended.block || 'Not provided'}</span>
                </p>
                <p className="mt-1 text-sm text-(--color-text-secondary)">
                  Match score: <span className="font-medium text-(--color-accent-cyan)">{aiResult.recommended.score}%</span>
                </p>
              </div>
              <button onClick={() => recommendedVenue && setBookingVenue(recommendedVenue)} className="rounded-lg bg-(--color-accent-cyan) px-4 py-2 text-sm font-semibold text-(--color-bg-void) hover:opacity-90">
                Book Recommended Venue
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-(--color-border-subtle) bg-(--color-bg-surface) p-3">
              <p className="text-sm font-semibold text-(--color-text-primary)">Why this venue was recommended</p>
              <ul className="mt-2 space-y-1 text-sm text-(--color-text-secondary)">
                {aiResult.recommended.reasons.map(reason => (
                  <li key={reason} className="flex items-start gap-2"><span className="mt-1 h-1.5 w-1.5 rounded-full bg-(--color-accent-cyan)" />{reason}</li>
                ))}
              </ul>
            </div>

            {aiResult.alternatives.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-semibold text-(--color-text-primary)">Alternative venues</p>
                <div className="mt-2 space-y-2">
                  {aiResult.alternatives.map(alt => (
                    <div key={alt.id} className="flex items-center justify-between rounded-lg border border-(--color-border-subtle) bg-(--color-bg-surface) px-3 py-2 text-sm text-(--color-text-secondary)">
                      <span className="font-medium text-(--color-text-primary)">{alt.name}</span>
                      <span>{alt.score}% match</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-(--color-border-subtle) bg-(--color-bg-elevated) px-4 py-3 text-sm text-(--color-text-secondary)">
            Select your requirements and ask the AI agent to find a suitable venue.
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 border-b border-(--color-border-subtle) pb-3">
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-lg px-3.5 py-1.5 text-sm transition-colors ${
              tab === t ? 'bg-(--color-accent-cyan-dim) text-(--color-accent-cyan)' : 'text-(--color-text-secondary) hover:bg-(--color-bg-hover)'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {!venues ? (
        <CardSkeleton />
      ) : filtered.length === 0 ? (
        <EmptyState icon={DoorOpen} title="No available venues match your requirements." subtitle="Try adjusting capacity, block, or facility filters." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map(v => (
            <VenueCard key={v.id} venue={v} onView={() => navigate('/venues')} onBook={setBookingVenue} />
          ))}
        </div>
      )}

      {bookingVenue && <BookingModal venue={bookingVenue} onClose={() => setBookingVenue(null)} />}
    </div>
  );
}
