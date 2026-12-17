import { useEffect, useState, type FormEvent } from 'react';
import { Radio, Film, Plus, RefreshCw, Trash2, ShieldCheck } from 'lucide-react';

const API = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || '';
type VideoItem = { _id: string; kind: 'live' | 'highlight'; matchId?: number | null; title: string; description?: string; competition?: string; homeTeam?: string; awayTeam?: string; provider: string; embedUrl: string; thumbnailUrl?: string; status: 'draft' | 'published'; rightsConfirmed: boolean };
async function api(path: string, options: RequestInit = {}) {
  const response = await fetch(API + path, { ...options, credentials: 'include', headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Football video request failed.');
  return data;
}
export default function FootballVideoManager() {
  const [items,setItems] = useState<VideoItem[]>([]);
  const [kind,setKind] = useState<'live'|'highlight'>('highlight');
  const [matchId,setMatchId] = useState('');
  const [title,setTitle] = useState('');
  const [description,setDescription] = useState('');
  const [competition,setCompetition] = useState('');
  const [homeTeam,setHomeTeam] = useState('');
  const [awayTeam,setAwayTeam] = useState('');
  const [provider,setProvider] = useState('');
  const [embedUrl,setEmbedUrl] = useState('');
  const [thumbnailUrl,setThumbnailUrl] = useState('');
  const [rightsConfirmed,setRightsConfirmed] = useState(false);
  const [status,setStatus] = useState<'draft'|'published'>('draft');
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState('');
  const [error,setError] = useState('');
  async function load(){ const data=await api('/api/admin/football/videos'); setItems(data.items||[]); }
  useEffect(()=>{ load().catch(e=>setError(e.message)); },[]);
  async function submit(event:FormEvent){
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try{
      await api('/api/admin/football/videos',{method:'POST',body:JSON.stringify({kind,matchId:kind==='live'?Number(matchId):null,title,description,competition,homeTeam,awayTeam,provider,embedUrl,thumbnailUrl,rightsConfirmed,status})});
      setTitle('');setDescription('');setCompetition('');setHomeTeam('');setAwayTeam('');setProvider('');setEmbedUrl('');setThumbnailUrl('');setMatchId('');setRightsConfirmed(false);setStatus('draft');
      await load();setNotice('Football video record saved.');
    }catch(e){setError(e instanceof Error?e.message:'Could not save video record.');}
    finally{setBusy(false);}
  }
  async function remove(id:string){
    if(!window.confirm('Delete this football video record?')) return;
    try{await api('/api/admin/football/videos/'+id,{method:'DELETE'});await load();setNotice('Video record deleted.');}
    catch(e){setError(e instanceof Error?e.message:'Could not delete record.');}
  }
  return <section className="admin-panel" id="football-videos">
    <div className="admin-panel-heading"><div><span className="muted-label">SPORTS BROADCASTING</span><h2><Film size={21}/> Football streams & highlights</h2><p>Publish only videos that CAT CPN TV has written permission to embed. YouTube is not accepted.</p></div><span className="admin-status draft">RIGHTS CONTROL</span></div>
    <div style={{border:'1px solid #d5a34b',background:'rgba(213,163,75,.08)',padding:14,borderRadius:12,marginBottom:18,fontSize:13,lineHeight:1.6}}>
      <b><ShieldCheck size={16} style={{verticalAlign:'middle',marginRight:6}}/>Before publishing:</b> Obtain written embedding/distribution permission from the rights-holder. The API also requires the provider's domain to be added to the backend Vercel variable <code>FOOTBALL_VIDEO_ALLOWED_HOSTS</code>. Do not add FIFA+ or DAZN player domains unless they explicitly authorise embedding.
    </div>
    <form onSubmit={submit} style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:12}}>
      <label>Video type<select value={kind} onChange={e=>setKind(e.target.value as 'live'|'highlight')}><option value="highlight">Match highlight</option><option value="live">Live match stream</option></select></label>
      {kind==='live'&&<label>Football-data match ID<input type="number" min="1" value={matchId} onChange={e=>setMatchId(e.target.value)} required/></label>}
      <label>Title<input value={title} onChange={e=>setTitle(e.target.value)} minLength={4} maxLength={180} required/></label>
      <label>Provider name<input value={provider} onChange={e=>setProvider(e.target.value)} required/></label>
      <label>Competition<input value={competition} onChange={e=>setCompetition(e.target.value)}/></label>
      <label>Home team<input value={homeTeam} onChange={e=>setHomeTeam(e.target.value)}/></label>
      <label>Away team<input value={awayTeam} onChange={e=>setAwayTeam(e.target.value)}/></label>
      <label>Approved HTTPS embed URL<input type="url" value={embedUrl} onChange={e=>setEmbedUrl(e.target.value)} placeholder="https://partner.example/embed/..." required/></label>
      <label>Thumbnail URL (optional)<input type="url" value={thumbnailUrl} onChange={e=>setThumbnailUrl(e.target.value)}/></label>
      <label>Publication status<select value={status} onChange={e=>setStatus(e.target.value as 'draft'|'published')}><option value="draft">Draft</option><option value="published">Published</option></select></label>
      <label style={{gridColumn:'1/-1'}}>Description<textarea value={description} onChange={e=>setDescription(e.target.value)} maxLength={700}/></label>
      <label style={{gridColumn:'1/-1',display:'flex',gap:10,alignItems:'flex-start'}}><input type="checkbox" checked={rightsConfirmed} onChange={e=>setRightsConfirmed(e.target.checked)} required/><span>I confirm CAT CPN TV has written permission to embed and display this video on its website.</span></label>
      <div style={{gridColumn:'1/-1'}}><button className="admin-add-button" disabled={busy||!rightsConfirmed}><Plus size={15}/>{busy?'Saving…':'Save football video'}</button></div>
    </form>
    {notice&&<p className="admin-success">{notice}</p>}{error&&<p className="admin-error">{error}</p>}
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:24,marginBottom:10}}><h3>Saved football videos ({items.length})</h3><button className="admin-outline-button" type="button" onClick={()=>load().catch(e=>setError(e.message))}><RefreshCw size={14}/> Refresh</button></div>
    {items.length===0?<p className="admin-empty">No football streams or highlights have been added.</p>:<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>VIDEO</th><th>TYPE</th><th>STATUS</th><th>PROVIDER</th><th>ACTION</th></tr></thead><tbody>{items.map(item=><tr key={item._id}><td><b>{item.title}</b><div className="programme-source-note">{item.competition||'Football'}{item.matchId?' · Match '+item.matchId:''}</div></td><td>{item.kind}</td><td>{item.status}</td><td>{item.provider}</td><td><button className="admin-outline-button" type="button" onClick={()=>remove(item._id)}><Trash2 size={14}/> Delete</button></td></tr>)}</tbody></table></div>}
  </section>;
}
