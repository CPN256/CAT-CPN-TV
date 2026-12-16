import { useEffect, useState } from 'react';
import { ArrowLeft, Copy, Download, MonitorPlay, ShieldCheck } from 'lucide-react';

type Preset = 'WORLD NEWS' | 'SPORTS UPDATE' | 'PROGRAMME TITLE' | 'WEATHER' | 'STANDBY';
const presets: Preset[] = ['WORLD NEWS', 'SPORTS UPDATE', 'PROGRAMME TITLE', 'WEATHER', 'STANDBY'];
const fieldStyle = { width: '100%', padding: '12px 13px', border: '1px solid #d5d9df', borderRadius: 9, background: '#fff', color: '#111827', font: 'inherit', boxSizing: 'border-box' as const };
const labelStyle = { display: 'grid', gap: 6, color: '#374151', fontSize: 13, fontWeight: 650 as const };

export default function GraphicsStudio() {
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [preset, setPreset] = useState<Preset>('WORLD NEWS');
  const [headline, setHeadline] = useState('Your headline goes here');
  const [subheadline, setSubheadline] = useState('Add a short supporting line');
  const [presenter, setPresenter] = useState('CAT CPN TV NEWS');
  const [role, setRole] = useState('PRESENTER');
  const [location, setLocation] = useState('UGANDA');
  const [ticker, setTicker] = useState('CAT CPN TV — YOUR WORLD. YOUR STORIES.');
  const [source, setSource] = useState('');
  const [updatedAt, setUpdatedAt] = useState('');
  const [accent, setAccent] = useState('#d71920');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    fetch((import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || '' + '/api/auth/me', { credentials: 'include' })
      .then(response => { if (!response.ok) throw new Error('Sign in required'); return response.json(); })
      .then(data => setAuthorized(['admin', 'editor', 'producer'].includes(data.user?.role)))
      .catch(() => setAuthorized(false));
    return null;
  }, []);

  const safeText = (value: string) => value.replace(/[<>&"']/g, char => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[char] || char));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><rect width="1920" height="1080" fill="transparent"/><rect x="80" y="790" width="1760" height="190" rx="8" fill="#080b12" opacity=".94"/><rect x="80" y="790" width="18" height="190" fill="${accent}"/><text x="130" y="845" fill="${accent}" font-family="Arial" font-size="27" font-weight="700">${safeText(preset)}</text><text x="130" y="905" fill="#fff" font-family="Arial" font-size="46" font-weight="700">${safeText(headline)}</text><text x="130" y="950" fill="#d1d5db" font-family="Arial" font-size="25">${safeText(subheadline)}</text><text x="1790" y="845" text-anchor="end" fill="#fff" font-family="Arial" font-size="25">${safeText(location)}</text><rect x="80" y="980" width="1760" height="54" fill="${accent}"/><text x="125" y="1017" fill="#fff" font-family="Arial" font-size="24" font-weight="700">${safeText(ticker)}</text></svg>`;

  async function copyTicker() {
    try { await navigator.clipboard.writeText(ticker); setNotice('Ticker copied.'); }
    catch { setNotice('Copy is unavailable in this browser. Select the ticker text manually.'); }
  }
  function exportGraphic() {
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = 'cat-cpn-tv-broadcast-graphic.svg'; link.click();
    URL.revokeObjectURL(url);
    setNotice('SVG graphic exported.');
  }

  if (authorized === null) return <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#f5f6f8', color: '#111827' }}>Checking station access…</main>;
  if (!authorized) return <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: '#f5f6f8', color: '#111827' }}><section style={{ maxWidth: 430, padding: 28, borderRadius: 16, background: '#fff', textAlign: 'center' }}><ShieldCheck size={34}/><h1>Staff access required</h1><p>Sign in as an administrator, editor or producer to use the Graphics Studio.</p><a href="/admin">Open station sign-in</a></section></main>;

  return <main style={{ minHeight: '100vh', padding: '24px clamp(14px, 3vw, 42px)', background: '#f3f4f6', color: '#111827', fontFamily: 'Arial, sans-serif' }}>
    <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap', marginBottom: 24 }}><div><a href="/admin" style={{ color: '#555', textDecoration: 'none', fontSize: 13 }}><ArrowLeft size={14} style={{ verticalAlign: 'middle' }}/> Station control</a><h1 style={{ margin: '10px 0 4px', fontSize: 30 }}>Graphics Studio</h1><p style={{ margin: 0, color: '#6b7280' }}>Prepare clean, consistent on-air graphics for CAT CPN TV.</p></div><span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 12, color: '#166534' }}><MonitorPlay size={17}/> EDITORIAL WORKSPACE</span></header>
    {notice && <p role="status" style={{ background: '#e8f5e9', padding: 12, borderRadius: 8 }}>{notice}</p>}
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 390px) minmax(0, 1fr)', gap: 22, alignItems: 'start' }}>
      <section style={{ background: '#fff', padding: 20, borderRadius: 14, display: 'grid', gap: 14, boxShadow: '0 4px 20px #1111110a' }}>
        <h2 style={{ margin: 0, fontSize: 18 }}>Graphic controls</h2>
        <label style={labelStyle}>Graphic preset<select style={fieldStyle} value={preset} onChange={e => setPreset(e.target.value as Preset)}>{presets.map(item => <option key={item}>{item}</option>)}</select></label>
        <label style={labelStyle}>Headline<input style={fieldStyle} value={headline} maxLength={100} onChange={e => setHeadline(e.target.value)}/></label>
        <label style={labelStyle}>Supporting line<input style={fieldStyle} value={subheadline} maxLength={130} onChange={e => setSubheadline(e.target.value)}/></label>
        <label style={labelStyle}>Presenter / programme<input style={fieldStyle} value={presenter} maxLength={60} onChange={e => setPresenter(e.target.value)}/></label>
        <label style={labelStyle}>Role / label<input style={fieldStyle} value={role} maxLength={45} onChange={e => setRole(e.target.value)}/></label>
        <label style={labelStyle}>Location<input style={fieldStyle} value={location} maxLength={45} onChange={e => setLocation(e.target.value)}/></label>
        <label style={labelStyle}>Ticker text<input style={fieldStyle} value={ticker} maxLength={180} onChange={e => setTicker(e.target.value)}/></label>
        <label style={labelStyle}>Accent colour<input type="color" value={accent} onChange={e => setAccent(e.target.value)} style={{ ...fieldStyle, height: 46, padding: 4 }}/></label>
        <label style={labelStyle}>Source / verification note<input style={fieldStyle} value={source} maxLength={180} placeholder="Add source for factual claims" onChange={e => setSource(e.target.value)}/></label>
        <label style={labelStyle}>Updated at<input style={fieldStyle} value={updatedAt} maxLength={60} placeholder="e.g. 16 Dec 2026, 14:30 EAT" onChange={e => setUpdatedAt(e.target.value)}/></label>
        <button onClick={exportGraphic} style={{ border: 0, borderRadius: 9, padding: 13, background: '#111827', color: '#fff', fontWeight: 700, cursor: 'pointer' }}><Download size={16} style={{ verticalAlign: 'middle' }}/> Export SVG graphic</button>
        <button onClick={copyTicker} style={{ border: '1px solid #d1d5db', borderRadius: 9, padding: 12, background: '#fff', color: '#111827', cursor: 'pointer' }}><Copy size={15} style={{ verticalAlign: 'middle' }}/> Copy ticker text</button>
        <p style={{ color: '#6b7280', fontSize: 12, lineHeight: 1.5, margin: 0 }}>Only use verified information. For weather, scores and breaking-news claims, confirm the facts and include a reliable source and update time before broadcasting.</p>
      </section>
      <section style={{ minWidth: 0, display: 'grid', gap: 14 }}>
        <div style={{ background: '#111827', color: '#fff', padding: 18, borderRadius: 14 }}><span style={{ fontSize: 11, letterSpacing: 2, color: '#aeb8c7' }}>ON-AIR PREVIEW · SAMPLE GRAPHIC</span><div style={{ marginTop: 16, aspectRatio: '16 / 9', position: 'relative', overflow: 'hidden', borderRadius: 8, background: 'linear-gradient(135deg,#263244,#111827 60%,#30343b)', display: 'flex', alignItems: 'end' }}><div style={{ width: '100%', padding: '4% 5% 3%', background: '#080b12ed', borderLeft: '7px solid ' + accent, boxSizing: 'border-box' }}><div style={{ color: accent, fontSize: 'clamp(10px,1.3vw,17px)', fontWeight: 800, letterSpacing: 2 }}>{preset}</div><div style={{ fontSize: 'clamp(17px,3vw,34px)', fontWeight: 800, margin: '9px 0' }}>{headline}</div><div style={{ color: '#d1d5db', fontSize: 'clamp(11px,1.5vw,18px)' }}>{subheadline}</div><div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginTop: 14, fontSize: 'clamp(9px,1.2vw,14px)' }}><b>{presenter} · {role}</b><b>{location}</b></div></div></div><div style={{ marginTop: 10, background: accent, padding: '8px 12px', fontSize: 13, fontWeight: 700, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{ticker}</div></div>
        <div style={{ background: '#fff', padding: 18, borderRadius: 12 }}><h3 style={{ marginTop: 0 }}>Editorial verification</h3><p style={{ margin: '6px 0' }}><b>Source:</b> {source || 'Not supplied'}</p><p style={{ margin: '6px 0' }}><b>Updated:</b> {updatedAt || 'Not supplied'}</p><p style={{ margin: '12px 0 0', color: '#6b7280', fontSize: 12 }}>The preview is a design sample. It does not go live automatically and does not verify the claims entered.</p></div>
      </section>
    </div>
    <style>{'@media(max-width:850px){main>div{grid-template-columns:1fr!important}}'}</style>
  </main>;
}
