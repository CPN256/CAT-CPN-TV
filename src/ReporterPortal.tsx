import { useEffect, useState, type CSSProperties, type FormEvent } from 'react';
import { FileText, LogOut, Send, ShieldCheck } from 'lucide-react';

const API = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || '';
type Staff = { email: string; role: 'admin' | 'editor' | 'producer' | 'presenter' | 'reporter' };
type ReporterOption = { _id: string; email: string };
type ReporterAttachment = { publicId: string; secureUrl?: string; caption: string; credit: string; resourceType?: 'image' | 'video' };
type Submission = {
  _id: string; title: string; category: string; summary: string; draftContent: string;
  locationLabel?: string; eventDate?: string | null; sourceNotes?: string; sourceLinks?: string[];
  status: string; articleId?: string; assignedTo?: { _id?: string; email?: string } | string | null; assignmentNote?: string; dueAt?: string | null; editorNotes?: string; reporterId?: { email?: string } | string;
  attachments?: ReporterAttachment[];
  updatedAt?: string;
};
const categories = ['News','Business','Technology','Sports','Culture','Entertainment','Community','Other'];
const statuses: Record<string,string> = { draft:'Draft', submitted:'Submitted', in_review:'In review', changes_requested:'Changes requested', approved:'Approved', rejected:'Not approved' };
async function api(path: string, options: RequestInit = {}) {
  const response = await fetch(API + path, { ...options, credentials:'include', headers:{ 'Content-Type':'application/json', ...(options.headers || {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Request could not be completed.');
  return data;
}
const fieldStyle: CSSProperties = { width:'100%', padding:'12px', border:'1px solid #d5d8df', borderRadius:10, background:'#fff', color:'#17191f', font:'inherit', boxSizing:'border-box' };
const labelStyle: CSSProperties = { display:'grid', gap:6, fontWeight:650, color:'#242832', marginBottom:14 };
const buttonStyle: CSSProperties = { border:0, borderRadius:9, padding:'11px 15px', background:'#15171c', color:'#fff', fontWeight:700, cursor:'pointer' };

export default function ReporterPortal({ reviewOnly = false }: { reviewOnly?: boolean }) {
  const [staff,setStaff] = useState<Staff|null>(null);
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [items,setItems] = useState<Submission[]>([]);
  const [reporters,setReporters] = useState<ReporterOption[]>([]);
  const [assignments,setAssignments] = useState<Record<string,{reporterId:string;note:string;dueAt:string}>>({});
  const [selected,setSelected] = useState<Submission|null>(null);
  const [title,setTitle] = useState('');
  const [category,setCategory] = useState('News');
  const [summary,setSummary] = useState('');
  const [draftContent,setDraftContent] = useState('');
  const [locationLabel,setLocationLabel] = useState('');
  const [eventDate,setEventDate] = useState('');
  const [sourceNotes,setSourceNotes] = useState('');
  const [sourceLinks,setSourceLinks] = useState('');
  const [attachments,setAttachments] = useState<ReporterAttachment[]>([]);
  const [uploadFile,setUploadFile] = useState<File|null>(null);
  const [uploadKind,setUploadKind] = useState<'image'|'video'>('image');
  const [uploading,setUploading] = useState(false);
  const [notes,setNotes] = useState<Record<string,string>>({});
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');
  const canReview = (role?:string) => ['admin','editor','producer'].includes(role || '');
  async function load() {
    if (!staff) return;
    const data = staff.role === 'reporter' ? await api('/api/reporter/submissions') : canReview(staff.role) ? await api('/api/admin/submissions') : {items:[]};
    setItems(data.items || []);
  }
  useEffect(() => { api('/api/auth/me').then(data => setStaff(data.user)).catch(() => setStaff(null)); }, []);
  useEffect(() => { if (staff) load().catch(e => setError(e.message)); }, [staff]);
  function edit(item?:Submission) {
    setSelected(item || null); setTitle(item?.title || ''); setCategory(item?.category || 'News');
    setSummary(item?.summary || ''); setDraftContent(item?.draftContent || '');
    setLocationLabel(item?.locationLabel || '');
    setEventDate(item?.eventDate ? new Date(item.eventDate).toISOString().slice(0,16) : '');
    setSourceNotes(item?.sourceNotes || ''); setSourceLinks((item?.sourceLinks || []).join('\n'));
    setError(''); setNotice('');
  }
  async function login(e:FormEvent) {
    e.preventDefault(); setBusy(true); setError('');
    try { const data=await api('/api/auth/login',{method:'POST',body:JSON.stringify({email,password})}); setStaff(data.user); setPassword(''); }
    catch(err){setError(err instanceof Error?err.message:'Sign in failed.');} finally{setBusy(false);}
  }
  async function uploadReporterMedia() {
    if (!uploadFile) return;
    setUploading(true); setError(''); setNotice('');
    try {
      const signed = await api('/api/admin/media/sign', { method:'POST', body:JSON.stringify({ resourceType:uploadKind, fileName:uploadFile.name, mimeType:uploadFile.type, bytes:uploadFile.size }) });
      const form = new FormData();
      form.append('file', uploadFile); form.append('api_key', signed.apiKey);
      form.append('timestamp', String(signed.timestamp)); form.append('signature', signed.signature);
      form.append('public_id', signed.publicId); form.append('overwrite', 'false'); form.append('allowed_formats', signed.allowedFormats);
      const response = await fetch('https://api.cloudinary.com/v1_1/'+encodeURIComponent(signed.cloudName)+'/'+signed.resourceType+'/upload',{method:'POST',body:form});
      const uploaded = await response.json().catch(()=>({}));
      if (!response.ok) throw new Error(uploaded.error?.message || 'The storage provider rejected the upload.');
      await api('/api/admin/media/complete',{method:'POST',body:JSON.stringify({publicId:uploaded.public_id,resourceType:signed.resourceType,originalFilename:uploadFile.name})});
      setAttachments(current=>[...current,{publicId:uploaded.public_id,secureUrl:uploaded.secure_url,resourceType:uploadKind,caption:'',credit:''}]);
      setUploadFile(null); setNotice('Media uploaded and verified. It will be attached to your story.');
    } catch(err) { setError(err instanceof Error?err.message:'Media upload failed.'); }
    finally { setUploading(false); }
  }
  async function save(e:FormEvent | undefined, submit:boolean) {
    e?.preventDefault(); if (uploading) { setError('Wait for the media upload to finish before saving.'); return; } setBusy(true); setError(''); setNotice('');
    try {
      const links=sourceLinks.split(/[\n,]+/).map(x=>x.trim()).filter(Boolean);
      const body={title,category,summary,draftContent,locationLabel,eventDate:eventDate?new Date(eventDate).toISOString():null,sourceNotes,sourceLinks:links,attachments:attachments.map(({publicId,caption,credit})=>({publicId,caption,credit})),submit};
      await api(selected?'/api/reporter/submissions/'+selected._id:'/api/reporter/submissions',{method:selected?'PATCH':'POST',body:JSON.stringify(body)});
      edit(); setNotice(submit?'Story sent to the editorial desk.':'Draft saved.'); await load();
    } catch(err){setError(err instanceof Error?err.message:'Could not save submission.');} finally{setBusy(false);}
  }
  async function saveAssignment(item:Submission) {
    const value=assignments[item._id] || {reporterId:typeof item.assignedTo==='object'?(item.assignedTo?._id||''):(item.assignedTo||''),note:item.assignmentNote||'',dueAt:item.dueAt?new Date(item.dueAt).toISOString().slice(0,16):''};
    setBusy(true); setError(''); setNotice('');
    try {
      await api('/api/admin/submissions/'+item._id+'/assignment',{method:'PATCH',body:JSON.stringify({reporterId:value.reporterId||null,note:value.note,dueAt:value.dueAt?new Date(value.dueAt).toISOString():null})});
      setNotice('Reporter assignment and deadline saved.'); await load();
    } catch(err) { setError(err instanceof Error?err.message:'Could not save assignment.'); }
    finally { setBusy(false); }
  }
  async function review(item:Submission,status:string) {
    setBusy(true); setError(''); setNotice('');
    try { await api('/api/admin/submissions/'+item._id+'/review',{method:'PATCH',body:JSON.stringify({status,note:notes[item._id] || ''})}); setNotice('Editorial decision saved.'); await load(); setSelected(null); }
    catch(err){setError(err instanceof Error?err.message:'Review could not be saved.');} finally{setBusy(false);}
  }
  async function createNewsDraft(item:Submission) {
    setBusy(true); setError(''); setNotice('');
    try {
      const result = await api('/api/admin/submissions/'+item._id+'/create-news-draft',{method:'POST',body:JSON.stringify({})});
      setNotice(result.alreadyCreated?'A newsroom draft already exists for this submission.':'A draft article was created in the newsroom. It is not published yet.');
      await load();
    } catch(err) { setError(err instanceof Error?err.message:'Could not create newsroom draft.'); }
    finally { setBusy(false); }
  }
  async function logout(){await api('/api/auth/logout',{method:'POST'}).catch(()=>null);setStaff(null);setItems([]);setSelected(null);}
  const pageTitle = reviewOnly ? 'Editorial review desk' : 'Mobile reporter portal';
  if (!staff) return <main style={{minHeight:'100vh',background:'#f4f5f7',padding:20,display:'grid',placeItems:'center',fontFamily:'Arial,sans-serif'}}><form onSubmit={login} style={{width:'min(100%,440px)',background:'#fff',padding:26,borderRadius:18,boxShadow:'0 12px 40px #10182812'}}><a href="/" style={{color:'#555',textDecoration:'none'}}>← CAT CPN TV</a><p style={{letterSpacing:2,fontSize:12,fontWeight:700,marginTop:24}}>CAT CPN TV · SECURE WORKSPACE</p><h1>{pageTitle}</h1><p>Sign in with your station staff account. Your role determines which workspace is available.</p><label style={labelStyle}>Staff email<input style={fieldStyle} type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label style={labelStyle}>Password<input style={fieldStyle} type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required/></label>{error&&<p role="alert" style={{color:'#b42318'}}>{error}</p>}<button style={{...buttonStyle,width:'100%'}} disabled={busy}>{busy?'Signing in…':'Sign in'}</button></form></main>;
  const reporter = staff.role === 'reporter';
  if (reviewOnly && !canReview(staff.role)) return <main style={{padding:30,fontFamily:'Arial'}}><h1>Access restricted</h1><p>This desk is for editors, producers and administrators.</p><button style={buttonStyle} onClick={logout}>Sign out</button></main>;
  if (!reviewOnly && !reporter) return <main style={{padding:30,fontFamily:'Arial'}}><h1>Reporter access required</h1><p>Use a staff account assigned the Reporter role to submit stories.</p><a href="/admin">Open station admin</a> · <button style={buttonStyle} onClick={logout}>Sign out</button></main>;
  return <main style={{minHeight:'100vh',background:'#f4f5f7',color:'#17191f',padding:'18px 14px 50px',fontFamily:'Arial,sans-serif'}}>
    <div style={{maxWidth:1000,margin:'0 auto'}}>
      <header style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap',marginBottom:22}}><a href="/" style={{color:'#333',textDecoration:'none'}}>← CAT CPN TV</a><button style={{...buttonStyle,background:'#fff',color:'#222',border:'1px solid #ddd'}} onClick={logout}><LogOut size={15} style={{verticalAlign:'middle'}}/> Sign out</button></header>
      <div style={{background:'#15171c',color:'#fff',borderRadius:18,padding:24,marginBottom:18}}><p style={{fontSize:12,letterSpacing:2,opacity:.7}}>CAT CPN TV · NEWSROOM</p><h1 style={{margin:'8px 0'}}>{pageTitle}</h1><p style={{margin:0,opacity:.8}}>Signed in as {staff.email} · {staff.role}</p></div>
      {error&&<p role="alert" style={{background:'#fee4e2',padding:12,borderRadius:9,color:'#912018'}}>{error}</p>}{notice&&<p role="status" style={{background:'#e7f6ec',padding:12,borderRadius:9}}>{notice}</p>}
      {reviewOnly ? <section style={{display:'grid',gap:12}}><h2>Incoming submissions ({items.length})</h2>{items.map(item=><article key={item._id} style={{background:'#fff',padding:18,borderRadius:14,border:'1px solid #e3e5e9'}}><div style={{display:'flex',justifyContent:'space-between',gap:12,flexWrap:'wrap'}}><div><small>{item.category} · {statuses[item.status] || item.status}</small><h2 style={{margin:'6px 0'}}>{item.title}</h2><p>{item.summary}</p></div><small>Reporter: {typeof item.reporterId==='object'?item.reporterId?.email:'Station reporter'}</small></div><p style={{fontSize:13,color:'#626875'}}>Assigned reporter: {typeof item.assignedTo==='object'?item.assignedTo?.email:(reporters.find(r=>r._id===item.assignedTo)?.email||'Unassigned')} · Deadline: {item.dueAt?new Date(item.dueAt).toLocaleString():'Not set'}</p><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(170px,1fr))',gap:8,margin:'12px 0'}}><select aria-label="Assign reporter" style={fieldStyle} value={(assignments[item._id]?.reporterId ?? (typeof item.assignedTo==='object'?(item.assignedTo?._id||''):(item.assignedTo||'')))} onChange={e=>setAssignments(v=>({...v,[item._id]:{reporterId:e.target.value,note:v[item._id]?.note??item.assignmentNote??'',dueAt:v[item._id]?.dueAt??(item.dueAt?new Date(item.dueAt).toISOString().slice(0,16):'')}}))}><option value="">Unassigned</option>{reporters.map(r=><option key={r._id} value={r._id}>{r.email}</option>)}</select><input aria-label="Assignment deadline" style={fieldStyle} type="datetime-local" value={assignments[item._id]?.dueAt ?? (item.dueAt?new Date(item.dueAt).toISOString().slice(0,16):'')} onChange={e=>setAssignments(v=>({...v,[item._id]:{reporterId:v[item._id]?.reporterId??(typeof item.assignedTo==='object'?(item.assignedTo?._id||''):(item.assignedTo||'')),note:v[item._id]?.note??item.assignmentNote??'',dueAt:e.target.value}}))}/></div><label style={labelStyle}>Assignment instructions<textarea style={{...fieldStyle,minHeight:60}} maxLength={600} value={assignments[item._id]?.note ?? item.assignmentNote ?? ''} onChange={e=>setAssignments(v=>({...v,[item._id]:{reporterId:v[item._id]?.reporterId??(typeof item.assignedTo==='object'?(item.assignedTo?._id||''):(item.assignedTo||'')),note:e.target.value,dueAt:v[item._id]?.dueAt??(item.dueAt?new Date(item.dueAt).toISOString().slice(0,16):'')}}))}/></label><button type="button" style={{...buttonStyle,background:'#475467'}} disabled={busy} onClick={()=>void saveAssignment(item)}>Save assignment</button><details><summary>Read story, sources and attachments</summary><p style={{whiteSpace:'pre-wrap'}}>{item.draftContent}</p><p><b>Location:</b> {item.locationLabel || 'Not supplied'} · <b>Event date:</b> {item.eventDate ? new Date(item.eventDate).toLocaleString() : 'Not supplied'}</p><p style={{whiteSpace:'pre-wrap'}}>{item.sourceNotes}</p>{(item.sourceLinks||[]).map(link=><p key={link}><a href={link} target="_blank" rel="noreferrer">{link}</a></p>)}{(item.attachments||[]).map(file=><p key={file.secureUrl}><a href={file.secureUrl} target="_blank" rel="noreferrer">{file.caption || 'Open attachment'}</a> · {file.credit}</p>)}</details><label style={labelStyle}>Editorial note<textarea style={{...fieldStyle,minHeight:75}} value={notes[item._id]||''} onChange={e=>setNotes({...notes,[item._id]:e.target.value})} maxLength={1200}/></label><div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button style={buttonStyle} disabled={busy} onClick={()=>review(item,'in_review')}>Mark in review</button><button style={buttonStyle} disabled={busy} onClick={()=>review(item,'changes_requested')}>Request changes</button><button style={buttonStyle} disabled={busy} onClick={()=>review(item,'approved')}>Approve</button><button style={{...buttonStyle,background:'#8d2525'}} disabled={busy} onClick={()=>review(item,'rejected')}>Reject</button>{item.status==='approved'&&<button style={{...buttonStyle,background:'#315b43'}} disabled={busy} onClick={()=>void createNewsDraft(item)}>{item.articleId?'Check existing newsroom draft':'Create newsroom draft'}</button>}</div></article>)}{!items.length&&<p>No submissions are waiting in the desk.</p>}</section>
      : <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,320px),1fr))',gap:18,alignItems:'start'}}><section style={{background:'#fff',padding:20,borderRadius:16}}><h2><FileText size={19} style={{verticalAlign:'middle'}}/> {selected?'Edit your story':'New story submission'}</h2><form onSubmit={e=>save(e,false)}><label style={labelStyle}>Headline<input style={fieldStyle} value={title} onChange={e=>setTitle(e.target.value)} minLength={4} maxLength={150} required/></label><label style={labelStyle}>Category<select style={fieldStyle} value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(x=><option key={x}>{x}</option>)}</select></label><label style={labelStyle}>Short summary<textarea style={fieldStyle} value={summary} onChange={e=>setSummary(e.target.value)} maxLength={280}/></label><label style={labelStyle}>Story draft<textarea style={{...fieldStyle,minHeight:190}} value={draftContent} onChange={e=>setDraftContent(e.target.value)} maxLength={12000}/></label><label style={labelStyle}>Location (optional)<input style={fieldStyle} value={locationLabel} onChange={e=>setLocationLabel(e.target.value)} maxLength={160}/></label><label style={labelStyle}>Event date (optional)<input style={fieldStyle} type="datetime-local" value={eventDate} onChange={e=>setEventDate(e.target.value)}/></label><label style={labelStyle}>Source notes<textarea style={fieldStyle} value={sourceNotes} onChange={e=>setSourceNotes(e.target.value)} maxLength={3000}/></label><label style={labelStyle}>HTTPS source links (one per line)<textarea style={fieldStyle} value={sourceLinks} onChange={e=>setSourceLinks(e.target.value)} placeholder="https://…" /></label><section style={{padding:14,background:"#f5f6f8",borderRadius:12,marginBottom:16}}><h3 style={{marginTop:0}}>Story photos and video</h3><p style={{fontSize:13,color:"#626875"}}>Images: JPG, PNG, WEBP or GIF up to 15 MB. Videos: MP4, MOV, WEBM or M4V up to 100 MB.</p><div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:10}}><select style={{...fieldStyle,width:"auto"}} value={uploadKind} onChange={e=>{setUploadKind(e.target.value as "image"|"video");setUploadFile(null);}}><option value="image">Photo</option><option value="video">Video</option></select><input type="file" accept={uploadKind==="image"?"image/jpeg,image/png,image/webp,image/gif":"video/mp4,video/quicktime,video/webm,video/x-m4v"} onChange={e=>setUploadFile(e.target.files?.[0]||null)} /></div>{uploadFile&&<p>{uploadFile.name} · {(uploadFile.size/1048576).toFixed(1)} MB</p>}<button type="button" style={{...buttonStyle,background:"#4b5563"}} disabled={!uploadFile||uploading||attachments.length>=12} onClick={()=>void uploadReporterMedia()}>{uploading?"Uploading…":"Upload attachment"}</button>{attachments.map((file,index)=><div key={file.publicId} style={{display:"grid",gap:7,padding:"10px 0",borderBottom:"1px solid #ddd"}}><b>{file.resourceType?.toUpperCase()||"MEDIA"} attachment {index+1}</b>{file.secureUrl&&<a href={file.secureUrl} target="_blank" rel="noreferrer">Preview uploaded file</a>}<input style={fieldStyle} placeholder="Caption (optional)" value={file.caption} maxLength={240} onChange={e=>setAttachments(items=>items.map((item,i)=>i===index?{...item,caption:e.target.value}:item))}/><input style={fieldStyle} placeholder="Credit / photographer (optional)" value={file.credit} maxLength={160} onChange={e=>setAttachments(items=>items.map((item,i)=>i===index?{...item,credit:e.target.value}:item))}/><button type="button" style={{...buttonStyle,background:"#777",justifySelf:"start"}} onClick={()=>setAttachments(items=>items.filter((_,i)=>i!==index))}>Remove attachment</button></div>)}</section><p style={{fontSize:13,color:"#626875"}}>Only submit material you are authorised to share. Check facts and obtain permission for photos or recordings. Uploads are verified by the station server before being attached to your private submission.</p><div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button style={buttonStyle} disabled={busy}>{busy?'Saving…':'Save draft'}</button><button type="button" style={{...buttonStyle,background:'#315b43'}} disabled={busy} onClick={()=>void save(undefined,true)}><Send size={14} style={{verticalAlign:'middle'}}/> Submit for review</button>{selected&&<button type="button" style={{...buttonStyle,background:'#666'}} onClick={()=>edit()}>New story</button>}</div></form></section>
      <section style={{background:'#fff',padding:20,borderRadius:16}}><h2>Your submissions</h2>{items.map(item=><article key={item._id} style={{borderBottom:'1px solid #eee',padding:'12px 0'}}><b>{item.title}</b><p style={{margin:'5px 0',fontSize:13,color:'#666'}}>{statuses[item.status]||item.status} · Updated {item.updatedAt?new Date(item.updatedAt).toLocaleString():'recently'}</p>{item.assignedTo&&<p style={{fontSize:13}}>Assigned to you · Deadline: {item.dueAt?new Date(item.dueAt).toLocaleString():'Not set'}</p>}{item.assignmentNote&&<p style={{fontSize:13}}>Assignment instructions: {item.assignmentNote}</p>}{item.editorNotes&&<p style={{fontSize:13}}>Editor: {item.editorNotes}</p>}{['draft','changes_requested'].includes(item.status)&&<button style={{...buttonStyle,background:'#fff',color:'#222',border:'1px solid #ddd'}} onClick={()=>edit(item)}>Edit submission</button>}</article>)}{!items.length&&<p>Your saved and submitted stories will appear here.</p>}</section></div>}
      <footer style={{marginTop:24,color:'#737782',fontSize:12}}><ShieldCheck size={14} style={{verticalAlign:'middle'}}/> Private newsroom workspace · Editorial approval does not publish an article. <a href="/admin" style={{marginLeft:8}}>Station admin</a>{reviewOnly&&<a href="/reporter" style={{marginLeft:8}}>Reporter portal</a>}</footer>
    </div>
  </main>;
}
