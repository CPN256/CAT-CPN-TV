import { useEffect, useState } from 'react';
import { Play, Film, X } from 'lucide-react';
import UniversalVideoPlayer from './UniversalVideoPlayer';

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

const API = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || 'https://cat-cpntv-api.vercel.app';

function safeUrl(value?: string) {
  if (!value) return '';
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' ? url.toString() : '';
  } catch { return ''; }
}

export default function ShortVideos() {
  const [items, setItems] = useState<ShortVideo[]>([]);
  const [selected, setSelected] = useState<ShortVideo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
    if (!selected) return;
    if (selected._id) void fetch(API + '/api/analytics/view', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contentType: 'short', contentId: selected._id, title: selected.title }) }).catch(() => undefined);
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setSelected(null); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [selected]);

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
            {safeUrl(item.thumbnailUrl) ? <img src={safeUrl(item.thumbnailUrl)} alt="" loading="lazy" onError={event => { event.currentTarget.style.display = 'none'; }}/> : <span className="short-video-placeholder"><Film size={34}/><b>CAT CPN TV</b></span>}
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
          <UniversalVideoPlayer url={selected.videoUrl} title={selected.title} poster={selected.thumbnailUrl} autoPlay aspectRatio="9 / 16" style={{ maxHeight: '72vh' }} />
        </div>
        {selected.description && <p className="short-video-player-description">{selected.description}</p>}
      </section>
    </div>}
  </section>;
}
