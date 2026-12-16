import { useEffect, useMemo, useState } from 'react';
import { ClipboardList, Plus, Trash2, Clock3, Save, Users, Clapperboard } from 'lucide-react';

type Programme = { _id: string; title: string; category: string; status: 'published' | 'draft'; scheduledAt?: string | null };
type Segment = { id: string; title: string; duration: number; presenter: string; cue: string; notes: string };
type EpisodePlan = { _id?: string; programmeId: string; episodeTitle: string; presenter: string; guests: string; recordDate: string; openingNotes: string; segments: Segment[]; checks: Record<string, boolean>; updatedAt: string };
const CHECKS = ['Programme brief reviewed', 'Script and facts checked', 'Presenter and guest roles confirmed', 'Visuals and media rights checked', 'Audio, camera and lighting rehearsed', 'Running order reviewed', 'Producer gives final readiness approval'];
const API = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || '';
const blankPlan = (programmeId: string): EpisodePlan => ({ programmeId, episodeTitle: '', presenter: '', guests: '', recordDate: '', openingNotes: '', segments: [], checks: {}, updatedAt: new Date().toISOString() });
function makeId() { return globalThis.crypto?.randomUUID?.() || String(Date.now()) + Math.random().toString(36).slice(2); }

export default function ProductionWorkspace({ programmes, staffRole }: { programmes: Programme[]; staffRole: string }) {
  const [plans, setPlans] = useState<Record<string, EpisodePlan>>({});
  const [selectedId, setSelectedId] = useState(programmes[0]?._id || '');
  const [saved, setSaved] = useState(false);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [savingPlan, setSavingPlan] = useState(false);
  const [planError, setPlanError] = useState('');
  async function loadPlans() {
    setLoadingPlans(true); setPlanError('');
    try {
      const response = await fetch(API + '/api/admin/production-plans', { credentials: 'include' });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not load shared production plans.');
      const next: Record<string, EpisodePlan> = {};
      for (const item of data.items || []) next[String(item.programmeId)] = { ...item, programmeId: String(item.programmeId) };
      setPlans(next); setSaved(false);
    } catch (error) { setPlanError(error instanceof Error ? error.message : 'Could not load shared production plans.'); }
    finally { setLoadingPlans(false); }
  }
  useEffect(() => { void loadPlans(); }, []);
  useEffect(() => { if (!selectedId && programmes[0]) setSelectedId(programmes[0]._id); }, [programmes, selectedId]);
  const selected = programmes.find(item => item._id === selectedId);
  const plan = plans[selectedId] || blankPlan(selectedId);
  const totalMinutes = useMemo(() => plan.segments.reduce((sum, segment) => sum + Math.max(0, Number(segment.duration) || 0), 0), [plan.segments]);
  const completed = CHECKS.filter(item => plan.checks[item]).length;
  function update(patch: Partial<EpisodePlan>) { setPlans(current => ({ ...current, [selectedId]: { ...(current[selectedId] || blankPlan(selectedId)), ...patch, updatedAt: new Date().toISOString() } })); setSaved(false); }
  async function save() {
    if (!selectedId) return;
    setSavingPlan(true); setPlanError('');
    try {
      const response = await fetch(API + '/api/admin/production-plans/' + encodeURIComponent(selectedId), {
        method: 'PUT', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...plan, expectedUpdatedAt: plans[selectedId]?.updatedAt || null })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not save shared production plan.');
      const item = { ...data.item, programmeId: String(data.item.programmeId) } as EpisodePlan;
      setPlans(current => ({ ...current, [selectedId]: item }));
      setSaved(true);
    } catch (error) { setSaved(false); setPlanError(error instanceof Error ? error.message : 'Could not save shared production plan.'); }
    finally { setSavingPlan(false); }
  }
  function addSegment() { update({ segments: [...plan.segments, { id: makeId(), title: '', duration: 3, presenter: plan.presenter, cue: '', notes: '' }] }); }
  function editSegment(id: string, patch: Partial<Segment>) { update({ segments: plan.segments.map(item => item.id === id ? { ...item, ...patch } : item) }); }
  function removeSegment(id: string) { update({ segments: plan.segments.filter(item => item.id !== id) }); }
  const canEdit = ['admin', 'producer', 'presenter', 'editor'].includes(staffRole);
  return <section className="admin-panel production-workspace" id="production">
    <div className="admin-panel-heading"><div><span className="muted-label">SHOW PREPARATION</span><h2><Clapperboard size={21}/> Presenter &amp; production desk</h2><p className="production-intro">Prepare an episode plan, build its running order and track rehearsal tasks before recording or going on air.</p></div><span className="admin-status draft">PLANNING ONLY</span></div>
    {!programmes.length ? <p className="admin-empty">Add a programme first. Its production plan will appear here.</p> : <>
      <div className="production-toolbar"><label>Programme<select value={selectedId} onChange={event => { setSelectedId(event.target.value); setSaved(false); }} aria-label="Choose programme">{programmes.map(item => <option key={item._id} value={item._id}>{item.title}{item.status === 'draft' ? ' · Draft' : ''}</option>)}</select></label><div className="production-progress"><span>PREPARATION CHECKS</span><b>{completed}/{CHECKS.length}</b><div><i style={{ width: (completed / CHECKS.length * 100) + '%' }}/></div></div><button className="admin-outline-button" type="button" onClick={() => void loadPlans()} disabled={loadingPlans}>↻ Refresh shared plans</button></div>
      {selected && <div className="production-meta"><span>{selected.category}</span><span>{selected.status.toUpperCase()}</span><span>{selected.scheduledAt ? 'Scheduled programme' : 'No airtime scheduled'}</span></div>}
      {loadingPlans && <p className="admin-empty">Loading shared production plans…</p>}{planError && <p className="admin-error" role="alert">{planError}</p>}
      <div className="production-form-grid">
        <label>Episode / edition title<input maxLength={140} value={plan.episodeTitle} onChange={event => update({ episodeTitle: event.target.value })} placeholder="e.g. Evening News — Monday edition"/></label>
        <label>Lead presenter<input maxLength={100} value={plan.presenter} onChange={event => update({ presenter: event.target.value })} placeholder="Presenter name or staff role"/></label>
        <label>Guest(s) / contributors<input maxLength={240} value={plan.guests} onChange={event => update({ guests: event.target.value })} placeholder="Names or roles; avoid private contact details"/></label>
        <label>Planned recording date<input type="date" value={plan.recordDate} onChange={event => update({ recordDate: event.target.value })}/></label>
        <label className="production-wide">Opening brief and editorial notes<textarea maxLength={2500} rows={3} value={plan.openingNotes} onChange={event => update({ openingNotes: event.target.value })} placeholder="Purpose of the episode, key facts to verify, tone and handover notes."/></label>
      </div>
      <div className="production-section-head"><div><span className="muted-label">SHOW FLOW</span><h3><ClipboardList size={17}/> Running order</h3><p>Arrange segments in the order they should appear. Durations are planning estimates.</p></div><button className="admin-outline-button" type="button" onClick={addSegment}><Plus size={15}/> Add segment</button></div>
      {plan.segments.length ? <div className="production-segments">{plan.segments.map((segment, index) => <article className="production-segment" key={segment.id}>
        <div className="production-segment-number">{String(index + 1).padStart(2, '0')}</div>
        <div className="production-segment-fields"><label>Segment title<input maxLength={120} value={segment.title} onChange={event => editSegment(segment.id, { title: event.target.value })} placeholder="Opening headlines, interview, report…"/></label><div className="production-segment-subgrid"><label>Minutes<input type="number" min="0" max="240" value={segment.duration} onChange={event => editSegment(segment.id, { duration: Math.max(0, Number(event.target.value)) })}/></label><label>Presenter / owner<input maxLength={100} value={segment.presenter} onChange={event => editSegment(segment.id, { presenter: event.target.value })} placeholder="Who leads this part?"/></label></div><label>Production cue<input maxLength={300} value={segment.cue} onChange={event => editSegment(segment.id, { cue: event.target.value })} placeholder="e.g. Roll intro graphic; fade to presenter"/></label><label>Notes<textarea rows={2} maxLength={700} value={segment.notes} onChange={event => editSegment(segment.id, { notes: event.target.value })} placeholder="Questions, media required, transition or fact-check notes"/></label></div>
        <button className="production-remove" type="button" onClick={() => removeSegment(segment.id)} aria-label={'Remove segment ' + (index + 1)}><Trash2 size={16}/></button>
      </article>)}</div> : <p className="admin-empty">No running-order segments yet. Add the opening, main items, breaks and closing.</p>}
      <div className="production-total"><span><Clock3 size={16}/> ESTIMATED PROGRAMME LENGTH</span><b>{Math.floor(totalMinutes / 60)}h {totalMinutes % 60}m</b></div>
      <div className="production-section-head"><div><span className="muted-label">BEFORE RECORDING / AIRTIME</span><h3><Users size={17}/> Rehearsal &amp; readiness checklist</h3></div></div>
      <div className="production-checklist">{CHECKS.map(item => <label key={item}><input type="checkbox" checked={!!plan.checks[item]} onChange={event => update({ checks: { ...plan.checks, [item]: event.target.checked } })}/><span>{item}</span></label>)}</div>
      <div className="production-save-row"><p>Shared through the CAT CPN TV database. Other authorised staff can refresh to see the latest saved version.</p><button className="admin-add-button" type="button" onClick={() => void save()} disabled={savingPlan || loadingPlans}><Save size={15}/> {savingPlan ? 'Saving…' : 'Save shared plan'}</button></div>
      {saved && <p className="production-saved" role="status">Production plan saved on this device.</p>}
    </>}
    {saved && <p className="production-saved" role="status">Shared production plan saved successfully.</p>}
    <p className="production-disclaimer">Production plans are shared with authorised staff accounts. Do not enter private contact details or confidential information. This is a preparation tool, not broadcast automation. It does not start a stream, control cameras, publish an episode or confirm technical readiness. A producer must independently verify the studio, permissions, facts and broadcast equipment.</p>
  </section>;
}
