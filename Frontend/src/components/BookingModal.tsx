import { useState } from 'react';
import { X, Loader2, CheckCircle2 } from 'lucide-react';
import type { Venue, Facility } from '../types';
import { checkBookingConflict, createBooking } from '../services/venueService';
import type { ScheduleCheckResponse } from '../services/venueService';
import { useApp } from '../context/AppContext';

const ALL_FACILITIES: Facility[] = ['AC', 'Projector', 'Smart Board', 'Audio System', 'Wi-Fi'];

type Step = 'form' | 'checking' | 'result' | 'success';

export default function BookingModal({ venue, onClose }: { venue: Venue; onClose: () => void }) {
  const { pushToast } = useApp();
  const [step, setStep] = useState<Step>('form');
  const [error, setError] = useState<string | null>(null);
  const [scheduleResult, setScheduleResult] = useState<ScheduleCheckResponse | null>(null);
  const [createdBooking, setCreatedBooking] = useState<{ id: string; status: string } | null>(null);
  const [form, setForm] = useState({
    eventName: '', organizer: '', department: 'Mechanical Engineering', date: '2026-07-28',
    startTime: '14:00', endTime: '16:00', participants: '', facilities: [] as Facility[], purpose: '',
  });

  const [selectedVenue, setSelectedVenue] = useState<Venue>(venue);

  function toggleFacility(f: Facility) {
    setForm(prev => ({
      ...prev,
      facilities: prev.facilities.includes(f) ? prev.facilities.filter(x => x !== f) : [...prev.facilities, f],
    }));
  }

  async function handleCheck(customStartTime?: string, customEndTime?: string, customVenueId?: string) {
    setError(null);
    setScheduleResult(null);
    setStep('checking');

    const checkStartTime = customStartTime ?? form.startTime;
    const checkEndTime = customEndTime ?? form.endTime;
    const checkVenueId = customVenueId ?? selectedVenue.id;

    try {
      const result = await checkBookingConflict({
        venue_id: Number(checkVenueId),
        date: form.date,
        start_time: checkStartTime,
        end_time: checkEndTime,
        participants: Number(form.participants) || 0,
        ac: form.facilities.includes('AC'),
        projector: form.facilities.includes('Projector'),
        smart_board: form.facilities.includes('Smart Board'),
        wifi: form.facilities.includes('Wi-Fi'),
        audio_system: form.facilities.includes('Audio System'),
      });
      setScheduleResult(result);
      setStep('result');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to check availability right now.');
      setStep('result');
    }
  }

  function applySlot(startTime: string, endTime: string) {
    setForm(prev => ({ ...prev, startTime, endTime }));
    handleCheck(startTime, endTime);
  }

  function applyVenue(alt: { id: number; name: string; capacity: number; block: string }) {
    const updated: Venue = {
      ...selectedVenue,
      id: String(alt.id),
      name: alt.name,
      capacity: alt.capacity,
      block: alt.block,
    };
    setSelectedVenue(updated);
    handleCheck(form.startTime, form.endTime, String(alt.id));
  }

  async function handleConfirm() {
    setError(null);
    setStep('checking');

    if (scheduleResult?.conflict) {
      setError(scheduleResult.message || 'This time slot conflicts with another approved booking.');
      setStep('result');
      return;
    }

    try {
      const booking = await createBooking({
        venueId: selectedVenue.id,
        venueName: selectedVenue.name,
        eventName: form.eventName || 'Untitled Event',
        organizer: form.organizer || 'Unknown Organizer',
        department: form.department,
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
        participants: Number(form.participants) || 0,
        facilities: form.facilities,
        purpose: form.purpose,
      });

      setCreatedBooking({ id: booking.id, status: booking.status });
      setStep('success');
      pushToast(`${selectedVenue.name} successfully booked.`, 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking could not be created. Please try again.');
      setStep('result');
    }
  }

  const participantsOk = !form.participants || Number(form.participants) <= selectedVenue.capacity;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        className="grid-glow-bg max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-(--color-border-default) bg-(--color-bg-base) p-6 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-wider text-(--color-accent-cyan)">Book Venue</p>
            <h2 className="font-display text-xl font-semibold text-(--color-text-primary)">{selectedVenue.name}</h2>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-(--color-text-muted) hover:bg-(--color-bg-hover)">
            <X size={18} />
          </button>
        </div>

        {step === 'form' && (
          <div className="mt-5 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Event Name">
                <input value={form.eventName} onChange={e => setForm({ ...form, eventName: e.target.value })} className="input" placeholder="e.g. Robotics Workshop" />
              </Field>
              <Field label="Organizer">
                <input value={form.organizer} onChange={e => setForm({ ...form, organizer: e.target.value })} className="input" placeholder="Name" />
              </Field>
            </div>
            <Field label="Department">
              <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} className="input">
                {['Mechanical Engineering', 'Computer Science', 'Electronics and Communication', 'Electrical Engineering', 'Civil Engineering'].map(d => <option key={d}>{d}</option>)}
              </select>
            </Field>
            <div className="grid grid-cols-3 gap-3">
              <Field label="Date"><input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="input" /></Field>
              <Field label="Start"><input type="time" value={form.startTime} onChange={e => setForm({ ...form, startTime: e.target.value })} className="input" /></Field>
              <Field label="End"><input type="time" value={form.endTime} onChange={e => setForm({ ...form, endTime: e.target.value })} className="input" /></Field>
            </div>
            <Field label={`Expected Participants (max ${selectedVenue.capacity})`}>
              <input type="number" value={form.participants} onChange={e => setForm({ ...form, participants: e.target.value })} className="input" placeholder="e.g. 100" />
              {!participantsOk && <p className="mt-1 text-[11px] text-(--color-status-attention)">Exceeds venue capacity of {selectedVenue.capacity}.</p>}
            </Field>
            <Field label="Required Facilities">
              <div className="flex flex-wrap gap-2">
                {ALL_FACILITIES.map(f => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => toggleFacility(f)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                      form.facilities.includes(f)
                        ? 'border-(--color-accent-cyan) bg-(--color-accent-cyan-dim) text-(--color-accent-cyan)'
                        : 'border-(--color-border-default) text-(--color-text-secondary) hover:bg-(--color-bg-hover)'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Purpose">
              <textarea value={form.purpose} onChange={e => setForm({ ...form, purpose: e.target.value })} className="input min-h-[70px] resize-none" placeholder="Briefly describe the purpose of this booking" />
            </Field>
            <button
              disabled={!participantsOk}
              onClick={() => handleCheck()}
              className="w-full rounded-lg bg-(--color-accent-cyan) py-2.5 text-sm font-semibold text-(--color-bg-void) transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              Check Availability
            </button>
          </div>
        )}

        {step === 'checking' && (
          <div className="mt-8 flex flex-col items-center gap-3 py-10 text-center">
            <Loader2 size={28} className="animate-spin text-(--color-accent-cyan)" />
            <p className="text-sm text-(--color-text-secondary)">Agent 2: Checking for schedule conflicts...</p>
          </div>
        )}

        {step === 'result' && (
          <div className="mt-5 space-y-4">
            <div className="space-y-2 rounded-xl border border-(--color-border-subtle) bg-(--color-bg-surface) p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-(--color-text-secondary)">Schedule conflict</span>
                <span className={`flex items-center gap-1.5 font-medium ${scheduleResult?.conflict ? 'text-(--color-status-attention)' : 'text-(--color-status-available)'}`}>
                  <CheckCircle2 size={14} /> {scheduleResult?.conflict ? 'Detected' : 'None'}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-(--color-text-secondary)">Venue availability</span>
                <span className={`font-medium ${scheduleResult?.conflict ? 'text-(--color-status-attention)' : 'text-(--color-status-available)'}`}>
                  {scheduleResult?.conflict ? 'Needs adjustment' : 'Available'}
                </span>
              </div>
            </div>

            {error ? (
              <div className="rounded-xl border border-(--color-status-attention)/40 bg-(--color-status-attention-dim) px-3 py-2 text-sm text-(--color-text-primary)">{error}</div>
            ) : scheduleResult?.conflict ? (
              <div className="space-y-3 text-sm text-(--color-text-secondary)">
                <div className="rounded-xl border border-(--color-status-attention)/30 bg-(--color-status-attention-dim)/40 p-3">
                  <p className="font-semibold text-(--color-text-primary)">{scheduleResult.message}</p>
                  {scheduleResult.recommendation && (
                    <p className="mt-1 text-xs font-medium text-(--color-accent-cyan)">
                      🤖 AI Recommendation: {scheduleResult.recommendation}
                    </p>
                  )}
                </div>

                {scheduleResult.conflicting_booking && (
                  <div className="rounded-lg border border-(--color-border-subtle) bg-(--color-bg-surface) p-3 text-xs">
                    <p className="font-medium text-(--color-text-primary)">Conflicting Event Details:</p>
                    <p className="mt-1 text-(--color-text-secondary)">
                      "{scheduleResult.conflicting_booking.event_name}" requested by <span className="font-medium text-(--color-text-primary)">{scheduleResult.conflicting_booking.requested_by}</span> ({scheduleResult.conflicting_booking.start_time} - {scheduleResult.conflicting_booking.end_time})
                    </p>
                  </div>
                )}

                {scheduleResult.alternative_time_slots.length > 0 && (
                  <div>
                    <p className="mb-1.5 font-medium text-(--color-text-primary)">Suggested Available Time Slots (Click to Adopt):</p>
                    <div className="flex flex-wrap gap-2">
                      {scheduleResult.alternative_time_slots.map(slot => (
                        <button
                          key={`${slot.start_time}-${slot.end_time}`}
                          type="button"
                          onClick={() => applySlot(slot.start_time, slot.end_time)}
                          className="rounded-lg border border-(--color-accent-cyan) bg-(--color-accent-cyan-dim)/40 px-3 py-1.5 text-xs font-medium text-(--color-accent-cyan) hover:bg-(--color-accent-cyan) hover:text-(--color-bg-void) transition-colors"
                        >
                          Use {slot.start_time} – {slot.end_time}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {scheduleResult.alternative_venues.length > 0 && (
                  <div>
                    <p className="mb-1.5 font-medium text-(--color-text-primary)">Alternative Available Venues (Click to Switch):</p>
                    <div className="space-y-1.5">
                      {scheduleResult.alternative_venues.map(vOpt => (
                        <button
                          key={vOpt.id}
                          type="button"
                          onClick={() => applyVenue(vOpt)}
                          className="flex w-full items-center justify-between rounded-lg border border-(--color-border-default) bg-(--color-bg-surface) px-3 py-2 text-left text-xs hover:border-(--color-accent-cyan) hover:bg-(--color-bg-hover) transition-colors"
                        >
                          <div>
                            <span className="font-semibold text-(--color-text-primary)">{vOpt.name}</span>
                            <span className="ml-2 text-(--color-text-secondary)">Block {vOpt.block} · Cap {vOpt.capacity}</span>
                          </div>
                          <span className="font-mono text-(--color-accent-cyan)">Switch & Check</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-center text-sm font-medium text-(--color-status-available)">Venue is available for {form.startTime} – {form.endTime}.</p>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep('form')}
                className="w-1/2 rounded-lg border border-(--color-border-default) py-2.5 text-sm font-medium text-(--color-text-primary) hover:bg-(--color-bg-hover)"
              >
                Back to Edit
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={Boolean(scheduleResult?.conflict)}
                className="w-1/2 rounded-lg bg-(--color-accent-cyan) py-2.5 text-sm font-semibold text-(--color-bg-void) hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Confirm Booking
              </button>
            </div>
          </div>
        )}


        {step === 'success' && (
          <div className="mt-8 flex flex-col items-center gap-3 py-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-(--color-status-available-dim) text-(--color-status-available)">
              <CheckCircle2 size={28} />
            </div>
            <p className="font-display text-lg font-semibold text-(--color-text-primary)">{venue.name} successfully booked.</p>
            {createdBooking && (
              <div className="w-full rounded-xl border border-(--color-border-subtle) bg-(--color-bg-surface) px-3 py-3 text-sm text-(--color-text-secondary)">
                <p><span className="font-medium text-(--color-text-primary)">Booking ID:</span> {createdBooking.id}</p>
                <p><span className="font-medium text-(--color-text-primary)">Status:</span> {createdBooking.status}</p>
              </div>
            )}
            <button onClick={onClose} className="mt-2 rounded-lg border border-(--color-border-default) px-5 py-2 text-sm text-(--color-text-primary) hover:bg-(--color-bg-hover)">
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-(--color-text-secondary)">{label}</span>
      {children}
    </label>
  );
}
