import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { Activity, FileText, Clock3, Newspaper, RefreshCw, ShieldCheck, Users } from 'lucide-react';

const API = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || '';
type Staff = { email: string; role: string };
type Overview = {
  submissions: Record<string, number>;
  articles: Record<string, number>;
  recentSubmissions: Array<{ _id:string; title:string; category:string; status:string; reporterId?:{email?:string}; assignedTo?:{email?:string}|null; dueAt?:string|null; updatedAt:string; articleId?:string|null }>;
  recentArticles: Array<{ _id:string; title:string; category:string; status:string; publishedAt?:string|null; updatedAt:string }>;
  dueAssignments: Array<{ _id:string; title:string; status:string; assignedTo?:{email?:string}|null; dueAt:string }>;
  generatedAt:string;
};
async function request(path:string) {
  const response=await fetch(API+path,{credentials:'include'});
  const data=await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(data.error||'Could not load newsroom data.');
  return data;
}
const card:CSSProperties={background:'#fff',border:'1px solid #e5e7eb',borderRadius:15,padding:18};
const link:CSSProperties={display:'inline-flex',alignItems:'center',gap:7,padding:'10px 13px',borderRadius:9,background:'#17191f',color:'#fff',textDecoration:'none',fontWeight:700,fontSize:13};
const muted:CSSProperties={color:'#687080',fontSize:13};
export default function NewsroomDashboard(){
  const [staff,setStaff]=useState<Staff|null>(null);
  const [data,setData]=useState<Overview|null>(null);
  const [error,setError]=useState('');
  const [loading,setLoading]=useState(true);
  const load=useCallback(async()=>{
    setLoading(true);setError('');
    try{const me=await request('/api/auth/me');setStaff(me.user);if(!['admin','editor','producer'].includes(me.user?.role))throw new Error('This dashboard is for editors, producers and administrators.');const result=await request('/api/admin/newsroom/overview');setData(result);}
    catch(e){setError(e instanceof Error?e.message:'Newsroom could not be loaded.');}
    finally{setLoading(false);}
  },[]);
  useEffect(()=>{void load();},[load]);
  const total=(values:Record<string,number>,keys:string[])=>keys.reduce((sum,key)=>sum+(values[key]||0),0);
  const signOut=async()=>{await fetch(API+'/api/auth/logout',{method:'POST',credentials:'include'}).catch(()=>undefined);window.location.href='/';};
  if(loading&&!data)return <main style={{minHeight:'100vh',padding:24,background:'#f4f5f7',fontFamily:'Arial'}}>Loading CAT CPN TV newsroom…</main>;
  if(error&&!data)return <main style={{minHeight:'100vh',padding:24,background:'#f4f5f7',fontFamily:'Arial'}}><a href="/">← CAT CPN TV</a><section style={{...card,maxWidth:520,margin:'50px auto'}}><h1>Newsroom access</h1><p role="alert" style={{color:'#a12a2a'}}>{error}</p><a style={link} href="/admin">Open station admin</a> <button style={{...link,border:0,cursor:'pointer'}} onClick={()=>void load()}>Try again</button></section></main>;
  if(!data)return null;
  const statCards=[
    {label:'Awaiting review',value:total(data.submissions,['submitted','in_review']),icon:FileText},
    {label:'Changes requested',value:data.submissions.changes_requested||0,icon:Activity},
    {label:'Newsroom drafts',value:data.articles.draft||0,icon:Newspaper},
    {label:'Published articles',value:data.articles.published||0,icon:ShieldCheck}
  ];
  return <main style={{minHeight:'100vh',background:'#f4f5f7',color:'#17191f',padding:'22px 14px 50px',fontFamily:'Arial,sans-serif'}}>
    <div style={{maxWidth:1120,margin:'0 auto'}}>
      <header style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap',marginBottom:22}}><a href="/" style={{color:'#333',textDecoration:'none'}}>← CAT CPN TV</a><div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button onClick={()=>void load()} style={{...link,border:0,cursor:'pointer'}}><RefreshCw size={15}/> Refresh</button><button onClick={()=>void signOut()} style={{...link,background:'#fff',color:'#17191f',border:'1px solid #ddd',cursor:'pointer'}}>Sign out</button></div></header>
      <section style={{background:'#15171c',color:'#fff',borderRadius:18,padding:25,marginBottom:18}}><p style={{fontSize:12,letterSpacing:2,opacity:.7}}>CAT CPN TV · NEWSROOM CONTROL</p><h1 style={{fontSize:'clamp(28px,5vw,42px)',margin:'8px 0'}}>Newsroom dashboard</h1><p style={{margin:0,opacity:.8}}>Welcome {staff?.email}. Monitor assignments, editorial review and published coverage.</p></section>
      {error&&<p role="alert" style={{background:'#fee4e2',padding:12,borderRadius:9,color:'#912018'}}>{error}</p>}
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(190px,1fr))',gap:12,marginBottom:18}}>{statCards.map(item=><section key={item.label} style={card}><div style={{display:'flex',justifyContent:'space-between',alignItems:'center',color:'#687080'}}><span style={{fontSize:13}}>{item.label}</span><item.icon size={19}/></div><strong style={{display:'block',fontSize:32,marginTop:10}}>{item.value}</strong></section>)}</div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,360px),1fr))',gap:14}}>
        <section style={card}><h2 style={{marginTop:0}}>Editorial workflow</h2><p style={muted}>Review incoming field reports, assign coverage and turn approved submissions into newsroom drafts.</p><div style={{display:'flex',gap:8,flexWrap:'wrap'}}><a style={link} href="/editorial-desk"><FileText size={15}/> Open editorial desk</a><a style={{...link,background:'#fff',color:'#17191f',border:'1px solid #ddd'}} href="/reporter">Reporter portal</a></div><div style={{marginTop:20}}><b>Submission status</b>{Object.entries(data.submissions).map(([status,count])=><div key={status} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid #eee',fontSize:13}}><span>{status.replaceAll('_',' ')}</span><strong>{count}</strong></div>)}</div></section>
        <section style={card}><h2 style={{marginTop:0}}>Upcoming deadlines</h2>{data.dueAssignments.length?data.dueAssignments.map(item=><article key={item._id} style={{padding:'11px 0',borderBottom:'1px solid #eee'}}><b>{item.title}</b><p style={{...muted,margin:'5px 0'}}>To: {item.assignedTo?.email||'Reporter'} · Due {new Date(item.dueAt).toLocaleString()}</p><span style={muted}>{item.status.replaceAll('_',' ')}</span></article>):<p style={muted}>No reporter deadlines are currently recorded.</p>}</section>
        <section style={card}><h2 style={{marginTop:0}}>Recent submissions</h2>{data.recentSubmissions.length?data.recentSubmissions.map(item=><article key={item._id} style={{padding:'10px 0',borderBottom:'1px solid #eee'}}><b>{item.title}</b><p style={{...muted,margin:'5px 0'}}>{item.category} · {item.status.replaceAll('_',' ')} · {item.reporterId?.email||'Reporter'}</p><p style={{...muted,margin:0}}>Assigned: {item.assignedTo?.email||'Unassigned'}</p></article>):<p style={muted}>No submissions yet.</p>}</section>
        <section style={card}><h2 style={{marginTop:0}}>Newsroom activity</h2>{data.recentArticles.length?data.recentArticles.map(item=><article key={item._id} style={{padding:'10px 0',borderBottom:'1px solid #eee'}}><b>{item.title}</b><p style={{...muted,margin:'5px 0'}}>{item.category} · {item.status==='published'?'Published':'Draft'} · Updated {new Date(item.updatedAt).toLocaleDateString()}</p></article>):<p style={muted}>No articles have been created yet.</p>}<a href="/admin" style={{...link,marginTop:12}}>Open article manager</a></section>
      </div>
      <footer style={{...muted,marginTop:20,display:'flex',gap:8,alignItems:'center'}}><Users size={15}/> Private staff dashboard · Last refreshed {new Date(data.generatedAt).toLocaleString()} · <Clock3 size={14}/>{loading?'Refreshing…':'Current snapshot'}</footer>
    </div>
  </main>;
}
