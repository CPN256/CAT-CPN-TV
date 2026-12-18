import { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Film, X } from 'lucide-react';
import Hls from 'hls.js';

type ShortVideo = {
  _id?: string;
  contentType?: string;
  title: string;
  category: string;
  description?: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  createdAt?: string;
};

const API = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || '';

function safeUrl(value?: string) {
  if (!value) return '';
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.toString() : '';
  } catch { return ''; }
}

function youtubeEmbed(value?: string) {
  const safe = safeUrl(value);
  if (!safe) return '';
  try {
    const url = new URL(safe);
    const host = url.hostname.toLowerCase().replace(/^www\\./, '');
    const parts = url.pathname.split('/').filter(Boolean);
    let id = host === 'youtu.be' ? (parts[0] || '') : (url.searchParams.get('v') || '');
    if (!id && ['embed', 'live', 'shorts'].includes(parts[0] || '')) id = parts[1] || '';
    return /^[A-Za-z0-9_-]{11}$/.test(id) ? 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1' : '';
  } catch { return ''; }
}

export default function ShortVideos() {
  const [items, setItems] = useState<ShortVideo[]>([]);
  const [selected, setSelected] = useState<ShortVideo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    let active = true;
    fetch(API + '/api/videos')
      .then(response => { if (!response.ok) throw new Error('Short videos are temporarily unavailable.'); return response.json(); })
      .then((data: { items?: ShortVideo[] }) => {
        if (!active) return;
        const shorts = Array.isArray(data.items)
          ? data.items.filter(item => item && item.contentType === 'short' && safeUrl(item.videoUrl)).slice(0, 12)
          : [];
        setItems(shorts);
      })
      .catch(() => { if (active) setError('Short videos could not be loaded. Please try again later.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    const source = safeUrl(selected?.videoUrl);
    if (!video || !source || youtubeEmbed(source)) return;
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

  useEffect(() => {
    if (!selected) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setSelected(null); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [selected]);

  const selectedEmbed = useMemo(() => youtubeEmbed(selected?.videoUrl), [selected]);

  return <section className="short-videos-section section" id="short-videos">
    <div className="short-videos-heading">
      <div>
        <div className="eyebrow"><span className="eyebrow-line"/> QUICK WATCH · VERTICAL VIDEO</div>
        <h2>CAT CPN <em>Shorts</em></h2>
        <p>Short reports, highlights and quick stories you can play right here.</p>
      </div>
      <span className="short-videos-count">{items.length} published short videos</span>
    </div>
    {loading ? <div className="short-videos-empty">Loading short videos…</div>
      : error ? <div className="short-videos-empty" role="status">{error}</div>
      : items.length ? <div className="short-videos-grid">
        {items.map((item, index) => <article className="short-video-card" key={item._id || item.videoUrl || item.title + index}>
          <button type="button" className="short-video-thumb" onClick={() => setSelected(item)} aria-label={'Play short video: ' + item.title}>
            {safeUrl(item.thumbnailUrl) ? <img src={safeUrl(item.thumbnailUrl)} alt="" loading="lazy"/> : <span className="short-video-placeholder"><Film size={34}/><b>CAT CPN TV</b></span>}
            <span className="short-video-play"><span><Play size={19} fill="currentColor"/></span></span>
          </button>
          <div className="short-video-copy"><small>{item.category}</small><h3>{item.title}</h3></div>
        </article>)}
      </div>
      : <div className="short-videos-empty">No short videos have been published yet. Station editors can add one from Admin → Add programme → Content type → Short video, then publish it.</div>}
    {selected && <div className="short-video-player-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setSelected(null); }}>
      <section className="short-video-player-dialog" role="dialog" aria-modal="true" aria-label={selected.title}>
        <div className="short-video-player-head"><div><span className="muted-label">CAT CPN TV · SHORTS</span><h3>{selected.title}</h3></div><button type="button" onClick={() => setSelected(null)} aria-label="Close short video"><X size={20}/></button></div>
        <div className="short-video-player-frame">
          {selectedEmbed ? <iframe src={selectedEmbed} title={selected.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen/> : <video ref={videoRef} controls playsInline autoPlay poster={safeUrl(selected.thumbnailUrl) || undefined} aria-label={selected.title}>Your browser does not support video playback.</video>}
        </div>
        {selected.description && <p className="short-video-player-description">{selected.description}</p>}
      </section>
    </div>}
  </section>;
}
