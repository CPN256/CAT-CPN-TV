import { useEffect, useState, type FormEvent } from 'react';
import { Megaphone, Pin, RefreshCw, Archive, Trash2 } from 'lucide-react';

type Role = 'admin' | 'editor' | 'producer' | 'presenter';
type Announcement = { _id: string; title: string; body: string; priority: 'normal' | 'important' | 'urgent'; audience: 'all' | Role; expiresAt?: string | null; pinned: boolean; createdAt: string };
const API = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || '';
async function request(path: string, options: RequestInit = {}) {
  const response = await fetch(API + path, { ...options, credentials: 'include', headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Could not complete the request.');
  return data;
}
export default function StaffAnnouncements({ staffRole }: { staffRole: Role }) {
  const [items, setItems] = useState<Announcement[]>([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [priority, setPriority] = useState<Announcement['priority']>('normal');
  const [audience, setAudience] = useState<Announcement['audience']>('all');
  const [expiresAt, setExpiresAt] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  async function load() { const data = await request('/api/admin/announcements'); setItems(data.items || []); }
  useEffect(() => { load().catch(e => setError(e instanceof Error ? e.message : 'Could not load notices.')); }, []);
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try { await request('/api/admin/announcements', { method: 'POST', body: JSON.stringify({ title, body, priority, audience, expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null }) }); setTitle(''); setBody(''); setExpiresAt(''); setPriority('normal'); setAudience('all'); await load(); setMessage('Announcement published to the selected staff audience.'); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not publish announcement.'); } finally { setBusy(false); }
  }
  async function update(item: Announcement, patch: { pinned?: boolean; archived?: boolean }) {
    setError(''); try { await request('/api/admin/announcements/' + item._id, { method: 'PATCH', body: JSON.stringify(patch) }); await load(); } catch (e) { setError(e instanceof Error ? e.message : 'Could not update announcement.'); }
  }
  async function remove(item: Announcement) {
    if (!window.confirm('Permanently delete this staff announcement?')) return;
    try { await request('/api/admin/announcements/' + item._id, { method: 'DELETE' }); await load(); } catch (e) { setError(e instanceof Error ? e.message : 'Could not delete announcement.'); }
  }
  return <section className="admin-panel" id="staff-announcements">
    <div className="admin-panel-heading"><div><span className="muted-label">INTERNAL COMMUNICATIONS</span><h2><Megaphone size={20}/> Staff announcements</h2><p className="newsroom-summary">Private station notices shared with the selected staff roles.</p></div><button className="admin-outline-button" onClick={() => load().catch(e => setError(e.message))}><RefreshCw size={14}/> Refresh</button></div>
    {message && <div className="admin-success">{message}</div>}{error && <div className="admin-error">{error}</div>}
    {['admin','editor','producer'].includes(staffRole) && <form className="staff-announcement-compose" onSubmit={create}>
      <label className="announcement-wide">Announcement title<input value={title} onChange={e => setTitle(e.target.value)} minLength={4} maxLength={120} required placeholder="e.g. Editorial planning meeting"/></label>
      <label className="announcement-wide">Message<textarea value={body} onChange={e => setBody(e.target.value)} minLength={5} maxLength={3000} required placeholder="Share the station update…"/></label>
      <label>Priority<select value={priority} onChange={e => setPriority(e.target.value as Announcement['priority'])}><option value="normal">Normal</option><option value="important">Important</option><option value="urgent">Urgent</option></select></label>
      <label>Audience<select value={audience} onChange={e => setAudience(e.target.value as Announcement['audience'])}><option value="all">All staff</option><option value="admin">Administrators</option><option value="editor">Editors</option><option value="producer">Producers</option><option value="presenter">Presenters</option></select></label>
      <label>Expiry (optional)<input type="datetime-local" value={expiresAt} onChange={e => setExpiresAt(e.target.value)}/></label>
      <div className="announcement-wide"><button className="admin-add-button" disabled={busy}>{busy ? 'Publishing…' : 'Publish announcement'}</button></div>
    </form>}
    <div className="staff-announcements-list">{items.map(item => <article className="staff-announcement-card" key={item._id}>
      <div className="staff-announcement-card-head"><div><h3>{item.title}</h3><div className="staff-announcement-meta"><span className={'announcement-priority ' + item.priority}>{item.priority}</span><span>To: {item.audience === 'all' ? 'All staff' : item.audience}</span><span>{new Date(item.createdAt).toLocaleString()}</span>{item.pinned && <span><Pin size={12}/> Pinned</span>}</div></div></div>
      <p>{item.body}</p>{item.expiresAt && <div className="staff-announcement-meta"><span>Expires: {new Date(item.expiresAt).toLocaleString()}</span></div>}
      {['admin','editor','producer'].includes(staffRole) && <div className="staff-announcement-actions"><button onClick={() => update(item, { pinned: !item.pinned })}><Pin size={12}/> {item.pinned ? 'Unpin' : 'Pin'}</button><button onClick={() => update(item, { archived: true })}><Archive size={12}/> Archive</button>{staffRole === 'admin' && <button onClick={() => remove(item)}><Trash2 size={12}/> Delete</button>}</div>}
    </article>)}{items.length === 0 && <p className="admin-empty">No active announcements for your staff role.</p>}</div>
    <p className="production-disclaimer">Internal notice board only. It does not send SMS, WhatsApp messages or push notifications. Do not post passwords, stream keys, private contact details or sensitive personal information.</p>
  </section>;
}
