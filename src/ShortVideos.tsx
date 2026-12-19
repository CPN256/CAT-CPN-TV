import { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Film, X, ExternalLink } from 'lucide-react';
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

const API = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || 'https://cat-cpntv-api.vercel.app';

function safeUrl(value?: string) {
  if (!value) return '';
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' ? url.toString() : '';
  } catch { return ''; }
}

function videoEmbed(value?: string): { url: string; provider: string } | null {
  const safe = safeUrl(value);
  if (!safe) return null;
  try {
    const url = new URL(safe);
    const host = url.hostname.toLowerCase().replace(/^www\\./, '');
    const parts = url.pathname.split('/').filter(Boolean);
    const id = (host === 'youtu.be' ? parts[0] : url.searchParams.get('v')) || '';
    const youtubeId = /^[A-Za-z0-9_-]{11}$/.test(id) ? id : (
      ['embed', 'live', 'shorts', 'v'].includes(parts[0] || '') && /^[A-Za-z0-9_-]{11}$/.test(parts[1] || '') ? parts[1] : ''
    );
    if (['youtube.com', 'm.youtube.com', 'youtube-nocookie.com', 'youtu.be'].includes(host) && youtubeId) {
      return { url: 'https://www.youtube-nocookie.com/embed/' + youtubeId + '?playsinline=1', provider: 'YouTube' };
    }
    if (['tiktok.com', 'm.tiktok.com'].includes(host)) {
      const match = url.pathname.match(/\\/video\\/(\\d{8,25})/);
      if (match) return { url: 'https://www.tiktok.com/player/v1/' + match[1] + '?autoplay=0&controls=1&description=1', provider: 'TikTok' };
      return { url: '', provider: 'TikTok' };
    }
    if (['vm.tiktok.com', 'vt.tiktok.com'].includes(host)) return { url: '', provider: 'TikTok' };
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const match = url.pathname.match(/\\/(?:video\\/)?(\\d+)/);
      if (match) return { url: 'https://player.vimeo.com/video/' + match[1], provider: 'Vimeo' };
    }
    if (['dailymotion.com', 'dai.ly'].includes(host)) {
      const match = host === 'dai.ly' ? parts[0] : url.pathname.match(/\\/video\\/([^_]+)/)?.[1];
      if (match) return { url: 'https://www.dailymotion.com/embed/video/' + match, provider: 'Dailymotion' };
    }
    if (host === 'facebook.com' || host === 'm.facebook.com' || host === 'fb.watch') {
      return { url: 'https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(safe) + '&show_text=false&width=560', provider: 'Facebook' };
    }
    if (host === 'instagram.com' && (parts[0] === 'reel' || parts[0] === 'p' || parts[0] === 'tv')) {
      return { url: 'https://www.instagram.com/' + parts[0] + '/' + parts[1] + '/embed/', provider: 'Instagram' };
    }
    if (host === 'clips.twitch.tv' && parts[0]) {
      return { url: 'https://clips.twitch.tv/embed?clip=' + encodeURIComponent(parts[0]) + '&parent=tv.catcpn.cc.cd', provider: 'Twitch' };
    }
    if (host === 'twitch.tv' || host === 'm.twitch.tv') {
      if (parts[0] === 'videos' && parts[1]) return { url: 'https://player.twitch.tv/?video=' + encodeURIComponent(parts[1]) + '&parent=tv.catcpn.cc.cd', provider: 'Twitch' };
      if (parts[0]) return { url: 'https://player.twitch.tv/?channel=' + encodeURIComponent(parts[0]) + '&parent=tv.catcpn.cc.cd', provider: 'Twitch' };
    }
    if (host === 'drive.google.com') {
      const match = url.pathname.match(/\\/file\\/d\\/([^/]+)/);
      if (match) return { url: 'https://drive.google.com/file/d/' + match[1] + '/preview', provider: 'Google Drive' };
    }
    if (host === 'twitter.com' || host === 'x.com') {
      const match = url.pathname.match(/\\/status\\/(\\d+)/);
      if (match) return { url: 'https://platform.twitter.com/embed/Tweet.html?id=' + match[1], provider: 'X' };
    }
    return null;
  } catch { return null; }
}

function isDirectMedia(value?: string) {
  const safe = safeUrl(value);
  if (!safe) return false;
  return /\\.(mp4|m4v|webm|ogv|ogg|m3u8)(?:$|[?#])/i.test(safe);
}

export default function ShortVideos() {
  const [items, setItems] = useState<ShortVideo[]>([]);
  const [selected, setSelected] = useState<ShortVideo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [resolvedTikTok, setResolvedTikTok] = useState('');
  const [embedError, setEmbedError] = useState('');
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

  const selectedSource = safeUrl(selected?.videoUrl);
  const selectedDescriptor = useMemo(() => videoEmbed(selectedSource), [selectedSource]);

  useEffect(() => {
    let active = true;
    setResolvedTikTok('');
    setEmbedError('');
    if (selected && selectedDescriptor?.provider === 'TikTok' && !selectedDescriptor.url) {
      fetch(API + '/api/media/tiktok-embed?url=' + encodeURIComponent(selectedSource))
        .then(response => response.json().then(data => ({ ok: response.ok, data })))
        .then(({ ok, data }) => {
          if (!ok) throw new Error(data.error || 'This TikTok video cannot be embedded.');
          if (active && typeof data.embedUrl === 'string' && data.embedUrl.startsWith('https://www.tiktok.com/player/v1/')) setResolvedTikTok(data.embedUrl);
        })
        .catch(reason => { if (active) setEmbedError(reason instanceof Error ? reason.message : 'TikTok embed is unavailable.'); });
    }
    return () => { active = false; };
  }, [selected, selectedDescriptor, selectedSource]);

  const embedUrl = selectedDescriptor?.url || resolvedTikTok;

  useEffect(() => {
    const video = videoRef.current;
    const source = selectedSource;
    if (!video || !source || embedUrl || !isDirectMedia(source)) return;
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
  }, [selected, selectedSource, embedUrl]);

  useEffect(() => {
    if (!selected) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setSelected(null); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [selected]);

  const isDirect = isDirectMedia(selectedSource);
  const isTikTokResolving = selectedDescriptor?.provider === 'TikTok' && !embedUrl && !embedError;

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
          {embedUrl ? <iframe src={embedUrl} title={selected.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen loading="eager"/> :
            isDirect ? <video ref={videoRef} controls playsInline autoPlay poster={safeUrl(selected.thumbnailUrl) || undefined} aria-label={selected.title}>Your browser does not support video playback.</video> :
            <div className="short-video-embed-fallback"><Film size={34}/><strong>{isTikTokResolving ? 'Preparing TikTok player…' : 'This source cannot be embedded here'}</strong><p>{embedError || 'The source may require sign-in, block embedding, or use a private video link.'}</p><a href={selectedSource} target="_blank" rel="noopener noreferrer">Open original video <ExternalLink size={15}/></a></div>}
        </div>
        {selected.description && <p className="short-video-player-description">{selected.description}</p>}
      </section>
    </div>}
  </section>;
}
