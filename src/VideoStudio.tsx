import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';
import { Film, Link2, Upload, LockKeyhole, LogOut, Scissors, RotateCw, ImagePlus, AlertCircle } from 'lucide-react';

const API = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || '';
type User = { email: string; role: string };
const stationLogos = [
  { label: 'TV Emblem', src: '/cat-cpn-tv-logo.svg', detail: 'Transparent round station emblem' },
  { label: 'App Icon', src: '/cat-cpn-tv-app-icon.svg', detail: 'Square icon with station name' },
  { label: 'Compact Text Logo', src: '/cat-cpn-tv-watermark.svg', detail: 'Small corner watermark' },
];
function getEmbed(value: string) {
  try {
    const u = new URL(value.trim());
    if (u.protocol !== 'https:') return null;
    const host = u.hostname.toLowerCase().replace(/^www\./, '');
    let id = '';
    if (host === 'youtu.be') id = u.pathname.split('/').filter(Boolean)[0] || '';
    if (['youtube.com','m.youtube.com','youtube-nocookie.com'].includes(host)) {
      id = u.searchParams.get('v') || '';
      const parts = u.pathname.split('/').filter(Boolean);
      if (!id && ['embed','shorts','live'].includes(parts[0] || '')) id = parts[1] || '';
    }
    if (/^[A-Za-z0-9_-]{11}$/.test(id) && (host.includes('youtube') || host === 'youtu.be')) return { type: 'embed' as const, url: 'https://www.youtube-nocookie.com/embed/' + id };
    if ((host === 'vimeo.com' || host === 'player.vimeo.com') && /^\d+$/.test(u.pathname.split('/').filter(Boolean).pop() || '')) return { type: 'embed' as const, url: 'https://player.vimeo.com/video/' + u.pathname.split('/').filter(Boolean).pop() };
    if (['.mp4','.webm','.ogg'].some(ext => u.pathname.toLowerCase().endsWith(ext))) return { type: 'video' as const, url: u.toString() };
    return { type: 'link' as const, url: u.toString() };
  } catch { return null; }
}
export default function VideoStudio() {
  const [user,setUser] = useState<User|null>(null);
  const [checking,setChecking] = useState(true);
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [url,setUrl] = useState('');
  const [localUrl,setLocalUrl] = useState('');
  const [fileName,setFileName] = useState('');
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');
  const [start,setStart] = useState(0);
  const [end,setEnd] = useState(100);
  const [rotation,setRotation] = useState(0);
  const [logo,setLogo] = useState('');
  const [logoUrl,setLogoUrl] = useState('');
  const [selectedLogo,setSelectedLogo] = useState('');
  const [watermark,setWatermark] = useState(true);
  const videoRef=useRef<HTMLVideoElement>(null);
  const media=useMemo(()=>getEmbed(url),[url]);
  const previewUrl=localUrl || (media?.type==='video' ? media.url : '');
  useEffect(()=>{ fetch(API+'/api/auth/me',{credentials:'include'}).then(r=>r.ok?r.json():Promise.reject()).then(d=>setUser(d.user?.role==='admin'?d.user:null)).catch(()=>setUser(null)).finally(()=>setChecking(false)); },[]);
  async function login(e:FormEvent){e.preventDefault();setError('');try{const r=await fetch(API+'/api/auth/login',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});const d=await r.json();if(!r.ok)throw new Error(d.error||'Sign in failed');if(d.user?.role!=='admin')throw new Error('Video Studio access is restricted to administrators.');setUser(d.user);setPassword('');}catch(x){setError(x instanceof Error?x.message:'Could not sign in.');}}
  async function logout(){await fetch(API+'/api/auth/logout',{method:'POST',credentials:'include'}).catch(()=>undefined);setUser(null);}
  function chooseVideo(f?:File){if(!f)return;if(!f.type.startsWith('video/')){setError('Choose a video file.');return;}if(f.size>300*1024*1024){setError('This browser editor accepts files up to 300 MB.');return;}if(localUrl)URL.revokeObjectURL(localUrl);setLocalUrl(URL.createObjectURL(f));setFileName(f.name);setUrl('');setStart(0);setEnd(100);setError('');setNotice('Video loaded locally on this device. It has not been uploaded to the station.');}
  function chooseLogo(f?:File){if(!f)return;if(logoUrl.startsWith('blob:'))URL.revokeObjectURL(logoUrl);setLogoUrl(URL.createObjectURL(f));setLogo(f.name);setSelectedLogo('');}
  function seekTo(percent:number){const v=videoRef.current;if(v&&Number.isFinite(v.duration))v.currentTime=v.duration*percent/100;}
  return <main style={{minHeight:'100vh',background:'#07110e',color:'#eef7f2',fontFamily:'Arial,sans-serif',padding:'clamp(16px,4vw,42px)'}}>
    <div style={{maxWidth:1100,margin:'0 auto'}}>
      <header style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,marginBottom:28}}><div><div style={{color:'#39d5a0',fontSize:12,fontWeight:800,letterSpacing:2}}>CAT CPN TV · PRODUCTION</div><h1 style={{fontSize:'clamp(28px,5vw,42px)',margin:'8px 0'}}>Video Studio</h1><p style={{color:'#a9bdb3',margin:0}}>Prepare station video assets from your phone.</p></div>{user&&<button onClick={logout} style={btn}><LogOut size={16}/> Sign out</button>}</header>
      {checking?<p>Checking administrator access…</p>:!user?<section style={panel}><LockKeyhole size={28} color="#39d5a0"/><h2>Administrator sign in</h2><p style={muted}>Use your existing CAT CPN TV administrator account. No separate Studio password is created.</p><form onSubmit={login} style={{display:'grid',gap:12,maxWidth:420}}><label>Email<input style={field} type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Password<input style={field} type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required/></label><button style={btn} type="submit">Sign in securely</button></form>{error&&<p style={{color:'#ff9d9d'}}>{error}</p>}</section>:<div style={{display:'grid',gridTemplateColumns:'minmax(0,1.4fr) minmax(260px,.8fr)',gap:18}}>
        <section style={panel}><h2 style={h2}><Link2 size={19}/> Find a video by link</h2><p style={muted}>Paste a supported public video URL or a direct MP4/WebM link. Platform links can be previewed; they are not automatically downloadable or editable.</p><div style={{display:'flex',gap:8,flexWrap:'wrap'}}><input style={{...field,flex:1,minWidth:180}} value={url} onChange={e=>{setUrl(e.target.value);setLocalUrl('');setFileName('');setError('');}} placeholder="Paste YouTube, Vimeo or direct video URL"/><button style={btn} onClick={()=>{if(!getEmbed(url))setError('Enter a valid HTTPS video link.');else setNotice('Link checked. Preview availability depends on the source platform.');}}>Load link</button></div>
          <h2 style={{...h2,marginTop:26}}><Upload size={19}/> Upload an authorized video</h2><label style={{...btn,display:'inline-flex',cursor:'pointer'}}><Upload size={16}/> Choose video from phone<input type="file" accept="video/*" hidden onChange={e=>chooseVideo(e.target.files?.[0])}/></label>{fileName&&<p style={muted}>Selected: {fileName}</p>}
          <div style={{marginTop:18,background:'#020605',borderRadius:12,aspectRatio:'16/9',display:'grid',placeItems:'center',overflow:'hidden',position:'relative'}}>{previewUrl?<video ref={videoRef} src={previewUrl} controls playsInline style={{width:'100%',height:'100%',objectFit:'contain',transform:'rotate('+rotation+'deg)'}}/>:media?.type==='embed'?<iframe title="Video preview" src={media.url} allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowFullScreen style={{width:'100%',height:'100%',border:0}}/>:media?.type==='link'?<div style={{padding:20,textAlign:'center'}}><AlertCircle color="#39d5a0"/><p>This link is not a recognized embeddable video or direct media file.</p><a href={media.url} target="_blank" rel="noreferrer" style={{color:'#39d5a0'}}>Open original source</a></div>:<div style={{textAlign:'center',color:'#9fb5aa'}}><Film size={36}/><p>Video preview appears here</p></div>}
          {previewUrl&&logoUrl&&watermark&&<img src={logoUrl} alt="Station watermark preview" style={{position:'absolute',right:16,bottom:16,width:90,maxHeight:55,objectFit:'contain',pointerEvents:'none'}}/>}</div>
          {previewUrl&&<div style={{marginTop:18}}><h3 style={h2}><Scissors size={18}/> Edit preview</h3><p style={muted}>Set an in/out range for planning. These controls preview your edit; export rendering is not yet enabled.</p><label style={{display:'block',margin:'12px 0'}}>In point: {start}%<input type="range" min="0" max={Math.max(0,end-1)} value={start} onChange={e=>{const n=Number(e.target.value);setStart(n);seekTo(n);}} style={{width:'100%'}}/></label><label style={{display:'block',margin:'12px 0'}}>Out point: {end}%<input type="range" min={Math.min(100,start+1)} max="100" value={end} onChange={e=>setEnd(Number(e.target.value))} style={{width:'100%'}}/></label><div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button style={btn} onClick={()=>setRotation(r=>(r+90)%360)}><RotateCw size={16}/> Rotate preview</button><button style={btn} onClick={()=>{setStart(0);setEnd(100);setRotation(0);}}>Reset edit</button></div></div>}
          {error&&<p style={{color:'#ff9d9d'}}>{error}</p>}{notice&&<p style={{color:'#74e3b6'}}>{notice}</p>}
        </section>
        <aside style={{display:'grid',alignContent:'start',gap:18}}><section style={panel}><h2 style={h2}><ImagePlus size={18}/> Station logo library</h2><p style={muted}>Choose a ready-made CAT CPN TV logo below. Your selection appears as a watermark on the video preview.</p><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(105px,1fr))',gap:9,marginTop:14}}>{stationLogos.map(item=><button key={item.src} type="button" onClick={()=>{if(logoUrl.startsWith('blob:'))URL.revokeObjectURL(logoUrl);setLogoUrl(item.src);setLogo(item.label);setSelectedLogo(item.src);}} aria-pressed={selectedLogo===item.src} style={{background:selectedLogo===item.src?'#174b35':'#07110e',border:selectedLogo===item.src?'2px solid #39d5a0':'1px solid #315343',borderRadius:10,padding:10,color:'#eef7f2',cursor:'pointer',textAlign:'center'}}><span style={{height:76,display:'grid',placeItems:'center'}}><img src={item.src} alt={item.label} style={{maxWidth:'100%',maxHeight:68,objectFit:'contain'}}/></span><strong style={{display:'block',fontSize:12,marginTop:5}}>{item.label}</strong><small style={{display:'block',fontSize:10,color:'#a9bdb3',marginTop:3}}>{item.detail}</small></button>)}</div><div style={{marginTop:14}}><label style={{...btn,display:'inline-flex',cursor:'pointer'}}>Upload another logo<input type="file" accept="image/*" hidden onChange={e=>chooseLogo(e.target.files?.[0])}/></label>{logo&&<p style={muted}>Selected: {logo}</p>}</div><label style={{display:'flex',gap:8,alignItems:'center',marginTop:14}}><input type="checkbox" checked={watermark} onChange={e=>setWatermark(e.target.checked)}/> Show watermark in preview</label></section><section style={panel}><h2 style={h2}>Editing notes</h2><ul style={{...muted,lineHeight:1.8,paddingLeft:18}}><li>Use only videos you own or are authorized to edit.</li><li>YouTube/Vimeo watch links are preview-only here.</li><li>Upload a permitted source file to work with local preview controls.</li><li>Export, captions and rendered trimming require the next editing-engine integration.</li></ul></section></aside>
      </div>}
      <footer style={{...muted,marginTop:28,borderTop:'1px solid #1d342b',paddingTop:16}}>CAT CPN TV · Private administrator workspace</footer>
    </div>
  </main>;
}
const panel:CSSProperties={background:'#0d1c16',border:'1px solid #203b2f',borderRadius:16,padding:'clamp(16px,3vw,24px)'};
const field:CSSProperties={display:'block',width:'100%',boxSizing:'border-box',padding:12,marginTop:6,borderRadius:8,border:'1px solid #315343',background:'#07110e',color:'#eef7f2'};
const btn:CSSProperties={display:'inline-flex',alignItems:'center',justifyContent:'center',gap:8,padding:'11px 14px',borderRadius:9,border:'1px solid #267a59',background:'#123d2b',color:'#eafff5',fontWeight:700,cursor:'pointer'};
const muted:CSSProperties={color:'#a9bdb3',fontSize:14,lineHeight:1.55};
const h2:CSSProperties={display:'flex',alignItems:'center',gap:9,fontSize:18};
