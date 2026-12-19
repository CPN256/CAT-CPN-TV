import { useEffect, useState } from 'react';
import UniversalVideoPlayer from './UniversalVideoPlayer';

type LiveData = {
  status?: 'offline' | 'live';
  title?: string;
  playbackUrl?: string;
};

const API = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || 'https://cat-cpntv-api.vercel.app';

export default function EmbedPlayer() {
  const [live, setLive] = useState<LiveData>({ status: 'offline' });
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'CAT CPN TV Live Player';
    const meta = document.querySelector('meta[name="robots"]');
    if (meta) meta.setAttribute('content', 'noindex,nofollow');
    let active = true;
    fetch(API + '/api/live')
      .then(response => {
        if (!response.ok) throw new Error('Live status unavailable');
        return response.json();
      })
      .then((data: LiveData) => {
        if (!active) return;
        setLive(data);
        setLoaded(true);
      })
      .catch(() => {
        if (active) {
          setLive({ status: 'offline' });
          setLoaded(true);
          setError('The live channel is temporarily unavailable.');
        }
      });
    return () => { active = false; };
  }, []);

  const source = live.status === 'live' && typeof live.playbackUrl === 'string' ? live.playbackUrl : '';



  return (
    <main style={{ minHeight: '100vh', background: '#07130d', color: '#f4f8f5', fontFamily: 'Arial, sans-serif', padding: 12, boxSizing: 'border-box' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '4px 2px 12px' }}>
          <a href="https://tv.catcpn.cc.cd/" target="_blank" rel="noreferrer" style={{ color: '#d9f1e2', textDecoration: 'none', fontWeight: 800, letterSpacing: '.04em' }}>CAT CPN TV</a>
          <span style={{ color: live.status === 'live' ? '#9be7b4' : '#c4c9c5', fontSize: 12, fontWeight: 700 }}>{live.status === 'live' ? '● ONLINE' : '○ OFFLINE'}</span>
        </header>
        <section style={{ width: '100%', aspectRatio: '16 / 9', minHeight: 200, background: '#000', border: '1px solid #24523a', borderRadius: 8, overflow: 'hidden', display: 'grid', placeItems: 'center' }}>
          {!loaded ? <p style={{ color: '#c4d6ca' }}>Loading CAT CPN TV…</p> :
            live.status !== 'live' || !source ? <div style={{ textAlign: 'center', padding: 20 }}><strong style={{ display: 'block', fontSize: 20 }}>CAT CPN TV is offline</strong><p style={{ color: '#b5c5bb', fontSize: 13 }}>Please check back when the station is broadcasting.</p></div> :
            <UniversalVideoPlayer url={source} title="CAT CPN TV live broadcast" autoPlay style={{ height: '100%', minHeight: 200 }} />
          }
        </section>
        {error && <p style={{ color: '#e5c7a6', fontSize: 12 }}>{error}</p>}
        <footer style={{ padding: '10px 2px', display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', color: '#a9b8ae', fontSize: 11 }}>
          <span>{live.title || 'Your World. Your Stories. Your TV.'}</span>
          <a href="https://tv.catcpn.cc.cd/" target="_blank" rel="noreferrer" style={{ color: '#a8cbb5' }}>Visit CAT CPN TV</a>
        </footer>
      </div>
    </main>
  );
}
