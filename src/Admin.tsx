import { useEffect, useState, type FormEvent } from 'react';
import { Activity, CalendarDays, Clapperboard, LayoutDashboard, LogOut, Menu, Plus, Radio, Settings, Video, X, LockKeyhole } from 'lucide-react';

type Staff = { email: string; role: 'admin' | 'editor' | 'producer' | 'presenter' };
type StaffAccount = { _id: string; email: string; role: 'admin' | 'editor' | 'producer' | 'presenter'; active: boolean };
type Programme = { _id: string; title: string; category: string; status: 'published' | 'draft'; scheduledAt?: string | null; description?: string };
type NewsItem = { _id: string; title: string; category: string; summary: string; content: string; imageUrl?: string; status: 'published' | 'draft' };
type LiveSettings = { title: string; description: string; status: 'offline' | 'live'; playbackUrl: string };
const API = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || '';
async function api(path: string, options: RequestInit = {}) {
  const response = await fetch(API + path, { ...options, credentials: 'include', headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'The request could not be completed.');
  return data;
}

export default function Admin() {
  const [staff, setStaff] = useState<Staff | null>(null);
  const [items, setItems] = useState<Programme[]>([]);
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [staffItems, setStaffItems] = useState<StaffAccount[]>([]);
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [staffRole, setStaffRole] = useState<'editor' | 'producer' | 'presenter'>('editor');
  const [editingProgramme, setEditingProgramme] = useState<Programme | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('News');
  const [editDescription, setEditDescription] = useState('');
  const [editVideoUrl, setEditVideoUrl] = useState('');
  const [editThumbnailUrl, setEditThumbnailUrl] = useState('');
  const [editScheduledAt, setEditScheduledAt] = useState('');
  const [editStatus, setEditStatus] = useState<'draft' | 'published'>('draft');
  const [editingNews, setEditingNews] = useState<NewsItem | null>(null);
  const [editNewsTitle, setEditNewsTitle] = useState('');
  const [editNewsCategory, setEditNewsCategory] = useState('News');
  const [editNewsSummary, setEditNewsSummary] = useState('');
  const [editNewsContent, setEditNewsContent] = useState('');
  const [editNewsImageUrl, setEditNewsImageUrl] = useState('');
  const [editNewsStatus, setEditNewsStatus] = useState<'draft' | 'published'>('draft');
  const [liveSettings, setLiveSettings] = useState<LiveSettings>({ title: 'CAT CPN TV Live', description: '', status: 'offline', playbackUrl: '' });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('News');
  const [description, setDescription] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [newsTitle, setNewsTitle] = useState('');
  const [newsCategory, setNewsCategory] = useState('News');
  const [newsSummary, setNewsSummary] = useState('');
  const [newsContent, setNewsContent] = useState('');
  const [newsImageUrl, setNewsImageUrl] = useState('');
  const [newsStatus, setNewsStatus] = useState<'draft' | 'published'>('draft');
  const [showNewsForm, setShowNewsForm] = useState(false);
  const [status, setStatus] = useState<'draft' | 'published'>('draft');
  const [showForm, setShowForm] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  async function loadProgrammes() {
    const data = await api('/api/admin/programmes');
    setItems(data.items || []);
  }
  async function loadNews() {
    const data = await api('/api/admin/news');
    setNewsItems(data.items || []);
  }
  async function loadStaff() { const data = await api('/api/admin/staff'); setStaffItems(data.items || []); }
  async function loadLiveSettings() { const data = await api('/api/admin/live'); if (data.item) setLiveSettings({ title: data.item.title || 'CAT CPN TV Live', description: data.item.description || '', status: data.item.status === 'live' ? 'live' : 'offline', playbackUrl: data.item.playbackUrl || '' }); }
  async function loadDashboard() { await Promise.all([loadProgrammes(), loadNews()]); }
  useEffect(() => {
    api('/api/auth/me').then(async data => { setStaff(data.user); await loadDashboard(); if (data.user.role === 'admin') await loadStaff(); if (['admin','producer'].includes(data.user.role)) await loadLiveSettings(); }).catch(() => setStaff(null));
  }, []);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const data = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      setStaff(data.user); setPassword(''); await loadDashboard(); if (data.user.role === 'admin') await loadStaff(); if (['admin','producer'].includes(data.user.role)) await loadLiveSettings();
    } catch (e) { setError(e instanceof Error ? e.message : 'Sign in failed.'); }
    finally { setBusy(false); }
  }
  async function logout() {
    await api('/api/auth/logout', { method: 'POST' }).catch(() => null);
    setStaff(null); setItems([]); setNewsItems([]); setNotice('You have signed out.');
  }
  async function saveLiveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const data = await api('/api/admin/live', { method: 'PUT', body: JSON.stringify(liveSettings) });
      setLiveSettings({ title: data.item.title, description: data.item.description || '', status: data.item.status, playbackUrl: data.item.playbackUrl || '' });
      setNotice(data.item.status === 'live' ? 'Broadcast settings saved. The channel is marked LIVE.' : 'Channel taken offline. Public playback has been disabled.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save broadcast settings.'); }
    finally { setBusy(false); }
  }
  async function addProgramme(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      await api('/api/admin/programmes', { method: 'POST', body: JSON.stringify({ title, category, description, videoUrl, thumbnailUrl, scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : null, status }) });
      setTitle(''); setDescription(''); setVideoUrl(''); setThumbnailUrl(''); setScheduledAt(''); setStatus('draft'); setShowForm(false);
      await loadProgrammes(); setNotice('Programme saved to the CAT CPN TV database.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save programme.'); }
    finally { setBusy(false); }
  }
  async function addNews(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      await api('/api/admin/news', { method: 'POST', body: JSON.stringify({ title: newsTitle, category: newsCategory, summary: newsSummary, content: newsContent, imageUrl: newsImageUrl, status: newsStatus }) });
      setNewsTitle(''); setNewsCategory('News'); setNewsSummary(''); setNewsContent(''); setNewsImageUrl(''); setNewsStatus('draft'); setShowNewsForm(false);
      await loadNews(); setNotice('News article saved to the CAT CPN TV newsroom.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save news article.'); }
    finally { setBusy(false); }
  }
  function openNewsEditor(item: NewsItem) { setEditingNews(item); setEditNewsTitle(item.title); setEditNewsCategory(item.category); setEditNewsSummary(item.summary || ''); setEditNewsContent(item.content || ''); setEditNewsImageUrl(item.imageUrl || ''); setEditNewsStatus(item.status); }
  async function saveNewsEdit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); if (!editingNews) return; setBusy(true); setError(''); try { await api('/api/admin/news/' + editingNews._id, { method: 'PATCH', body: JSON.stringify({ title: editNewsTitle, category: editNewsCategory, summary: editNewsSummary, content: editNewsContent, imageUrl: editNewsImageUrl, status: editNewsStatus }) }); setEditingNews(null); await loadNews(); setNotice('News article updated.'); } catch (e) { setError(e instanceof Error ? e.message : 'Could not update article.'); } finally { setBusy(false); } }
  async function changeNewsStatus(item: NewsItem) {
    try {
      await api('/api/admin/news/' + item._id, { method: 'PATCH', body: JSON.stringify({ status: item.status === 'published' ? 'draft' : 'published' }) });
      await loadNews(); setNotice('News article status updated.');
    } catch (e) { setError(e instanceof Error ? e.message : 'News update failed.'); }
  }
  async function removeNews(item: NewsItem) {
    if (!window.confirm('Permanently delete the article "' + item.title + '"?')) return;
    try { await api('/api/admin/news/' + item._id, { method: 'DELETE' }); await loadNews(); setNotice('News article deleted.'); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not delete news article.'); }
  }

  function openProgrammeEditor(item: Programme) { setEditingProgramme(item); setEditTitle(item.title); setEditCategory(item.category); setEditDescription(item.description || ''); setEditVideoUrl((item as Programme & { videoUrl?: string }).videoUrl || ''); setEditThumbnailUrl((item as Programme & { thumbnailUrl?: string }).thumbnailUrl || ''); setEditScheduledAt(item.scheduledAt ? new Date(item.scheduledAt).toISOString().slice(0,16) : ''); setEditStatus(item.status); }
  async function saveProgrammeEdit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); if (!editingProgramme) return; setBusy(true); setError(''); try { await api('/api/admin/programmes/' + editingProgramme._id, { method: 'PATCH', body: JSON.stringify({ title: editTitle, category: editCategory, description: editDescription, videoUrl: editVideoUrl, thumbnailUrl: editThumbnailUrl, scheduledAt: editScheduledAt ? new Date(editScheduledAt).toISOString() : null, status: editStatus }) }); setEditingProgramme(null); await loadProgrammes(); setNotice('Programme details and schedule updated.'); } catch (e) { setError(e instanceof Error ? e.message : 'Could not update programme.'); } finally { setBusy(false); } }
  async function createStaff(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setBusy(true); setError(''); try { await api('/api/admin/staff', { method: 'POST', body: JSON.stringify({ email: staffEmail, password: staffPassword, role: staffRole }) }); setStaffEmail(''); setStaffPassword(''); await loadStaff(); setNotice('Staff account created. Share its temporary password securely with the staff member.'); } catch (e) { setError(e instanceof Error ? e.message : 'Could not create staff account.'); } finally { setBusy(false); } }
  async function updateStaff(item: StaffAccount, update: { role?: StaffAccount['role']; active?: boolean }) { setError(''); try { await api('/api/admin/staff/' + item._id, { method: 'PATCH', body: JSON.stringify(update) }); await loadStaff(); setNotice('Staff account updated.'); } catch (e) { setError(e instanceof Error ? e.message : 'Could not update staff account.'); } }

  async function changeStatus(item: Programme) {
    try {
      await api('/api/admin/programmes/' + item._id, { method: 'PATCH', body: JSON.stringify({ title: item.title, category: item.category, description: item.description || '', status: item.status === 'published' ? 'draft' : 'published' }) });
      await loadProgrammes(); setNotice('Programme status updated.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Update failed.'); }
  }
  async function removeProgramme(item: Programme) {
    if (!window.confirm('Permanently delete "' + item.title + '"?')) return;
    try { await api('/api/admin/programmes/' + item._id, { method: 'DELETE' }); await loadProgrammes(); setNotice('Programme deleted.'); }
    catch (e) { setError(e instanceof Error ? e.message : 'Delete failed.'); }
  }

  if (!staff) return <div className="admin-login-shell"><form className="admin-login-card" onSubmit={login}><a className="brand" href="/"><span className="brand-mark">C</span><span>CAT CPN <b>TV</b><small>SECURE STATION ACCESS</small></span></a><div className="admin-login-icon"><LockKeyhole size={24}/></div><span className="muted-label">STAFF PORTAL</span><h1>Sign in to your station.</h1><p>Access is restricted to authorised CAT CPN TV staff.</p>{error && <div className="admin-error">{error}</div>}<label>Email address<input type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required/></label><label>Password<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required/></label><button className="admin-add-button" disabled={busy}>{busy ? 'Signing in…' : 'Sign in securely'}</button><a className="admin-back-link" href="/">← Back to CAT CPN TV website</a></form></div>;

  return <div className="admin-shell">
    <aside className={mobileMenu ? 'admin-sidebar mobile-visible' : 'admin-sidebar'}>
      <a className="brand admin-brand" href="/"><span className="brand-mark">C</span><span>CAT CPN <b>TV</b><small>STATION CONTROL</small></span></a>
      <div className="admin-nav-label">WORKSPACE</div><a className="admin-nav active" href="#overview"><LayoutDashboard size={17}/> Overview</a><a className="admin-nav" href="#programmes"><Clapperboard size={17}/> Programmes</a><a className="admin-nav" href="#broadcast"><Radio size={17}/> Live broadcast</a><a className="admin-nav" href="#schedule"><CalendarDays size={17}/> Schedule</a><div className="admin-nav-label admin-tools-label">STATION</div><a className="admin-nav" href="/"><Settings size={17}/> Public website</a>
      <div className="admin-sidebar-foot"><span className="admin-avatar">{staff.role.slice(0,2).toUpperCase()}</span><span><b>{staff.email}</b><small>{staff.role} account</small></span></div>
    </aside>
    {mobileMenu && <button className="admin-scrim" aria-label="Close menu" onClick={() => setMobileMenu(false)} />}
    <main className="admin-main" id="overview">
      <header className="admin-topbar"><button className="admin-mobile-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle navigation">{mobileMenu ? <X/> : <Menu/>}</button><div><span className="admin-breadcrumb">CAT CPN TV /</span> Dashboard</div><button className="admin-signout" onClick={logout}><LogOut size={14}/> Sign out</button></header>
      <div className="admin-content">
        <div className="admin-welcome"><div><div className="eyebrow"><span className="eyebrow-line"/> STATION CONTROL CENTRE</div><h1>Welcome, <em>{staff.role}.</em></h1><p>Manage your station's programme library and publishing status.</p></div>{['admin','editor'].includes(staff.role) && <button className="admin-add-button" onClick={() => setShowForm(true)}><Plus size={16}/> Add programme</button>}</div>
        {notice && <div className="admin-success">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={15}/></button></div>}
        {error && <div className="admin-error">{error}<button onClick={() => setError('')} aria-label="Dismiss"><X size={15}/></button></div>}
        <div className="admin-notice"><Activity size={17}/><span><b>Secure session active.</b> Changes are sent to the CAT CPN TV API. Keep your staff password private and sign out on shared devices.</span></div>
        <section className="admin-metrics"><article><span>PROGRAMMES</span><strong>{items.length.toString().padStart(2,'0')}</strong><small><Clapperboard size={14}/> Database records</small></article><article><span>PUBLISHED</span><strong>{items.filter(i => i.status === 'published').length.toString().padStart(2,'0')}</strong><small>Visible on public API</small></article><article><span>LIVE CHANNEL</span><strong className="offline-value">OFFLINE</strong><small><i className="offline-dot"/> No stream connected</small></article></section>
        <section className="admin-panel" id="programmes"><div className="admin-panel-heading"><div><span className="muted-label">CONTENT LIBRARY</span><h2>Programmes</h2></div>{['admin','editor'].includes(staff.role) && <button className="admin-outline-button" onClick={() => setShowForm(true)}><Plus size={15}/> New programme</button>}</div>
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>PROGRAMME</th><th>CATEGORY</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{items.map(item => <tr key={item._id}><td><span className="admin-programme-icon"><Video size={16}/></span><b>{item.title}</b></td><td>{item.category}</td><td><span className={item.status === 'published' ? 'admin-status published' : 'admin-status draft'}>{item.status}</span></td><td><div className="admin-row-actions">{['admin','editor'].includes(staff.role) && <button onClick={() => changeStatus(item)}>{item.status === 'published' ? 'Unpublish' : 'Publish'}</button>}{staff.role === 'admin' && <button className="delete-action" onClick={() => removeProgramme(item)}>Delete</button>}</div></td></tr>)}</tbody></table></div>{items.length === 0 && <p className="admin-empty">No programmes yet. Add your first programme.</p>}
        </section>
        <section className="admin-panel" id="newsroom"><div className="admin-panel-heading"><div><span className="muted-label">EDITORIAL DESK</span><h2>Newsroom</h2></div>{['admin','editor','producer'].includes(staff.role) && <button className="admin-outline-button" onClick={() => setShowNewsForm(true)}><Plus size={15}/> New article</button>}</div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>HEADLINE</th><th>CATEGORY</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{newsItems.map(item => <tr key={item._id}><td><b>{item.title}</b></td><td>{item.category}</td><td><span className={item.status === 'published' ? 'admin-status published' : 'admin-status draft'}>{item.status}</span></td><td><div className="admin-row-actions">{['admin','editor','producer'].includes(staff.role) && <button onClick={() => changeNewsStatus(item)}>{item.status === 'published' ? 'Unpublish' : 'Publish'}</button>}{staff.role === 'admin' && <button className="delete-action" onClick={() => removeNews(item)}>Delete</button>}</div></td></tr>)}</tbody></table></div>{newsItems.length === 0 && <p className="admin-empty">No news articles yet. Create the first newsroom story.</p>}</section>
        <div className="admin-lower-grid"><section className="admin-panel" id="broadcast"><span className="muted-label">BROADCAST MONITOR</span><h2>Live channel control</h2>
          {['admin','producer'].includes(staff.role) ? <form className="broadcast-control-form" onSubmit={saveLiveSettings}>
            <div className="broadcast-preview"><Radio size={28}/><b>{liveSettings.status === 'live' ? 'Broadcast marked LIVE' : 'Channel offline'}</b><span>{liveSettings.status === 'live' ? 'The public player will use the configured HLS playback URL.' : 'The public player remains on standby until a stream is published.'}</span></div>
            <label>Broadcast title<input value={liveSettings.title} onChange={e => setLiveSettings({ ...liveSettings, title: e.target.value })} maxLength={120} required/></label>
            <label>On-air description<textarea value={liveSettings.description} onChange={e => setLiveSettings({ ...liveSettings, description: e.target.value })} maxLength={1000}/></label>
            <label>Public HLS playback URL<input type="url" inputMode="url" placeholder="https://stream-provider.example/live/channel.m3u8" value={liveSettings.playbackUrl} onChange={e => setLiveSettings({ ...liveSettings, playbackUrl: e.target.value })}/></label>
            <p>Use the public HTTPS playback URL from your streaming provider. Never enter an ingest URL, password, API token or private stream key here.</p>
            <label>Channel status<select value={liveSettings.status} onChange={e => setLiveSettings({ ...liveSettings, status: e.target.value as 'offline' | 'live' })}><option value="offline">Offline / standby</option><option value="live">Publish as live</option></select></label>
            <button className="admin-add-button" disabled={busy}>{busy ? 'Saving…' : 'Save broadcast settings'}</button>
          </form> : <div className="broadcast-preview"><Radio size={28}/><b>Broadcast controls restricted</b><span>Only station administrators and producers can change live channel settings.</span></div>}
        </section><section className="admin-panel" id="schedule"><span className="muted-label">UP NEXT</span><h2>Broadcast schedule</h2><div className="schedule-empty"><CalendarDays size={24}/><b>{items.filter(i => i.status === 'published' && i.scheduledAt).length} scheduled programmes</b><span>Published programmes with confirmed times will be listed on the public schedule.</span></div></section></div>
        <footer className="admin-footer">CAT CPN TV · SECURE STATION CONTROL <span>Signed in as {staff.role}</span></footer>
      </div>
    </main>
    {showNewsForm && <div className="admin-modal-backdrop"><form className="admin-modal news-modal" onSubmit={addNews}><div className="admin-modal-head"><div><span className="muted-label">EDITORIAL DESK</span><h2>New news article</h2></div><button type="button" onClick={() => setShowNewsForm(false)} aria-label="Close"><X/></button></div><label>Headline<input autoFocus value={newsTitle} onChange={e => setNewsTitle(e.target.value)} maxLength={150} minLength={4} required/></label><label>Category<select value={newsCategory} onChange={e => setNewsCategory(e.target.value)}>{['News','Business','Technology','Sports','Culture','Entertainment','Community','Other'].map(x => <option key={x}>{x}</option>)}</select></label><label>Short summary<textarea value={newsSummary} onChange={e => setNewsSummary(e.target.value)} maxLength={280} required/></label><label>Full article<textarea className="news-body-input" value={newsContent} onChange={e => setNewsContent(e.target.value)} minLength={20} maxLength={12000} required/></label><label>Image URL (optional)<input type="url" inputMode="url" placeholder="https://example.com/news-photo.jpg" value={newsImageUrl} onChange={e => setNewsImageUrl(e.target.value)}/></label><label>Publishing status<select value={newsStatus} onChange={e => setNewsStatus(e.target.value as 'draft' | 'published')}><option value="draft">Save as draft</option><option value="published">Publish now</option></select></label><p>Only publish accurate, verified information. Use images you own or have permission to publish.</p><div className="admin-modal-actions"><button type="button" className="admin-outline-button" onClick={() => setShowNewsForm(false)}>Cancel</button><button className="admin-add-button" disabled={busy}>{busy ? 'Saving…' : 'Save article'}</button></div></form></div>}
    {showForm && <div className="admin-modal-backdrop"><form className="admin-modal" onSubmit={addProgramme}><div className="admin-modal-head"><div><span className="muted-label">CONTENT LIBRARY</span><h2>Add programme</h2></div><button type="button" onClick={() => setShowForm(false)} aria-label="Close"><X/></button></div><label>Programme title<input autoFocus value={title} onChange={e => setTitle(e.target.value)} maxLength={120} required/></label><label>Category<select value={category} onChange={e => setCategory(e.target.value)}>{['News','Culture','Sports','Entertainment','Education','Other'].map(x => <option key={x}>{x}</option>)}</select></label><label>Description<textarea value={description} onChange={e => setDescription(e.target.value)} maxLength={1000}/></label><label>Recorded video URL<input type="url" inputMode="url" placeholder="https://example.com/episode.mp4 or .m3u8" value={videoUrl} onChange={e => setVideoUrl(e.target.value)} /></label><label>Thumbnail image URL<input type="url" inputMode="url" placeholder="https://example.com/poster.jpg" value={thumbnailUrl} onChange={e => setThumbnailUrl(e.target.value)} /></label><label>Broadcast date and time<input type="datetime-local" value={scheduledAt} onChange={e => setScheduledAt(e.target.value)} /></label><p>Use a direct video file or an HLS playlist URL supplied by your authorised video host. Do not paste private stream keys here.</p><label>Publishing status<select value={status} onChange={e => setStatus(e.target.value as 'draft' | 'published')}><option value="draft">Save as draft</option><option value="published">Publish</option></select></label><p>Published programmes become visible through the public programmes API.</p><div className="admin-modal-actions"><button type="button" className="admin-outline-button" onClick={() => setShowForm(false)}>Cancel</button><button className="admin-add-button" disabled={busy}>{busy ? 'Saving…' : 'Save programme'}</button></div></form></div>}
  </div>;
}
