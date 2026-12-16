import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowLeft, ArrowUp, ClipboardList, Plus, Radio, ShieldCheck, Trash2 } from 'lucide-react';

type SegmentStatus = 'planned' | 'ready' | 'on_air' | 'complete';
type Segment = { id: string; title: string; kind: string; duration: number; presenter: string; notes: string; status: SegmentStatus };
const STORAGE_KEY = 'cat-cpn-tv-rundown-v1';
const initialSegments: Segment[] = [
  { id: 's1', title: 'Station opening and welcome', kind: 'Opening', duration: 2, presenter: 'Presenter', notes: 'Station ident, welcome viewers and introduce the programme.', status: 'planned' },
  { id: 's2', title: 'Top verified headlines', kind: 'News', duration: 5, presenter: 'News desk', notes: 'Use only checked stories and identify sources.', status: 'planned' },
  { id: 's3', title: 'Feature segment', kind: 'Feature', duration: 4, presenter: 'Presenter', notes: 'Introduce the feature and its contributors.', status: 'planned' },
  { id: 's4', title: 'Sports and culture update', kind: 'Update', duration: 3, presenter: 'Sports desk', notes: 'Confirm dates, results and names before airtime.', status: 'planned' },
  { id: 's5', title: 'Closing and next programme', kind: 'Closing', duration: 1, presenter: 'Presenter', notes: 'Thank viewers and announce what is next.', status: 'planned' },
];
const inputStyle = { width: '100%', padding: '11px 12px', border: '1px solid #d1d5db', borderRadius: 8, boxSizing: 'border-box' as const, font: 'inherit', color: '#111827', background: '#fff' };
const labelStyle = { display: 'grid', gap: 5, fontSize: 12, fontWeight: 700 as const, color: '#4b5563' };
const buttonStyle = { border: '1px solid #d1d5db', borderRadius: 8, background: '#fff', padding: '9px 11px', color: '#111827', cursor: 'pointer' };
export default function BroadcastControlRoom() {
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [segments, setSegments] = useState<Segment[]>(initialSegments);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('CAT CPN TV — Programme Rundown');
  const [presenter, setPresenter] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newKind, setNewKind] = useState('News');
  const [newDuration, setNewDuration] = useState(3);
  const [newPresenter, setNewPresenter] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const apiBase = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || '';
    fetch(apiBase + '/api/auth/me', { credentials: 'include' })
      .then(response => { if (!response.ok) throw new Error('Sign in required'); return response.json(); })
      .then(data => setAuthorized(['admin', 'editor', 'producer', 'presenter'].includes(data.user?.role)))
      .catch(() => setAuthorized(false));
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { title?: string; presenter?: string; segments?: Segment[] };
        if (parsed.title) setTitle(parsed.title);
        if (parsed.presenter) setPresenter(parsed.presenter);
        if (Array.isArray(parsed.segments)) setSegments(parsed.segments);
      }
    } catch { /* Start with the sample rundown if local storage is unavailable. */ }
  }, []);

  useEffect(() => {
    if (authorized) {
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ title, presenter, segments })); }
      catch { setNotice('Browser storage is unavailable; export your rundown to keep a copy.'); }
    }
  }, [authorized, title, presenter, segments]);

  const totalMinutes = useMemo(() => segments.reduce((sum, item) => sum + item.duration, 0), [segments]);
  const completeCount = segments.filter(item => item.status === 'complete').length;
  function updateSegment(id: string, patch: Partial<Segment>) { setSegments(current => current.map(item => item.id === id ? { ...item, ...patch } : item)); }
  function moveSegment(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= segments.length) return;
    setSegments(current => { const next = [...current]; [next[index], next[target]] = [next[target], next[index]]; return next; });
  }
  function addSegment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const item: Segment = { id: 'seg-' + Date.now(), title: newTitle.trim(), kind: newKind, duration: Math.max(1, Math.min(120, Number(newDuration) || 1)), presenter: newPresenter.trim(), notes: newNotes.trim(), status: 'planned' };
    setSegments(current => [...current, item]);
    setNewTitle(''); setNewNotes(''); setNewPresenter(''); setNewDuration(3); setShowForm(false); setNotice('Segment added to the rundown.');
  }
  function exportRundown() {
    const lines = [title, 'Lead presenter: ' + (presenter || 'Not assigned'), 'Estimated duration: ' + totalMinutes + ' minutes', '', ...segments.map((item, index) => `${index + 1}. ${item.title} — ${item.duration} min — ${item.kind} — ${item.presenter || 'Presenter TBC'} — ${item.status.toUpperCase()}\n   ${item.notes}`)];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = 'cat-cpn-tv-rundown.txt'; link.click(); URL.revokeObjectURL(url);
    setNotice('Rundown exported as a text file.');
  }
  if (authorized === null) return <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#f4f5f7' }}>Checking station access…</main>;
  if (!authorized) return <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: '#f4f5f7' }}><section style={{ padding: 28, borderRadius: 14, background: '#fff', maxWidth: 430, textAlign: 'center' }}><ShieldCheck size={34}/><h1>Staff access required</h1><p>Sign in as an administrator, editor, producer or presenter.</p><a href="/admin">Open station sign-in</a></section></main>;

  return <main style={{ minHeight: '100vh', background: '#f3f4f6', color: '#111827', padding: '24px clamp(14px,3vw,42px)', fontFamily: 'Arial,sans-serif' }}>
    <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 22 }}><div><a href="/admin" style={{ color: '#555', textDecoration: 'none', fontSize: 13 }}><ArrowLeft size={14} style={{ verticalAlign: 'middle' }}/> Station control</a><h1 style={{ margin: '10px 0 4px', fontSize: 30 }}>Broadcast Control Room</h1><p style={{ margin: 0, color: '#6b7280' }}>Plan the programme rundown and coordinate the on-air team.</p></div><button style={{ ...buttonStyle, background: '#111827', color: '#fff' }} onClick={exportRundown}><ClipboardList size={15} style={{ verticalAlign: 'middle' }}/> Export rundown</button></header>
    {notice && <p role="status" style={{ padding: 12, borderRadius: 8, background: '#e8f5e9' }}>{notice}</p>}
    <section style={{ background: '#fff', padding: 18, borderRadius: 14, marginBottom: 18, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 14 }}>
      <label style={labelStyle}>Programme / show title<input style={inputStyle} value={title} onChange={e => setTitle(e.target.value)} maxLength={100}/></label>
      <label style={labelStyle}>Lead presenter<input style={inputStyle} value={presenter} onChange={e => setPresenter(e.target.value)} maxLength={80} placeholder="Assign presenter"/></label>
      <div><span style={{ ...labelStyle, display: 'block' }}>ESTIMATED DURATION</span><strong style={{ display: 'block', fontSize: 28, marginTop: 8 }}>{totalMinutes} min</strong></div>
      <div><span style={{ ...labelStyle, display: 'block' }}>SEGMENTS COMPLETED</span><strong style={{ display: 'block', fontSize: 28, marginTop: 8 }}>{completeCount}/{segments.length}</strong></div>
    </section>
    <section style={{ background: '#fff', padding: 18, borderRadius: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}><div><span style={{ fontSize: 11, letterSpacing: 1.5, color: '#6b7280' }}>PRODUCTION RUN SHEET</span><h2 style={{ margin: '5px 0' }}>Show rundown</h2></div><button style={{ ...buttonStyle, background: '#111827', color: '#fff' }} onClick={() => setShowForm(!showForm)}><Plus size={15} style={{ verticalAlign: 'middle' }}/> Add segment</button></div>
      {showForm && <form onSubmit={addSegment} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: 12, padding: 14, background: '#f8fafc', borderRadius: 10, marginBottom: 16 }}>
        <label style={labelStyle}>Segment title<input style={inputStyle} value={newTitle} onChange={e => setNewTitle(e.target.value)} required maxLength={100}/></label>
        <label style={labelStyle}>Type<select style={inputStyle} value={newKind} onChange={e => setNewKind(e.target.value)}>{['News','Interview','Feature','Sports','Education','Entertainment','Break','Opening','Closing','Other'].map(kind => <option key={kind}>{kind}</option>)}</select></label>
        <label style={labelStyle}>Duration (minutes)<input style={inputStyle} type="number" min={1} max={120} value={newDuration} onChange={e => setNewDuration(Number(e.target.value))}/></label>
        <label style={labelStyle}>Presenter / owner<input style={inputStyle} value={newPresenter} onChange={e => setNewPresenter(e.target.value)} maxLength={80}/></label>
        <label style={{ ...labelStyle, gridColumn: '1 / -1' }}>Production notes<textarea style={inputStyle} rows={2} value={newNotes} onChange={e => setNewNotes(e.target.value)} maxLength={500}/></label>
        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8 }}><button style={{ ...buttonStyle, background: '#111827', color: '#fff' }}>Save segment</button><button type="button" style={buttonStyle} onClick={() => setShowForm(false)}>Cancel</button></div>
      </form>}
      <div style={{ display: 'grid', gap: 10 }}>
        {segments.map((item, index) => <article key={item.id} style={{ display: 'grid', gridTemplateColumns: '34px minmax(0,1fr)', gap: 10, padding: 13, border: '1px solid #e5e7eb', borderRadius: 11, background: item.status === 'on_air' ? '#fff7ed' : '#fff' }}>
          <div style={{ display: 'grid', gap: 5, alignContent: 'start' }}><button aria-label="Move segment up" disabled={index === 0} style={buttonStyle} onClick={() => moveSegment(index,-1)}><ArrowUp size={14}/></button><button aria-label="Move segment down" disabled={index === segments.length - 1} style={buttonStyle} onClick={() => moveSegment(index,1)}><ArrowDown size={14}/></button></div>
          <div style={{ minWidth: 0, display: 'grid', gap: 9 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}><div><b>{String(index + 1).padStart(2,'0')} · {item.title}</b><div style={{ color: '#6b7280', fontSize: 12, marginTop: 4 }}>{item.kind} · {item.duration} min · {item.presenter || 'Presenter not assigned'}</div></div><button style={{ ...buttonStyle, color: '#991b1b' }} onClick={() => setSegments(current => current.filter(segment => segment.id !== item.id))}><Trash2 size={14}/></button></div>
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(130px,190px) minmax(0,1fr)', gap: 9 }}><label style={labelStyle}>Segment status<select style={inputStyle} value={item.status} onChange={e => updateSegment(item.id,{ status: e.target.value as SegmentStatus })}><option value="planned">Planned</option><option value="ready">Ready</option><option value="on_air">On air</option><option value="complete">Complete</option></select></label><label style={labelStyle}>Production notes<input style={inputStyle} value={item.notes} maxLength={500} onChange={e => updateSegment(item.id,{ notes: e.target.value })}/></label></div>
          </div>
        </article>)}
        {segments.length === 0 && <p style={{ color: '#6b7280' }}>No segments yet. Add the first item to build your show rundown.</p>}
      </div>
    </section>
    <section style={{ marginTop: 16, padding: 16, borderRadius: 12, background: '#111827', color: '#fff', display: 'flex', alignItems: 'center', gap: 12 }}><Radio size={22}/><div><b>Production reminder</b><div style={{ color: '#cbd5e1', fontSize: 13, marginTop: 3 }}>This is a planning workspace, not a live broadcast switcher. Confirm all facts, clips, permissions and presenter readiness before the authorised channel operator starts the public stream.</div></div></section>
  </main>;
}
