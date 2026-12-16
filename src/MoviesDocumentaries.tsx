import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Film, Play, Search, X, Tv2 } from 'lucide-react';
import Hls from 'hls.js';

type Episode = {
  _id?: string;
  contentType?: 'programme' | 'movie' | 'documentary';
  title: string;
  category: string;
  description?: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  scheduledAt?: string | null;
  createdAt?: string;
  seriesTitle?: string;
  seasonNumber?: number;
  episodeNumber?: number;
};

const API = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || '';

function safeHttps(value?: string | null) {
  if (!value) return '';
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.toString() : '';
  } catch { return ''; }
}

function youtubeEmbed(value?: string) {
  const safe = safeHttps(value);
  if (!safe) return '';
  try {
    const url = new URL(safe);
    const host = url.hostname.toLowerCase();
    let id = '';
    if (host === 'youtu.be') id = url.pathname.split('/').filter(Boolean)[0] || '';
    else if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(host)) {
      id = url.searchParams.get('v') || url.pathname.match(/^\/(?:embed|live|shorts)\/([\w-]{11})/)?.[1] || '';
    }
    return /^[\w-]{11}$/.test(id) ? 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1' : '';
  } catch { return ''; }
}

export default function MoviesDocumentaries() {
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('ALL');
  const [selected, setSelected] = useState<Episode | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    let active = true;
    fetch(API + '/api/videos')
      .then(response => { if (!response.ok) throw new Error('The on-demand library is temporarily unavailable.'); return response.json(); })
      .then((data: { items?: Episode[] }) => {
        if (!active) return;
        const available = Array.isArray(data.items) ? data.items.filter(item => item && typeof item.title === 'string' && ['movie', 'documentary'].includes(item.contentType || '') && safeHttps(item.videoUrl)) : [];
        setEpisodes(available);
      })
      .catch(() => { if (active) setError('We could not load the collection right now. Please try again later.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    const source = safeHttps(selected?.videoUrl);
    if (!video || !source || youtubeEmbed(source)) return;
    let hls: Hls | undefined;
    if (source.toLowerCase().includes('.m3u8') && Hls.isSupported()) {
      hls = new Hls();
      hls.loadSource(source);
      hls.attachMedia(video);
    } else if (source.toLowerCase().includes('.m3u8') && video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = source;
    } else {
      video.src = source;
    }
    return () => {
      hls?.destroy();
      video.pause();
      video.removeAttribute('src');
      video.load();
    };
  }, [selected]);

  useEffect(() => {
    if (!selected) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setSelected(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  const categories = useMemo(() => ['ALL', ...Array.from(new Set(episodes.map(item => item.category).filter(Boolean))).sort()], [episodes]);
  const filtered = useMemo(() => episodes.filter(item =>
    (category === 'ALL' || item.category === category) &&
    (item.title + ' ' + item.category + ' ' + (item.description || '')).toLowerCase().includes(query.trim().toLowerCase())
  ), [episodes, category, query]);
  const seriesGroups = useMemo(() => {
    const groups = new Map<string, Episode[]>();
    for (const episode of filtered) {
      const name = episode.seriesTitle?.trim() || 'Featured collection';
      groups.set(name, [...(groups.get(name) || []), episode]);
    }
    return Array.from(groups.entries()).map(([name, items]) => ({
      name,
      episodes: items.sort((a, b) => (a.seasonNumber || 1) - (b.seasonNumber || 1) || (a.episodeNumber || 1) - (b.episodeNumber || 1))
    }));
  }, [filtered]);

  return <main className="section-page movies-page" style={{ minHeight: '100vh', background: '#090a0d', color: '#f7f7f7', padding: '22px clamp(16px,4vw,56px) 64px', fontFamily: 'inherit' }}>
    <div style={{ maxWidth: 1240, margin: '0 auto' }}>
      <a href="/" style={{ display: 'inline-flex', gap: 8, alignItems: 'center', color: '#c7c7c7', textDecoration: 'none', marginBottom: 28 }}><ArrowLeft size={17}/> Back to CAT CPN TV</a>
      <header style={{ borderBottom: '1px solid #303238', paddingBottom: 26, marginBottom: 26 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#b8b8b8', fontSize: 12, letterSpacing: 2, fontWeight: 800 }}><Tv2 size={17}/> CAT CPN TV · FILM COLLECTION</div>
        <h1 style={{ fontSize: 'clamp(34px,6vw,62px)', lineHeight: 1.05, margin: '14px 0 10px', letterSpacing: '-1.8px' }}>Movies <span style={{ color: '#bdbdbd' }}>& Documentaries</span></h1>
        <p style={{ maxWidth: 680, color: '#b8bbc2', lineHeight: 1.7, margin: 0 }}>Explore selected movies and documentaries from CAT CPN TV. Choose a title to watch it here.</p>
      </header>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
        <label style={{ flex: '1 1 260px', maxWidth: 480, display: 'flex', gap: 10, alignItems: 'center', padding: '12px 14px', border: '1px solid #34363c', borderRadius: 9, background: '#14161b' }}><Search size={17} color="#aeb0b6"/><input aria-label="Search movies and documentaries" placeholder="Search titles or topics" value={query} onChange={event => setQuery(event.target.value)} style={{ width: '100%', background: 'transparent', border: 0, outline: 0, color: 'white', fontSize: 14 }}/></label>
        <span style={{ color: '#aeb0b6', fontSize: 13 }}>{episodes.length} available {episodes.length === 1 ? 'title' : 'titles'}</span>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 26 }}>
        {categories.map(item => <button key={item} type="button" onClick={() => setCategory(item)} aria-pressed={category === item} style={{ border: category === item ? '1px solid #f1f1f1' : '1px solid #3a3c42', background: category === item ? '#f1f1f1' : '#15171c', color: category === item ? '#111' : '#d7d7d7', borderRadius: 99, padding: '8px 14px', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>{item === 'ALL' ? 'All genres' : item}</button>)}
      </div>

      {loading ? <p style={{ color: '#b8bbc2', padding: '30px 0' }}>Loading the film collection…</p>
        : error ? <p role="status" style={{ color: '#f2b5b5', padding: '30px 0' }}>{error}</p>
        : filtered.length ? <div style={{ display: 'grid', gap: 34 }}>
          {seriesGroups.map(group => <section key={group.name}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, marginBottom: 15, borderBottom: '1px solid #303238', paddingBottom: 10 }}>
              <h2 style={{ margin: 0, fontSize: 24 }}>{group.name}</h2>
              <span style={{ color: '#aeb0b6', fontSize: 12 }}>{group.episodes.length} {group.episodes.length === 1 ? 'title' : 'titles'}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(min(100%,260px),1fr))', gap: 20 }}>
              {group.episodes.map((item, index) => <article key={item._id || item.videoUrl || item.title + index} style={{ overflow: 'hidden', border: '1px solid #2e3036', borderRadius: 12, background: '#13151a' }}>
                <button type="button" onClick={() => setSelected(item)} aria-label={'Watch ' + item.title} style={{ width: '100%', display: 'block', position: 'relative', aspectRatio: '16 / 9', padding: 0, border: 0, background: '#24262c', cursor: 'pointer', overflow: 'hidden' }}>
                  {safeHttps(item.thumbnailUrl) ? <img src={safeHttps(item.thumbnailUrl)} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }}/> : <div className={'film-art-fallback ' + (item.contentType === 'documentary' ? 'is-documentary' : 'is-movie')}><Film size={34}/><span>{item.contentType === 'documentary' ? 'DOCUMENTARY' : 'FEATURE FILM'}</span><b>{item.category}</b></div>}
                  <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}><span style={{ display: 'grid', placeItems: 'center', width: 52, height: 52, borderRadius: 99, background: '#ffffffed', color: '#111' }}><Play size={22} fill="currentColor"/></span></span>
                </button>
                <div style={{ padding: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, color: '#b8bbc2', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 }}><span>{item.contentType === 'documentary' ? 'DOCUMENTARY' : 'MOVIE'}</span><span>{item.category}</span></div>
                  <h3 style={{ fontSize: 19, lineHeight: 1.3, margin: '10px 0 7px' }}>{item.title}</h3>
                  {item.description && <p style={{ color: '#b8bbc2', fontSize: 13, lineHeight: 1.6, margin: '0 0 14px' }}>{item.description}</p>}
                  <button type="button" onClick={() => setSelected(item)} style={{ border: 0, borderRadius: 6, background: '#f1f1f1', color: '#111', padding: '9px 13px', fontWeight: 800, fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 7, cursor: 'pointer' }}><Play size={13} fill="currentColor"/> WATCH NOW</button>
                </div>
              </article>)}
            </div>
          </section>)}
        </div> : <div style={{ textAlign: 'center', padding: '64px 20px', border: '1px dashed #3b3d43', borderRadius: 12, color: '#b8bbc2' }}><Film size={34}/><h2 style={{ color: '#f7f7f7' }}>{episodes.length ? 'No matching titles' : 'The collection is getting ready'}</h2><p>{episodes.length ? 'Try another search or category.' : 'Published movies and documentaries with a video link will appear here.'}</p></div>}
    </div>

    {selected && <div role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setSelected(null); }} style={{ position: 'fixed', inset: 0, zIndex: 1000, background: '#000e', display: 'grid', placeItems: 'center', padding: 16 }}>
      <section role="dialog" aria-modal="true" aria-labelledby="vod-player-title" style={{ width: 'min(100%,980px)', maxHeight: '94vh', overflow: 'auto', border: '1px solid #45474d', borderRadius: 12, background: '#111318', padding: 16 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 14, marginBottom: 14 }}><div><span style={{ color: '#b8bbc2', fontSize: 11, letterSpacing: 1.4 }}>NOW PLAYING · CAT CPN TV</span><h2 id="vod-player-title" style={{ margin: '5px 0 0', fontSize: 22 }}>{selected.title}</h2></div><button type="button" onClick={() => setSelected(null)} aria-label="Close player" style={{ border: 0, background: '#282a30', color: 'white', borderRadius: 7, padding: 9, cursor: 'pointer' }}><X size={20}/></button></div>
        {youtubeEmbed(selected.videoUrl) ? <div style={{ aspectRatio: '16 / 9', background: '#000' }}><iframe src={youtubeEmbed(selected.videoUrl)} title={selected.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen style={{ width: '100%', height: '100%', border: 0 }}/></div> : <video ref={videoRef} controls playsInline autoPlay aria-label={selected.title} style={{ display: 'block', width: '100%', maxHeight: '65vh', background: '#000' }}>Your browser does not support video playback.</video>}
        {selected.description && <p style={{ color: '#c2c4ca', lineHeight: 1.65 }}>{selected.description}</p>}
      </section>
    </div>}
  </main>;
}
