import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import Hls from 'hls.js';

type Props = {
  url?: string | null;
  title: string;
  poster?: string;
  autoPlay?: boolean;
  className?: string;
  style?: CSSProperties;
  aspectRatio?: string;
  logoSrc?: string;
};

const API = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || 'https://cat-cpntv-api.vercel.app';
const allowed = (value?: string | null) => {
  if (!value) return '';
  try { const u = new URL(value.trim()); return u.protocol === 'https:' ? u.toString() : ''; } catch { return ''; }
};

function detectEmbed(value: string): { url: string; provider: string } | null {
  try {
    const u = new URL(value);
    const host = u.hostname.toLowerCase().replace(/^www\./, '');
    const p = u.pathname.split('/').filter(Boolean);
    const youtubeId = host === 'youtu.be' ? p[0] : (u.searchParams.get('v') || (['embed','live','shorts','v'].includes(p[0] || '') ? p[1] : ''));
    if (['youtube.com','m.youtube.com','music.youtube.com','youtube-nocookie.com','youtu.be'].includes(host) && youtubeId && /^[\w-]{11}$/.test(youtubeId)) return { url: 'https://www.youtube-nocookie.com/embed/' + youtubeId + '?playsinline=1', provider: 'YouTube' };
    if (['tiktok.com','m.tiktok.com'].includes(host)) {
      const id = u.pathname.match(/\/video\/(\d{8,25})/)?.[1];
      if (id) return { url: 'https://www.tiktok.com/player/v1/' + id + '?autoplay=0&controls=1&description=1', provider: 'TikTok' };
      return { url: '', provider: 'TikTok' };
    }
    if (['vm.tiktok.com','vt.tiktok.com'].includes(host)) return { url: '', provider: 'TikTok' };
    if (['vimeo.com','player.vimeo.com'].includes(host)) {
      const id = u.pathname.match(/\/(?:video\/)?(\d+)/)?.[1];
      if (id) return { url: 'https://player.vimeo.com/video/' + id, provider: 'Vimeo' };
    }
    if (['dailymotion.com','dai.ly'].includes(host)) {
      const id = host === 'dai.ly' ? p[0] : u.pathname.match(/\/video\/([^_]+)/)?.[1];
      if (id) return { url: 'https://www.dailymotion.com/embed/video/' + id, provider: 'Dailymotion' };
    }
    if (['facebook.com','m.facebook.com','fb.watch'].includes(host)) return { url: 'https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(value) + '&show_text=false', provider: 'Facebook' };
    if (host === 'instagram.com' && ['reel','p','tv'].includes(p[0] || '') && p[1]) return { url: 'https://www.instagram.com/' + p[0] + '/' + p[1] + '/embed/', provider: 'Instagram' };
    if (host === 'clips.twitch.tv' && p[0]) return { url: 'https://clips.twitch.tv/embed?clip=' + encodeURIComponent(p[0]) + '&parent=tv.catcpn.cc.cd', provider: 'Twitch' };
    if (['twitch.tv','m.twitch.tv'].includes(host)) {
      if (p[0] === 'videos' && p[1]) return { url: 'https://player.twitch.tv/?video=v' + encodeURIComponent(p[1]) + '&parent=tv.catcpn.cc.cd', provider: 'Twitch' };
      if (p[0]) return { url: 'https://player.twitch.tv/?channel=' + encodeURIComponent(p[0]) + '&parent=tv.catcpn.cc.cd', provider: 'Twitch' };
    }
    if (host === 'drive.google.com') {
      const id = u.pathname.match(/\/file\/d\/([^/]+)/)?.[1];
      if (id) return { url: 'https://drive.google.com/file/d/' + id + '/preview', provider: 'Google Drive' };
    }
    if (['x.com','twitter.com'].includes(host)) {
      const id = u.pathname.match(/\/status\/(\d+)/)?.[1];
      if (id) return { url: 'https://platform.twitter.com/embed/Tweet.html?id=' + id, provider: 'X' };
    }
    if (host === 'rumble.com') {
      const id = u.pathname.match(/\/([a-z0-9]+)\.html/i)?.[1];
      if (id) return { url: 'https://rumble.com/embed/' + id + '/?pub=4', provider: 'Rumble' };
    }
    if (host === 'kick.com' && p[0]) return { url: 'https://player.kick.com/' + encodeURIComponent(p[0]), provider: 'Kick' };
    if (host === 'streamable.com' && p[0]) return { url: 'https://streamable.com/e/' + encodeURIComponent(p[0]), provider: 'Streamable' };
    return null;
  } catch { return null; }
}

export default function UniversalVideoPlayer({ url, title, poster, autoPlay = false, className, style, aspectRatio = '16 / 9', logoSrc }: Props) {
  const source = allowed(url);
  const descriptor = useMemo(() => source ? detectEmbed(source) : null, [source]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [resolvedTikTok, setResolvedTikTok] = useState('');
  const [message, setMessage] = useState('');
  const embedUrl = descriptor?.url || resolvedTikTok;
  const playableEmbedUrl = useMemo(() => {
    if (!embedUrl) return '';
    try {
      const parsed = new URL(embedUrl);
      if (autoPlay) {
        parsed.searchParams.set('autoplay', '1');
        if (descriptor?.provider === 'YouTube') parsed.searchParams.set('mute', '1');
      }
      return parsed.toString();
    } catch { return embedUrl; }
  }, [embedUrl, autoPlay, descriptor?.provider]);
  const direct = !descriptor && !!source;
  const isHls = /\.m3u8(?:$|[?#])/i.test(source);

  useEffect(() => {
    let active = true;
    setResolvedTikTok('');
    setMessage('');
    if (descriptor?.provider === 'TikTok' && !descriptor.url) {
      fetch(API + '/api/media/tiktok-embed?url=' + encodeURIComponent(source))
        .then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data.error || 'TikTok could not provide an embed.'); return data; })
        .then(data => { if (active && typeof data.embedUrl === 'string' && data.embedUrl.startsWith('https://www.tiktok.com/player/v1/')) setResolvedTikTok(data.embedUrl); })
        .catch(error => { if (active) setMessage(error instanceof Error ? error.message : 'TikTok embed is unavailable.'); });
    }
    return () => { active = false; };
  }, [descriptor, source]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !direct || !source) return;
    let hls: Hls | undefined;
    if (isHls && Hls.isSupported()) {
      hls = new Hls();
      hls.loadSource(source);
      hls.attachMedia(video);
      hls.on(Hls.Events.ERROR, (_event, data) => { if (data.fatal) setMessage('This stream could not be played in the embedded player.'); });
    } else {
      video.src = source;
    }
    const onError = () => setMessage('This link is not a directly playable video file, or its host blocks playback here.');
    video.addEventListener('error', onError);
    return () => { video.removeEventListener('error', onError); hls?.destroy(); video.pause(); video.removeAttribute('src'); video.load(); };
  }, [source, direct, isHls]);

  const frameStyle: CSSProperties = { width: '100%', aspectRatio, background: '#000', position: 'relative', overflow: 'hidden', ...style };
  const channelLogo = logoSrc && <img src={logoSrc} alt="CAT CPN TV channel logo" className="live-player-channel-logo" style={{ position: 'absolute', zIndex: 8, bottom: 12, left: '50%', transform: 'translateX(-50%)', width: 'clamp(150px, 27vw, 260px)', maxHeight: 48, objectFit: 'contain', pointerEvents: 'none', filter: 'drop-shadow(0 2px 6px rgba(0,0,0,.9))' }} />;
  if (!source) return <div className={className} style={{ ...frameStyle, display: 'grid', placeItems: 'center', color: '#bbb' }}>Video link unavailable.</div>;
  if (playableEmbedUrl) return <div className={className} style={frameStyle}><iframe src={playableEmbedUrl} title={title} allow="autoplay; accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen loading="eager" style={{ width: '100%', height: '100%', minHeight: 220, border: 0, display: 'block' }}/>{channelLogo}</div>;
  if (descriptor?.provider === 'TikTok') return <div className={className} style={{ ...frameStyle, minHeight: 260, display: 'grid', placeItems: 'center', padding: 20, color: '#ddd', textAlign: 'center' }}><div>{message || 'Preparing TikTok player…'}<p><a href={source} target="_blank" rel="noopener noreferrer">Open original video</a></p></div></div>;
  return <div className={className} style={frameStyle}><video ref={videoRef} controls playsInline muted={autoPlay} autoPlay={autoPlay} poster={allowed(poster) || undefined} aria-label={title} onError={() => setMessage('This link may be a webpage rather than a direct video file.') } style={{ width: '100%', height: '100%', display: 'block', objectFit: 'contain', background: '#000' }}>Your browser does not support video playback.</video>{channelLogo}{message && <div style={{ color: '#ddd', padding: 10, fontSize: 13 }}>{message} <a href={source} target="_blank" rel="noopener noreferrer">Open source</a></div>}</div>;
}
