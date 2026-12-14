import { useState, type FormEvent } from 'react';
import { Activity, CalendarDays, Clapperboard, LayoutDashboard, LogOut, Menu, Plus, Radio, Settings, Video, X } from 'lucide-react';

type Programme = { title: string; category: string; status: 'Published' | 'Draft'; date: string };

const initialProgrammes: Programme[] = [
  { title: 'The World in Focus', category: 'News', status: 'Published', date: 'Daily · 7:00 PM' },
  { title: 'The Culture Lounge', category: 'Culture', status: 'Draft', date: 'Friday · 8:30 PM' },
  { title: 'The Matchday Review', category: 'Sports', status: 'Published', date: 'Weekend · 6:00 PM' },
];

export default function Admin() {
  const [items, setItems] = useState(initialProgrammes);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('News');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notice, setNotice] = useState('');

  function addProgramme(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;
    setItems(current => [...current, { title: title.trim(), category, status: 'Draft', date: 'Schedule not set' }]);
    setTitle('');
    setShowForm(false);
    setNotice('Programme added to this dashboard preview. It has not been saved to a server.');
  }

  return <div className="admin-shell">
    <aside className={mobileMenu ? 'admin-sidebar mobile-visible' : 'admin-sidebar'}>
      <a className="brand admin-brand" href="/"><span className="brand-mark">C</span><span>CAT CPN <b>TV</b><small>STATION CONTROL</small></span></a>
      <div className="admin-nav-label">WORKSPACE</div>
      <a className="admin-nav active" href="#overview"><LayoutDashboard size={17}/> Overview</a>
      <a className="admin-nav" href="#programmes"><Clapperboard size={17}/> Programmes</a>
      <a className="admin-nav" href="#broadcast"><Radio size={17}/> Live broadcast</a>
      <a className="admin-nav" href="#schedule"><CalendarDays size={17}/> Schedule</a>
      <div className="admin-nav-label admin-tools-label">STATION</div>
      <a className="admin-nav" href="#settings"><Settings size={17}/> Settings</a>
      <a className="admin-nav" href="/"><LogOut size={17}/> Back to website</a>
      <div className="admin-sidebar-foot"><span className="admin-avatar">CP</span><span><b>Station workspace</b><small>Preview mode</small></span></div>
    </aside>
    {mobileMenu && <button className="admin-scrim" aria-label="Close menu" onClick={() => setMobileMenu(false)} />}
    <main className="admin-main" id="overview">
      <header className="admin-topbar"><button className="admin-mobile-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle navigation">{mobileMenu ? <X/> : <Menu/>}</button><div><span className="admin-breadcrumb">CAT CPN TV /</span> Dashboard</div><span className="preview-chip">DEMO WORKSPACE</span></header>
      <div className="admin-content">
        <div className="admin-welcome"><div><div className="eyebrow"><span className="eyebrow-line"/> STATION CONTROL CENTRE</div><h1>Good day, <em>team.</em></h1><p>Here’s an overview of your digital television workspace.</p></div><button className="admin-add-button" onClick={() => setShowForm(true)}><Plus size={16}/> Add programme</button></div>
        <div className="admin-notice"><Activity size={17}/><span><b>Preview environment:</b> changes on this page stay in your browser session. Connect authentication and a database before using this for real station operations.</span></div>
        {notice && <div className="admin-success">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss notice"><X size={15}/></button></div>}
        <section className="admin-metrics">
          <article><span>PROGRAMMES</span><strong>{items.length.toString().padStart(2, '0')}</strong><small><Clapperboard size={14}/> Listed in workspace</small></article>
          <article><span>PUBLISHED</span><strong>{items.filter(item => item.status === 'Published').length.toString().padStart(2, '0')}</strong><small>Ready for the website</small></article>
          <article><span>LIVE CHANNEL</span><strong className="offline-value">OFFLINE</strong><small><i className="offline-dot"/> No stream connected</small></article>
        </section>
        <section className="admin-panel" id="programmes"><div className="admin-panel-heading"><div><span className="muted-label">CONTENT LIBRARY</span><h2>Programmes</h2></div><button className="admin-outline-button" onClick={() => setShowForm(true)}><Plus size={15}/> New programme</button></div>
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>PROGRAMME</th><th>CATEGORY</th><th>SCHEDULE</th><th>STATUS</th></tr></thead><tbody>{items.map((item, index) => <tr key={item.title + index}><td><span className="admin-programme-icon"><Video size={16}/></span><b>{item.title}</b></td><td>{item.category}</td><td>{item.date}</td><td><span className={item.status === 'Published' ? 'admin-status published' : 'admin-status draft'}>{item.status}</span></td></tr>)}</tbody></table></div>
          {items.length === 0 && <p className="admin-empty">No programmes yet. Add your first programme to get started.</p>}
        </section>
        <div className="admin-lower-grid">
          <section className="admin-panel" id="broadcast"><span className="muted-label">BROADCAST MONITOR</span><h2>Live channel</h2><div className="broadcast-preview"><Radio size={28}/><b>Channel offline</b><span>Connect a streaming provider to enable live playback.</span></div><p className="admin-help">The live stream is not configured yet. Do not enter stream keys into this dashboard preview.</p></section>
          <section className="admin-panel" id="schedule"><span className="muted-label">UP NEXT</span><h2>Broadcast schedule</h2><div className="schedule-empty"><CalendarDays size={24}/><b>No confirmed broadcasts</b><span>Programme times will appear here after a schedule is configured.</span></div></section>
        </div>
        <footer className="admin-footer">CAT CPN TV · STATION CONTROL <span>Prototype interface · Not for production access</span></footer>
      </div>
    </main>
    {showForm && <div className="admin-modal-backdrop" role="presentation"><form className="admin-modal" onSubmit={addProgramme}><div className="admin-modal-head"><div><span className="muted-label">CONTENT LIBRARY</span><h2>Add programme</h2></div><button type="button" onClick={() => setShowForm(false)} aria-label="Close"><X/></button></div><label>Programme title<input autoFocus value={title} onChange={event => setTitle(event.target.value)} placeholder="e.g. The Morning Report" maxLength={100} required/></label><label>Category<select value={category} onChange={event => setCategory(event.target.value)}><option>News</option><option>Culture</option><option>Sports</option><option>Entertainment</option><option>Education</option></select></label><p>This adds a draft to the current preview only. It does not publish a video or save to the database.</p><div className="admin-modal-actions"><button type="button" className="admin-outline-button" onClick={() => setShowForm(false)}>Cancel</button><button className="admin-add-button" type="submit">Add draft</button></div></form></div>}
  </div>;
}
