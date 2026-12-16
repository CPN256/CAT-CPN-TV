import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Trophy, Newspaper, CalendarDays, Tv2, RefreshCw } from 'lucide-react';

type SportsStory = { _id: string; title: string; category: string; summary: string; content: string; imageUrl?: string; publishedAt?: string };
type SportsProgramme = { _id?: string; contentType?: 'programme' | 'movie' | 'documentary'; title: string; category: string; description?: string; scheduledAt?: string | null; thumbnailUrl?: string; videoUrl?: string };
const API = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || '';

function imageUrl(value?: string) {
  if (!value) return '';
  try { const url = new URL(value); return url.protocol === 'https:' ? url.toString() : ''; } catch { return ''; }
}

export default function SportsDesk() {
  const [stories, setStories] = useState<SportsStory[]>([]);
  const [programmes, setProgrammes] = useState<SportsProgramme[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<SportsStory | null>(null);

  const load = () => {
    setLoading(true);
    setError('');
    Promise.all([
      fetch(API + '/api/news').then(response => { if (!response.ok) throw new Error('News service unavailable'); return response.json(); }),
      fetch(API + '/api/videos').then(response => { if (!response.ok) throw new Error('Programme service unavailable'); return response.json(); })
    ]).then(([newsData, videoData]) => {
      setStories((Array.isArray(newsData.items) ? newsData.items : []).filter((item: SportsStory) => item.category?.toLowerCase() === 'sports'));
      setProgrammes((Array.isArray(videoData.items) ? videoData.items : []).filter((item: SportsProgramme) => item.category?.toLowerCase() === 'sports' && (!item.contentType || item.contentType === 'programme')));
    }).catch(() => setError('The sports desk is temporarily unavailable. Please try again.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const sortedStories = useMemo(() => [...stories].sort((a, b) => new Date(b.publishedAt || 0).getTime() - new Date(a.publishedAt || 0).getTime()), [stories]);

  return <main className="section-page sports-page" style={{ minHeight: '100vh', background: '#f5f5f3', color: '#111', fontFamily: 'inherit' }}>
    <header style={{ background: '#090a0d', color: '#fff', padding: '22px clamp(18px,5vw,64px) 54px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <a href="/" style={{ display: 'inline-flex', gap: 8, alignItems: 'center', color: '#d2d2d2', textDecoration: 'none', marginBottom: 42 }}><ArrowLeft size={17}/> CAT CPN TV</a>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#bdbdbd', fontSize: 12, fontWeight: 800, letterSpacing: 2 }}><Trophy size={18}/> CAT CPN TV · SPORTS DESK</div>
        <h1 style={{ fontSize: 'clamp(42px,8vw,82px)', lineHeight: 0.98, letterSpacing: '-3px', margin: '18px 0' }}>The world<br/><span style={{ color: '#bdbdbd' }}>of sport.</span></h1>
        <p style={{ maxWidth: 640, color: '#c4c5c8', lineHeight: 1.7, fontSize: 16 }}>Sports reporting, programme highlights and stories from across the sporting world — brought together by CAT CPN TV.</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 24 }}>
          <a href="/guide" style={{ background: '#fff', color: '#111', padding: '12px 17px', borderRadius: 6, fontWeight: 800, textDecoration: 'none', display: 'inline-flex', gap: 8, alignItems: 'center' }}><CalendarDays size={16}/> TV Guide</a>
          <a href="/reporter" style={{ border: '1px solid #777', color: '#fff', padding: '12px 17px', borderRadius: 6, fontWeight: 700, textDecoration: 'none' }}>Submit a sports story</a>
        </div>
      </div>
    </header>

    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '36px clamp(18px,5vw,64px) 70px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <div><div style={{ color: '#666', fontSize: 11, letterSpacing: 2, fontWeight: 800 }}>LATEST REPORTING</div><h2 style={{ fontSize: 30, margin: '7px 0' }}>Sports headlines</h2></div>
        <button onClick={load} type="button" disabled={loading} aria-label="Refresh sports stories" style={{ border: '1px solid #ccc', background: '#fff', borderRadius: 7, padding: 10, display: 'inline-flex', gap: 8, alignItems: 'center' }}><RefreshCw size={16}/> Refresh</button>
      </div>
      {loading ? <p>Loading sports coverage…</p> : error ? <p role="status">{error}</p> : sortedStories.length ? <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,290px),1fr))', gap: 20 }}>
        {sortedStories.map(story => <article key={story._id} style={{ background: '#fff', border: '1px solid #e2e2df', borderRadius: 10, overflow: 'hidden' }}>
          {imageUrl(story.imageUrl) ? <img src={imageUrl(story.imageUrl)} alt="" loading="lazy" style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover' }}/> : <div style={{ aspectRatio: '16/9', display: 'grid', placeItems: 'center', background: '#e8e8e5' }}><Trophy size={38} color="#777"/></div>}
          <div style={{ padding: 18 }}><div style={{ color: '#666', fontSize: 11, fontWeight: 800, letterSpacing: 1 }}>SPORTS {story.publishedAt ? ' · ' + new Date(story.publishedAt).toLocaleDateString() : ''}</div><h3 style={{ fontSize: 21, lineHeight: 1.25, margin: '10px 0' }}>{story.title}</h3><p style={{ color: '#555', lineHeight: 1.6 }}>{story.summary}</p><button type="button" onClick={() => setSelected(story)} style={{ border: 0, background: 'transparent', padding: 0, fontWeight: 800, cursor: 'pointer' }}>Read report →</button></div>
        </article>)}
      </div> : <div style={{ background: '#fff', border: '1px dashed #ccc', borderRadius: 10, padding: 32, textAlign: 'center' }}><Newspaper size={30} color="#777"/><h3>No sports reports published yet</h3><p style={{ color: '#666' }}>New stories approved by the CAT CPN TV newsroom will appear here.</p></div>}

      <section style={{ marginTop: 52 }}>
        <div style={{ color: '#666', fontSize: 11, letterSpacing: 2, fontWeight: 800 }}>WATCH ON CAT CPN TV</div><h2 style={{ fontSize: 30, margin: '7px 0 20px' }}>Sports programmes</h2>
        {programmes.length ? <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,260px),1fr))', gap: 16 }}>
          {programmes.map((item, index) => <article key={item._id || item.title + index} style={{ background: '#fff', border: '1px solid #e2e2df', borderRadius: 10, padding: 18 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', color: '#666' }}><Tv2 size={18}/><span style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1 }}>SPORTS PROGRAMME</span></div><h3 style={{ fontSize: 20 }}>{item.title}</h3><p style={{ color: '#555', lineHeight: 1.6 }}>{item.description || 'A CAT CPN TV sports programme.'}</p>{item.scheduledAt && <p style={{ color: '#666', fontSize: 13 }}>{new Date(item.scheduledAt).toLocaleString()}</p>}<a href="/vod" style={{ color: '#111', fontWeight: 800 }}>Explore On Demand →</a>
          </article>)}
        </div> : <p style={{ color: '#666' }}>Sports programmes will appear here when they are published in the station content manager.</p>}
      </section>
      <p style={{ color: '#777', fontSize: 12, lineHeight: 1.6, marginTop: 36 }}>Scores, fixtures and breaking sports updates are not generated automatically here. Published reports should be checked by the newsroom and include reliable sources where appropriate.</p>
    </div>

    {selected && <div role="dialog" aria-modal="true" aria-label={selected.title} onMouseDown={event => { if (event.target === event.currentTarget) setSelected(null); }} style={{ position: 'fixed', inset: 0, zIndex: 1000, background: '#000b', display: 'grid', placeItems: 'center', padding: 16 }}>
      <article style={{ width: 'min(760px,100%)', maxHeight: '90vh', overflow: 'auto', background: '#fff', color: '#111', borderRadius: 10, padding: 'clamp(18px,4vw,32px)' }}>
        <button type="button" onClick={() => setSelected(null)} style={{ float: 'right', border: '1px solid #ccc', borderRadius: 6, padding: '7px 12px', background: '#fff' }}>Close</button><div style={{ color: '#666', fontSize: 11, fontWeight: 800, letterSpacing: 1 }}>CAT CPN TV · SPORTS</div><h2 style={{ fontSize: 30, lineHeight: 1.2 }}>{selected.title}</h2><p style={{ color: '#666' }}>{selected.publishedAt ? new Date(selected.publishedAt).toLocaleDateString() : ''}</p><div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.75 }}>{selected.content}</div>
      </article>
    </div>}
  </main>;
}
