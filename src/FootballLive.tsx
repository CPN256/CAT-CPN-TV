import { useMemo, useState } from 'react';
import { ArrowLeft, Globe2, Trophy, PlayCircle, ExternalLink, Radio, Tv2, ShieldCheck, Search, Play, Youtube } from 'lucide-react';

const sources = [
  { name: 'FIFA+ on DAZN', scope: 'African & worldwide football', detail: 'Selected live matches and replays. Availability depends on your country and event rights.', url: 'https://www.dazn.com/fifaplus', tag: 'Selected free matches' },
  { name: 'UEFA.tv', scope: 'European & international football', detail: 'Selected youth, women’s and futsal matches, plus highlights. Some events are restricted by territory.', url: 'https://www.uefa.tv/', tag: 'Free account may be required' },
  { name: 'CAF official', scope: 'African competitions', detail: 'Official competition updates and information about authorised broadcasters for each match.', url: 'https://www.cafonline.com/', tag: 'Official match information' }
];

function getYouTubeEmbed(value: string) {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:') return '';
    const host = url.hostname.toLowerCase();
    let id = '';
    if (host === 'youtu.be') id = url.pathname.split('/').filter(Boolean)[0] || '';
    if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(host)) {
      id = url.searchParams.get('v') || url.pathname.match(/^\/(?:embed|live)\/([\w-]{11})/)?.[1] || '';
    }
    return /^[\w-]{11}$/.test(id) ? 'https://www.youtube-nocookie.com/embed/' + id + '?playsinline=1' : '';
  } catch { return ''; }
}

export default function FootballLive() {
  const [streamInput, setStreamInput] = useState('');
  const [playingUrl, setPlayingUrl] = useState('');
  const embedUrl = useMemo(() => getYouTubeEmbed(playingUrl), [playingUrl]);

  function playStream(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = getYouTubeEmbed(streamInput);
    if (next) setPlayingUrl(streamInput.trim());
  }

  return <main className="football-page" style={{ minHeight: '100vh', background: '#080a0f', color: '#f7f8fb', fontFamily: 'inherit' }}>
    <style>{`
      .football-page *{box-sizing:border-box}.football-wrap{width:min(1160px,100%);margin:auto;padding:0 clamp(16px,4vw,48px)}
      .football-hero{position:relative;overflow:hidden;background:radial-gradient(ellipse at 82% 25%,rgba(214,28,45,.28),transparent 38%),linear-gradient(125deg,#10141d,#080a0f 65%);border-bottom:1px solid #252b35}
      .football-hero:after{content:"";position:absolute;inset:0;pointer-events:none;opacity:.13;background-image:linear-gradient(120deg,transparent 48%,#fff 49%,transparent 50%);background-size:80px 80px}
      .football-back{display:inline-flex;gap:8px;align-items:center;color:#c5cbd5;text-decoration:none;font-size:13px;margin:26px 0 52px}
      .football-kicker{display:flex;align-items:center;gap:9px;color:#ff6570;font-size:11px;font-weight:900;letter-spacing:2.2px}
      .football-title{font-size:clamp(42px,8vw,82px);line-height:.98;letter-spacing:-.055em;margin:16px 0 18px;font-weight:950}
      .football-title em{font-style:normal;color:#ff5965}.football-intro{max-width:680px;color:#c2c8d2;line-height:1.75;font-size:16px}
      .football-hero-actions{display:flex;flex-wrap:wrap;gap:10px;margin:26px 0 42px}.football-chip{border:1px solid #3a424f;color:#f5f6f8;text-decoration:none;border-radius:999px;padding:11px 16px;font-size:13px;font-weight:800}.football-chip.hot{background:#e21d32;border-color:#e21d32}
      .football-section{padding:42px 0}.football-section-head{display:flex;justify-content:space-between;align-items:end;gap:18px;margin-bottom:20px}.football-eyebrow{font-size:10px;letter-spacing:2px;color:#ff6975;font-weight:900}.football-h2{font-size:clamp(25px,4vw,36px);letter-spacing:-.03em;margin:7px 0 0}.football-muted{color:#aab2bf;line-height:1.65}
      .football-player-card{background:linear-gradient(145deg,#171d28,#10141c);border:1px solid #303846;border-radius:18px;overflow:hidden;box-shadow:0 20px 70px #0008}
      .football-player-top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 18px;border-bottom:1px solid #303846}.football-live-tag{display:inline-flex;align-items:center;gap:8px;color:#ff6b76;font-size:11px;font-weight:900;letter-spacing:1.4px}.football-dot{width:8px;height:8px;border-radius:50%;background:#ff3347;box-shadow:0 0 12px #ff3347}
      .football-screen{aspect-ratio:16/9;background:radial-gradient(circle at center,#252d3b,#080a0f 70%);display:grid;place-items:center;position:relative}.football-screen iframe{width:100%;height:100%;border:0;position:absolute;inset:0}.football-screen-placeholder{text-align:center;padding:24px;max-width:540px}.football-screen-icon{width:68px;height:68px;border:1px solid #586273;border-radius:50%;display:grid;place-items:center;margin:0 auto 15px;color:#ff6570}.football-screen-placeholder h3{font-size:22px;margin:0 0 8px}.football-screen-placeholder p{color:#aeb6c3;line-height:1.65;font-size:13px;margin:0}
      .football-player-controls{padding:20px;display:grid;grid-template-columns:1fr auto;gap:12px}.football-player-controls label{grid-column:1/-1;color:#dce1e8;font-size:12px;font-weight:800}.football-player-controls input{min-width:0;width:100%;background:#090c12;border:1px solid #3b4656;border-radius:9px;padding:13px;color:white;font:inherit}.football-play-btn{border:0;border-radius:9px;background:#e21d32;color:#fff;padding:0 20px;font-weight:900;display:flex;align-items:center;gap:8px;cursor:pointer}.football-hint{grid-column:1/-1;color:#909aaa;font-size:11px;line-height:1.6}.football-error{color:#ff8790;font-size:12px;grid-column:1/-1}
      .football-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:15px}.football-source{border:1px solid #2c3441;border-radius:14px;background:linear-gradient(145deg,#171d27,#10141b);padding:21px;display:flex;flex-direction:column;gap:11px;min-height:230px}.football-source-tag{align-self:flex-start;border-radius:999px;background:#2b2027;color:#ff9aa2;padding:6px 10px;font-size:10px;font-weight:900}.football-source h3{font-size:21px;margin:0}.football-source strong{color:#d5dae2;font-size:12px}.football-source p{color:#aab2bf;line-height:1.65;font-size:13px;flex:1;margin:0}.football-source a{color:white;text-decoration:none;font-size:13px;font-weight:900;display:inline-flex;align-items:center;gap:8px}
      .football-note{border:1px solid #394251;background:#111720;border-radius:14px;padding:18px;color:#b9c1cd;font-size:12px;line-height:1.7;display:flex;gap:12px;margin-top:22px}.football-note svg{color:#ff6874;flex:none}
      @media(max-width:600px){.football-back{margin-bottom:38px}.football-player-controls{grid-template-columns:1fr}.football-play-btn{justify-content:center;padding:13px}.football-section{padding:32px 0}.football-section-head{display:block}}
    `}</style>
    <header className="football-hero"><div className="football-wrap">
      <a className="football-back" href="/"><ArrowLeft size={16}/> CAT CPN TV</a>
      <div className="football-kicker"><Trophy size={17}/> CAT CPN TV · MATCH CENTRE</div>
      <h1 className="football-title">Football, <em>live.</em><br/>Across borders.</h1>
      <p className="football-intro">Your home for African and international football. Watch authorised live streams in the page when the broadcaster provides an embeddable YouTube link, and find official free coverage for selected matches.</p>
      <div className="football-hero-actions"><a className="football-chip hot" href="#match-player"> <PlayCircle size={15} style={{verticalAlign:'middle',marginRight:6}}/> Open match player</a><a className="football-chip" href="#africa">African football</a><a className="football-chip" href="#international">International football</a></div>
    </div></header>
    <div className="football-wrap">
      <section id="match-player" className="football-section">
        <div className="football-section-head"><div><div className="football-eyebrow">WATCH INSIDE CAT CPN TV</div><h2 className="football-h2">Live match player</h2></div><span className="football-live-tag"><span className="football-dot"/> EMBED-READY</span></div>
        <div className="football-player-card">
          <div className="football-player-top"><span className="football-live-tag"><Radio size={15}/> CAT CPN TV FOOTBALL PLAYER</span><span style={{fontSize:11,color:'#9ca6b5'}}>Official streams only</span></div>
          <div className="football-screen">{embedUrl ? <iframe src={embedUrl} title="Authorised football live stream" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /> : <div className="football-screen-placeholder"><div className="football-screen-icon"><Tv2 size={29}/></div><h3>Your match will play here</h3><p>Paste a public YouTube live or match link from an authorised broadcaster below. If embedding is enabled by the rights holder, the video will play directly on this page.</p></div>}</div>
          <form className="football-player-controls" onSubmit={playStream}>
            <label htmlFor="official-match-url">Authorised YouTube match link</label>
            <input id="official-match-url" type="url" value={streamInput} onChange={event => setStreamInput(event.target.value)} placeholder="https://www.youtube.com/watch?v=…" required />
            <button className="football-play-btn" type="submit"><Play size={15} fill="currentColor"/> Play in page</button>
            <span className="football-hint">Use only a public stream published by the competition, club or licensed broadcaster. Some streams block embedding or are unavailable in certain countries.</span>
          </form>
        </div>
      </section>
      <section id="africa" className="football-section">
        <div className="football-section-head"><div><div className="football-eyebrow">FROM THE CONTINENT</div><h2 className="football-h2">African football</h2></div><Globe2 color="#ff6874"/></div>
        <p className="football-muted">Follow national teams, domestic leagues and CAF competitions. Whether a match is free to watch depends on the fixture, broadcaster and your country.</p>
      </section>
      <section id="international" className="football-section">
        <div className="football-section-head"><div><div className="football-eyebrow">AROUND THE WORLD</div><h2 className="football-h2">International coverage</h2></div><Globe2 color="#ff6874"/></div>
        <div className="football-grid">{sources.map(source => <article className="football-source" key={source.name}>
          <span className="football-source-tag">{source.tag}</span><h3>{source.name}</h3><strong>{source.scope}</strong><p>{source.detail}</p><a href={source.url} target="_blank" rel="noreferrer">Open official coverage <ExternalLink size={14}/></a>
        </article>)}</div>
        <aside className="football-note"><ShieldCheck size={19}/><span><b>Broadcast rights matter.</b> CAT CPN TV does not host or rebroadcast third-party match feeds without permission. We can embed a stream only when the official rights holder enables it. A link may still be geo-restricted or require a free account.</span></aside>
      </section>
      <p style={{padding:'0 0 40px'}}><a href="/sports" style={{color:'#fff',fontWeight:800,textDecoration:'none'}}>← Back to Sports Desk</a></p>
    </div>
  </main>;
}
