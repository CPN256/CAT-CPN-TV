import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, Play, X, Film, Clock3 } from 'lucide-react';
import Hls from 'hls.js';

type Recording = {
  _id?: string;
  title: string;
  category: string;
  description?: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  scheduledAt?: string | null;
  publishedAt?: string;
};

const API = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || '';

function publicHttpsUrl(value?: string | null) {
  if (!value) return '';
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.toString() : '';
  } catch {
    return '';
  }
}

function youtubeEmbedUrl(value?: string) {
  const safe = publicHttpsUrl(value);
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
  } catch {
    return '';
  }
}

function publishedDate(value?: string | null) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date);
}

export default function CatchUpLibrary() {
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('ALL');
  const [selected, setSelected] = useState<Recording | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    let active = true;
    fetch(API + '/api/videos')
      .then(response => {
        if (!response.ok) throw new Error('The recording library is temporarily unavailable.');
        return response.json();
      })
      .then((data: { items?: Recording[] }) => {
        if (!active) return;
        const valid = Array.isArray(data.items)
          ? data.items.filter(item => item && item.title && publicHttpsUrl(item.videoUrl))
          : [];
        setRecordings(valid);
        setError('');
      })
      .catch(() => {
        if (active) setError('We could not load recordings right now. Please try again later.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    const source = publicHttpsUrl(selected?.videoUrl);
    if (!video || !source || youtubeEmbedUrl(source)) return;
    let hls: Hls | undefined;
    if (source.toLowerCase().includes('.m3u8') && Hls.isSupported()) {
      hls = new Hls();
      hls.loadSource(source);
      hls.attachMedia(video);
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

  const categories = useMemo(() => ['ALL', ...Array.from(new Set(recordings.map(item => item.category.trim()).filter(Boolean))).sort()], [recordings]);
  const filtered = useMemo(() => recordings.filter(item =>
    (category === 'ALL' || item.category === category) &&
    (item.title + ' ' + item.category + ' ' + (item.description || '')).toLowerCase().includes(query.trim().toLowerCase())
  ), [recordings, category, query]);

  return <section className="catchup-section section" id="catch-up">
    <div className="section-heading catchup-heading">
      <div>
        <div className="eyebrow"><span className="eyebrow-line"/> WATCH WHEN YOU WANT</div>
        <h2>Catch-up <em>TV</em></h2>
        <p className="catchup-intro">Missed a programme? Explore published CAT CPN TV recordings and watch on your time.</p>
      </div>
      <span className="catchup-count"><Film size={16}/> {recordings.length} {recordings.length === 1 ? 'recording' : 'recordings'}</span>
    </div>

    <div className="catchup-tools">
      <label className="catchup-search"><Search size={17}/><input aria-label="Search recordings" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search programmes, topics or categories"/></label>
      <div className="catchup-filters" aria-label="Filter recordings by category">
        {categories.map(item => <button type="button" key={item} className={category === item ? 'active' : ''} aria-pressed={category === item} onClick={() => setCategory(item)}>{item === 'ALL' ? 'All programmes' : item}</button>)}
      </div>
    </div>

    {loading ? <div className="catchup-state"><span className="catchup-spinner"/> Loading the recording library…</div>
      : error ? <div className="catchup-state" role="status">{error}</div>
      : filtered.length ? <div className="catchup-grid">
        {filtered.map((item, index) => <article className="catchup-card" key={item._id || item.videoUrl || item.title + index}>
          <button type="button" className="catchup-thumb" onClick={() => setSelected(item)} aria-label={'Watch ' + item.title}>
            {publicHttpsUrl(item.thumbnailUrl) ? <img src={publicHttpsUrl(item.thumbnailUrl)} alt="" loading="lazy"/> : <span className="catchup-placeholder"><Film size={35}/><b>CAT CPN TV</b></span>}
            <span className="catchup-play"><Play size={19} fill="currentColor"/></span>
            <span className="catchup-watch-label">WATCH</span>
          </button>
          <div className="catchup-card-copy">
            <div className="catchup-card-meta"><span>{item.category}</span>{publishedDate(item.publishedAt || item.scheduledAt) && <small><Clock3 size={12}/>{publishedDate(item.publishedAt || item.scheduledAt)}</small>}</div>
            <h3>{item.title}</h3>
            {item.description && <p>{item.description}</p>}
            <button type="button" className="catchup-watch-link" onClick={() => setSelected(item)}><Play size={14} fill="currentColor"/> Watch episode</button>
          </div>
        </article>)}
      </div>
      : <div className="catchup-state"><Film size={25}/><b>{recordings.length ? 'No matching programmes' : 'The library is getting ready'}</b><span>{recordings.length ? 'Try another search or category.' : 'Recorded programmes will appear here after the station publishes them.'}</span></div>
    }

    {selected && <div className="catchup-player-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setSelected(null); }}>
      <section className="catchup-player-dialog" role="dialog" aria-modal="true" aria-labelledby="catchup-player-title">
        <div className="catchup-player-head"><div><span className="muted-label">CAT CPN TV · CATCH-UP</span><h3 id="catchup-player-title">{selected.title}</h3></div><button type="button" onClick={() => setSelected(null)} aria-label="Close player"><X size={21}/></button></div>
        {youtubeEmbedUrl(selected.videoUrl) ? <div className="catchup-video-frame"><iframe src={youtubeEmbedUrl(selected.videoUrl)} title={selected.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen/></div>
          : <div className="catchup-video-frame"><video ref={videoRef} controls playsInline autoPlay aria-label={selected.title}>Your browser does not support video playback.</video></div>}
        {selected.description && <p className="catchup-player-description">{selected.description}</p>}
      </section>
    </div>}
  </section>;
}
