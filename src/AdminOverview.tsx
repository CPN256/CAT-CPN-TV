import { Activity, CalendarDays, Clapperboard, FileText, Film, Plus, Radio, Upload, Video } from 'lucide-react';

type Programme = { _id:string; title:string; category:string; status:'published'|'draft'; scheduledAt?:string|null };
type NewsItem = { _id:string; title:string; category:string; status:'published'|'draft' };
type Props = { programmes:Programme[]; news:NewsItem[]; live:boolean; onAddProgramme:()=>void; onAddNews:()=>void };

export default function AdminOverview({programmes,news,live,onAddProgramme,onAddNews}:Props) {
 const published=programmes.filter(x=>x.status==='published').length+news.filter(x=>x.status==='published').length;
 const drafts=programmes.filter(x=>x.status==='draft').length+news.filter(x=>x.status==='draft').length;
 const upcoming=programmes.filter(x=>x.scheduledAt && new Date(x.scheduledAt).getTime()>=Date.now()).length;
 const recent=[...news.map(x=>({...x,kind:'News'})),...programmes.map(x=>({...x,kind:'Programme'}))].slice(0,5);
 return <section className="studio-overview">
  <div className="studio-overview-head"><div><span className="studio-kicker">YOUR BROADCAST WORKSPACE</span><h2>Editing dashboard</h2><p>Plan, edit and publish CAT CPN TV content from one place.</p></div><a className="studio-editor-link" href="/studio"><Video size={17}/> Open Video Studio</a></div>
  <div className="studio-stat-grid">
   <article><span className="studio-stat-icon green"><Clapperboard/></span><small>TOTAL CONTENT</small><strong>{programmes.length+news.length}</strong><em>Programmes and stories</em></article>
   <article><span className="studio-stat-icon blue"><Activity/></span><small>PUBLISHED</small><strong>{published}</strong><em>Visible to viewers</em></article>
   <article><span className="studio-stat-icon amber"><FileText/></span><small>DRAFTS</small><strong>{drafts}</strong><em>Waiting for review</em></article>
   <article><span className="studio-stat-icon violet"><CalendarDays/></span><small>UPCOMING</small><strong>{upcoming}</strong><em>Scheduled programmes</em></article>
  </div>
  <div className="studio-overview-grid">
   <div className="studio-action-panel"><div className="studio-panel-title"><div><span className="studio-kicker">CREATE & PUBLISH</span><h3>Quick actions</h3></div><span className={live?'studio-live-pill':'studio-offline-pill'}><i/> {live?'ON AIR':'OFFLINE'}</span></div>
    <div className="studio-action-grid">
     <button onClick={onAddNews}><span><FileText/></span><b>Write news</b><small>Create an article</small></button>
     <button onClick={onAddProgramme}><span><Clapperboard/></span><b>Add programme</b><small>Movie or episode</small></button>
     <a href="/studio"><span><Film/></span><b>Edit video</b><small>Open video editor</small></a>
     <a href="#broadcast"><span><Radio/></span><b>Live TV control</b><small>Manage broadcast</small></a>
     <a href="#media-library"><span><Upload/></span><b>Media library</b><small>Browse station assets</small></a>
     <a href="#schedule"><span><CalendarDays/></span><b>Programme schedule</b><small>Manage airtime</small></a>
    </div>
   </div>
   <div className="studio-activity-panel"><div className="studio-panel-title"><div><span className="studio-kicker">LATEST WORK</span><h3>Recent content</h3></div><a href="#newsroom">View newsroom ↗</a></div>
    {recent.length?recent.map(item=><div className="studio-recent-row" key={item.kind+item._id}><span className="studio-recent-icon">{item.kind==='News'?<FileText size={17}/>:<Video size={17}/>}</span><div><b>{item.title}</b><small>{item.kind} · {item.category}</small></div><span className={item.status==='published'?'studio-published':'studio-draft'}>{item.status}</span></div>):<p className="studio-empty">Your latest articles and programmes will appear here after you create them.</p>}
   </div>
  </div>
 </section>;
}
