import { useState } from 'react';
import { Sparkles, Send, Users, MapPin, Snowflake, Projector, CheckCircle2, XCircle } from 'lucide-react';
import AgentActivityIndicator from '../components/AgentActivityIndicator';
import { askAssistant } from '../services/assistantService';
import type { AssistantResponse } from '../types';
import { useNavigate } from 'react-router-dom';

const QUICK_PROMPTS = [
  'Find me a venue',
  'Show free classrooms',
  'Which labs are occupied?',
  'Find a faculty member',
  'What is my next schedule?',
  "Show today's events",
];

interface Exchange { query: string; response: AssistantResponse | null; loading: boolean }

export default function AIAssistant() {
  const [input, setInput] = useState('');
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const navigate = useNavigate();

  async function submit(query: string) {
    if (!query.trim()) return;
    setInput('');
    setExchanges(prev => [...prev, { query, response: null, loading: true }]);
    const response = await askAssistant(query);
    setExchanges(prev => prev.map((e, i) => (i === prev.length - 1 ? { ...e, response, loading: false } : e)));
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div className="text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-(--color-accent-cyan-dim) text-(--color-accent-cyan)">
          <Sparkles size={22} />
        </div>
        <h1 className="font-display text-2xl font-bold text-(--color-text-primary)">Campus360 AI Assistant</h1>
        <p className="mt-1 text-sm text-(--color-text-secondary)">The intelligence layer of your campus — ask anything.</p>
      </div>

      <form
        onSubmit={e => { e.preventDefault(); submit(input); }}
        className="flex items-center gap-2 rounded-2xl border border-(--color-border-default) bg-(--color-bg-surface) p-2 pl-4 shadow-lg"
      >
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask Campus360 anything about your campus..."
          className="flex-1 bg-transparent text-sm text-(--color-text-primary) outline-none placeholder:text-(--color-text-muted)"
        />
        <button type="submit" className="flex h-9 w-9 items-center justify-center rounded-xl bg-(--color-accent-cyan) text-(--color-bg-void) hover:opacity-90">
          <Send size={15} />
        </button>
      </form>

      {exchanges.length === 0 && (
        <div className="flex flex-wrap justify-center gap-2">
          {QUICK_PROMPTS.map(p => (
            <button
              key={p}
              onClick={() => submit(p)}
              className="rounded-full border border-(--color-border-default) px-3.5 py-1.5 text-xs text-(--color-text-secondary) hover:border-(--color-accent-cyan)/40 hover:text-(--color-accent-cyan)"
            >
              {p}
            </button>
          ))}
        </div>
      )}

      <div className="space-y-6">
        {exchanges.map((ex, i) => (
          <div key={i} className="animate-fade-up space-y-3">
            <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-(--color-bg-elevated) px-4 py-2.5 text-sm text-(--color-text-primary)">
              {ex.query}
            </div>

            {ex.loading ? (
              <AgentActivityIndicator thinking steps={[
                { agent: 'Venue Agent', status: 'checking' },
                { agent: 'Schedule Agent', status: 'checking' },
              ]} />
            ) : ex.response && (
              <div className="space-y-3">
                <AgentActivityIndicator steps={ex.response.agentSteps} />

                <p className="text-sm text-(--color-text-secondary)">{ex.response.summary}</p>

                {ex.response.bestMatch && (
                  <div className="rounded-2xl border border-(--color-accent-cyan)/30 bg-(--color-accent-cyan-dim)/40 p-4">
                    <p className="mb-2 text-[10px] font-mono uppercase tracking-wider text-(--color-accent-cyan)">Best Match</p>
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-display text-lg font-semibold text-(--color-text-primary)">{ex.response.bestMatch.venue.name}</h3>
                        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-(--color-text-secondary)">
                          <span className="flex items-center gap-1"><Users size={12} /> Capacity: {ex.response.bestMatch.venue.capacity}</span>
                          <span className="flex items-center gap-1"><MapPin size={12} /> {ex.response.bestMatch.venue.block}</span>
                          {ex.response.bestMatch.venue.facilities.includes('Projector') && <span className="flex items-center gap-1"><Projector size={12} /> Projector available</span>}
                          {ex.response.bestMatch.venue.facilities.includes('AC') && <span className="flex items-center gap-1"><Snowflake size={12} /> AC available</span>}
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-display text-xl font-bold text-(--color-accent-cyan)">{ex.response.bestMatch.suitabilityScore}%</p>
                        <p className="text-[10px] text-(--color-text-muted)">suitability</p>
                      </div>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button onClick={() => navigate('/venues')} className="rounded-lg border border-(--color-border-default) px-3.5 py-1.5 text-xs font-medium text-(--color-text-primary) hover:bg-(--color-bg-hover)">View Venue</button>
                      <button onClick={() => navigate('/venues')} className="rounded-lg bg-(--color-accent-cyan) px-3.5 py-1.5 text-xs font-semibold text-(--color-bg-void) hover:opacity-90">Book Venue</button>
                    </div>
                  </div>
                )}

                {ex.response.alternatives && ex.response.alternatives.length > 0 && (
                  <div>
                    <p className="mb-1.5 text-[10px] font-mono uppercase tracking-wider text-(--color-text-muted)">Alternatives</p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {ex.response.alternatives.map(alt => (
                        <div key={alt.venue.id} className="flex items-center justify-between rounded-xl border border-(--color-border-subtle) bg-(--color-bg-surface) px-3.5 py-2.5">
                          <span className="text-sm text-(--color-text-primary)">{alt.venue.name}</span>
                          <span className="text-xs text-(--color-text-secondary)">{alt.suitabilityScore}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {ex.response.unavailable && ex.response.unavailable.length > 0 && (
                  <div>
                    <p className="mb-1.5 text-[10px] font-mono uppercase tracking-wider text-(--color-text-muted)">Unavailable</p>
                    <div className="space-y-1.5">
                      {ex.response.unavailable.map(u => (
                        <div key={u.name} className="flex items-start gap-2 rounded-xl border border-(--color-border-subtle) bg-(--color-bg-surface) px-3.5 py-2.5">
                          <XCircle size={14} className="mt-0.5 shrink-0 text-(--color-status-attention)" />
                          <div>
                            <p className="text-sm text-(--color-text-primary)">{u.name}</p>
                            <p className="text-xs text-(--color-text-muted)">{u.reason}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {!ex.response.bestMatch && !ex.response.unavailable && (
                  <div className="flex items-center gap-2 rounded-xl border border-(--color-border-subtle) bg-(--color-bg-surface) px-4 py-3 text-sm text-(--color-text-secondary)">
                    <CheckCircle2 size={14} className="text-(--color-accent-cyan)" /> See the relevant page for full live detail.
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
