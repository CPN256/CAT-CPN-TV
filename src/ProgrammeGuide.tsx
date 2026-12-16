import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CalendarDays, Clock3, Radio, RefreshCw, Tv2 } from 'lucide-react';

type ScheduleItem = { title: string; category: string; scheduledAt: string };
type LiveInfo = { status: 'live' | 'offline'; title: string; description: string };
const API = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || '';
const ZONE = 'Africa/Kampala';
const dateKey = (value: string | Date) => new Intl.DateTimeFormat('en-CA', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(value));
const timeLabel = (value: string) => new Intl.DateTimeFormat('en-UG', { timeZone: ZONE, hour: '2-digit', minute: '2-digit', hour12: true }).format(new Date(value));
const dayLabel = (value: string) => new Intl.DateTimeFormat('en-UG', { timeZone: ZONE, weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(value + 'T12:00:00+03:00'));
export default function ProgrammeGuide() {
  const [items, setItems] = useState<ScheduleItem[]>([]);
  const [live, setLive] = useState<LiveInfo>({ status: 'offline', title: 'CAT CPN TV Live', description: 'Our next broadcast will appear here.' });
  const [selectedDay, setSelectedDay] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  async function load() {
    setLoading(true); setError('');
    try {
      const [scheduleResponse, liveResponse] = await Promise.all([fetch(API + '/api/schedule'), fetch(API + '/api/live')]);
      if (!scheduleResponse.ok) throw new Error('The programme guide is temporarily unavailable.');
      const scheduleData = await scheduleResponse.json();
      const liveData = liveResponse.ok ? await liveResponse.json() : null;
      const valid = (scheduleData.items || []).filter((item: ScheduleItem) => item.title && item.scheduledAt && Number.isFinite(new Date(item.scheduledAt).getTime())).sort((a: ScheduleItem,b: ScheduleItem) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
      setItems(valid);
      if (liveData) setLive({ status: liveData.status === 'live' ? 'live' : 'offline', title: liveData.title || 'CAT CPN TV Live', description: liveData.description || '' });
      const today = dateKey(new Date());
      setSelectedDay(current => current || valid.map((item: ScheduleItem) => dateKey(item.scheduledAt)).find((day: string) => day >= today) || today);
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not load the programme guide.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);
  const days = useMemo(() => Array.from(new Set(items.map(item => dateKey(item.scheduledAt)))), [items]);
  const categories = useMemo(() => ['All', ...Array.from(new Set(items.map(item => item.category))).sort()], [items]);
  const visible = items.filter(item => dateKey(item.scheduledAt) === selectedDay && (category === 'All' || item.category === category));
  const next = items.find(item => new Date(item.scheduledAt).getTime() >= Date.now());
  return <main className="section-page guide-page" style={{ minHeight: '100vh', background: '#f4f4f5', color: '#111827', fontFamily: 'Arial,sans-serif', padding: '22px clamp(14px,4vw,48px)' }}>
    <header style={{ maxWidth: 1050, margin: '0 auto 24px' }}><a href="/" style={{ textDecoration: 'none', color: '#555', fontSize: 13 }}><ArrowLeft size={14} style={{ verticalAlign: 'middle' }}/> Back to CAT CPN TV</a><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginTop: 16 }}><div><div style={{ fontSize: 11, letterSpacing: 2, color: '#6b7280', fontWeight: 700 }}>CAT CPN TV · ELECTRONIC PROGRAMME GUIDE</div><h1 style={{ fontSize: 'clamp(28px,5vw,44px)', margin: '8px 0' }}>TV Guide</h1><p style={{ color: '#6b7280', margin: 0 }}>Plan what to watch. All broadcast times are East Africa Time (Uganda · UTC+3).</p></div><button onClick={() => void load()} style={{ padding: 11, background: '#fff', border: '1px solid #d1d5db', borderRadius: 8, cursor: 'pointer' }}><RefreshCw size={15} style={{ verticalAlign: 'middle' }}/> Refresh</button></div></header>
    <div style={{ maxWidth: 1050, margin: '0 auto' }}>
      <section style={{ background: '#111827', color: '#fff', padding: 20, borderRadius: 14, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))', gap: 18, marginBottom: 20 }}>
        <div><div style={{ fontSize: 11, letterSpacing: 1.5, color: '#d1d5db' }}><Radio size={13} style={{ verticalAlign: 'middle' }}/> {live.status === 'live' ? 'ON AIR NOW' : 'CHANNEL STATUS'}</div><h2 style={{ margin: '8px 0' }}>{live.status === 'live' ? live.title : 'Currently off air'}</h2><p style={{ margin: 0, color: '#d1d5db', fontSize: 14 }}>{live.description}</p></div>
        <div style={{ borderLeft: '1px solid #4b5563', paddingLeft: 18 }}><div style={{ fontSize: 11, letterSpacing: 1.5, color: '#d1d5db' }}>COMING UP NEXT</div>{next ? <><h3 style={{ margin: '8px 0' }}>{next.title}</h3><p style={{ margin: 0, color: '#d1d5db', fontSize: 14 }}>{dayLabel(dateKey(next.scheduledAt))} · {timeLabel(next.scheduledAt)} EAT</p></> : <p style={{ color: '#d1d5db' }}>No upcoming broadcast has been published yet.</p>}</div>
      </section>
      <section style={{ background: '#fff', padding: 18, borderRadius: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}><h2 style={{ margin: 0, fontSize: 20 }}><CalendarDays size={19} style={{ verticalAlign: 'middle' }}/> Broadcast schedule</h2><span style={{ fontSize: 12, color: '#6b7280' }}>Published programmes only</span></div>
        {days.length > 0 && <div style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '16px 0' }}>{days.map(day => <button key={day} onClick={() => setSelectedDay(day)} style={{ whiteSpace: 'nowrap', border: selectedDay === day ? '1px solid #111827' : '1px solid #e5e7eb', background: selectedDay === day ? '#111827' : '#fff', color: selectedDay === day ? '#fff' : '#111827', borderRadius: 9, padding: '10px 13px', cursor: 'pointer' }}>{dayLabel(day)}</button>)}</div>}
        <label style={{ display: 'grid', gap: 6, maxWidth: 260, fontSize: 12, fontWeight: 700, color: '#6b7280' }}>FILTER BY CATEGORY<select value={category} onChange={e => setCategory(e.target.value)} style={{ padding: 10, border: '1px solid #d1d5db', borderRadius: 8, background: '#fff', color: '#111827' }}>{categories.map(item => <option key={item}>{item}</option>)}</select></label>
        {loading ? <p style={{ padding: 22, color: '#6b7280' }}>Loading the programme guide…</p> : error ? <p role="alert" style={{ padding: 14, background: '#fee2e2', borderRadius: 8 }}>{error}</p> : visible.length ? <div style={{ display: 'grid', gap: 0, marginTop: 16 }}>{visible.map((item,index) => <article key={item.title + item.scheduledAt} style={{ display: 'grid', gridTemplateColumns: '105px 1fr', gap: 14, padding: '16px 8px', borderTop: '1px solid #e5e7eb' }}><div style={{ fontWeight: 700, fontSize: 15 }}><Clock3 size={14} style={{ verticalAlign: 'middle' }}/> {timeLabel(item.scheduledAt)}</div><div><h3 style={{ margin: 0, fontSize: 17 }}>{item.title}</h3><p style={{ margin: '5px 0 0', color: '#6b7280', fontSize: 13 }}>{item.category} · {index === 0 && new Date(item.scheduledAt).getTime() >= Date.now() ? 'Next scheduled programme' : 'Scheduled broadcast'}</p></div></article>)}</div> : <p style={{ padding: 22, color: '#6b7280' }}>{selectedDay ? 'No programmes are scheduled for this day and category.' : 'No upcoming programmes have been published yet.'}</p>}
      </section>
      <footer style={{ textAlign: 'center', color: '#6b7280', fontSize: 12, padding: 22 }}>CAT CPN TV · Your World. Your Stories.</footer>
    </div>
  </main>;
}
