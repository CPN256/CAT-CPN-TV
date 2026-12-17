import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Globe2, Trophy, ExternalLink, Radio, Tv2, ShieldCheck, RefreshCw, Search, CalendarDays, Clock3, PlayCircle } from 'lucide-react';

const API = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || '';
const officialSources = [
  { name: 'FIFA+ viewing guide', detail: 'FIFA+ content is moving to DAZN in some territories. Check FIFA’s official guide for availability in your country and competition.', url: 'https://www.fifa.com/fr/dazn', tag: 'Official FIFA information' },
  { name: 'UEFA.tv', detail: 'Selected youth, women’s and futsal matches, plus highlights and replays.', url: 'https://www.uefa.tv/', tag: 'Free account may be required' },
  { name: 'CAF', detail: 'African competition news and information about authorised broadcasters.', url: 'https://www.cafonline.com/', tag: 'Official African football' }
];
type Match = {
  id: number; utcDate: string; status: string; competition: string; competitionCode: string;
  region: 'africa' | 'international'; area: string;
  homeTeam: string; homeShortName: string; homeCrest: string | null;
  awayTeam: string; awayShortName: string; awayCrest: string | null;
  score: { home: number | null; away: number | null };
  watchUrl: string | null; streamProvider: string | null; embedUrl?: string | null;
};
type Highlight = { _id: string; title: string; description?: string; competition?: string; homeTeam?: string; awayTeam?: string; provider: string; embedUrl: string; thumbnailUrl?: string; createdAt?: string };
type Feed = { configured: boolean; provider: string; matches: Match[]; updatedAt?: string; error?: string; message?: string; coverage?: string };

function statusLabel(status: string) {
  if (['IN_PLAY','LIVE','PAUSED'].includes(status)) return 'LIVE';
  if (status === 'FINISHED') return 'FULL TIME';
  if (status === 'POSTPONED') return 'POSTPONED';
  if (status === 'CANCELLED') return 'CANCELLED';
  return 'UPCOMING';
}
function matchTime(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Time TBC' : new Intl.DateTimeFormat(undefined, { weekday:'short', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' }).format(date);
}
function TeamCrest({ src, name }: { src: string | null; name: string }) {
  return src ? <img className="football-team-crest" src={src} alt="" loading="lazy" onError={event => { event.currentTarget.style.display = 'none'; }} /> : <span className="football-team-placeholder">{name.slice(0,1).toUpperCase()}</span>;
}
function isBlockedVideoHost(hostname: string) {
  const host = hostname.toLowerCase().replace(/^www\\./, '');
  return host === 'youtube.com' || host.endsWith('.youtube.com') || host === 'youtu.be' || host.endsWith('.youtu.be') || host === 'youtube-nocookie.com' || host.endsWith('.youtube-nocookie.com');
}
function authorisedWatchUrl(value: string | null | undefined) {
  if (!value) return null;
  try { const url = new URL(value); return url.protocol === 'https:' && !isBlockedVideoHost(url.hostname) ? url.toString() : null; }
  catch { return null; }
}
function authorisedEmbedUrl(value: string | null | undefined) { return authorisedWatchUrl(value); }

export default function FootballLive() {
  const [feed, setFeed] = useState<Feed>({ configured:false, provider:'football-data.org', matches:[] });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<'all'|'live'|'upcoming'|'finished'>('all');
  const [region, setRegion] = useState<'all'|'africa'|'international'>('all');
  const [query, setQuery] = useState('');
  const [lastChecked, setLastChecked] = useState('');
  const [selectedVideo, setSelectedVideo] = useState<{ title: string; url: string } | null>(null);\n  const [highlights, setHighlights] = useState<Highlight[]>([]);\n  const [highlightsLoading, setHighlightsLoading] = useState(true);\n  const [highlightsError, setHighlightsError] = useState('');

  async function loadMatches(isRefresh = false) {
    if (isRefresh) setRefreshing(true); else setLoading(true);
    try {
      const response = await fetch(API + '/api/football/matches?days=7');
      const data = await response.json() as Feed;
      if (!response.ok) throw new Error(data.error || 'Football fixtures are temporarily unavailable.');
      setFeed(data);
      setLastChecked(new Date().toISOString());
    } catch (error) {
      setFeed(current => ({ ...current, error: error instanceof Error ? error.message : 'Could not load fixtures.' }));
    } finally { setLoading(false); setRefreshing(false); }
  }
  async function loadHighlights() {
    setHighlightsLoading(true);
    try {
      const response = await fetch(API + '/api/football/highlights');
      const data = await response.json() as { items?: Highlight[]; error?: string };
      if (!response.ok) throw new Error(data.error || 'Highlights are temporarily unavailable.');
      setHighlights(Array.isArray(data.items) ? data.items : []);
      setHighlightsError('');
    } catch (error) {
      setHighlightsError(error instanceof Error ? error.message : 'Could not load highlights.');
    } finally { setHighlightsLoading(false); }
  }
  useEffect(() => {
    void loadMatches();
    void loadHighlights();
    const timer = window.setInterval(() => { void loadMatches(true); void loadHighlights(); }, 5 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, []);

  const matches = useMemo(() => feed.matches.filter(match => {
    const live = ['IN_PLAY','LIVE','PAUSED'].includes(match.status);
    const finished = match.status === 'FINISHED';
    const tabOk = tab === 'all' || (tab === 'live' && live) || (tab === 'finished' && finished) || (tab === 'upcoming' && !live && !finished && !['CANCELLED','POSTPONED'].includes(match.status));
    const regionOk = region === 'all' || match.region === region;
    const searchOk = (match.homeTeam + ' ' + match.awayTeam + ' ' + match.competition + ' ' + match.area).toLowerCase().includes(query.toLowerCase());
    return tabOk && regionOk && searchOk;
  }), [feed.matches, tab, region, query]);
  const liveMatches = useMemo(() => feed.matches.filter(match => ['IN_PLAY','LIVE','PAUSED'].includes(match.status)), [feed.matches]);
  const liveCount = liveMatches.length;

  return <main className="football-page">
    <style>{`
      .football-page{min-height:100vh;background:#080a0f;color:#f7f8fb}.football-wrap{width:min(1160px,100%);margin:auto;padding:0 clamp(16px,4vw,48px)}
      .football-hero{position:relative;overflow:hidden;background:radial-gradient(ellipse at 82% 25%,rgba(214,28,45,.28),transparent 38%),linear-gradient(125deg,#10141d,#080a0f 65%);border-bottom:1px solid #252b35}
      .football-back{display:inline-flex;gap:8px;align-items:center;color:#c5cbd5;text-decoration:none;font-size:13px;margin:26px 0 42px}
      .football-kicker{display:flex;align-items:center;gap:9px;color:#ff6570;font-size:11px;font-weight:900;letter-spacing:2.2px}
      .football-title{font-size:clamp(42px,8vw,82px);line-height:.98;letter-spacing:-.055em;margin:16px 0 18px;font-weight:950}.football-title em{font-style:normal;color:#ff5965}
      .football-intro{max-width:720px;color:#c2c8d2;line-height:1.75;font-size:15px}.football-hero-actions{display:flex;flex-wrap:wrap;gap:10px;margin:24px 0 38px}
      .football-chip{border:1px solid #3a424f;color:#f5f6f8;text-decoration:none;border-radius:999px;padding:10px 15px;font-size:12px;font-weight:800}.football-chip.hot{background:#e21d32;border-color:#e21d32}
      .football-section{padding:34px 0}.football-head{display:flex;align-items:end;justify-content:space-between;gap:16px;margin-bottom:18px}.football-eyebrow{font-size:10px;letter-spacing:2px;color:#ff6975;font-weight:900}.football-h2{font-size:clamp(24px,4vw,34px);letter-spacing:-.03em;margin:7px 0 0}.football-muted{color:#aab2bf;line-height:1.65}
      .football-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:9px;margin:18px 0}.football-tab{border:1px solid #333d4b;background:#121822;color:#cbd2dc;border-radius:999px;padding:9px 14px;font-size:12px;font-weight:800;cursor:pointer}.football-tab.active{background:#e21d32;border-color:#e21d32;color:#fff}
      .football-search{flex:1;min-width:190px;background:#0d121a;border:1px solid #333d4b;border-radius:10px;padding:11px 13px;color:#fff;font:inherit}.football-refresh{display:inline-flex;align-items:center;gap:8px;background:#fff;color:#111;border:0;border-radius:10px;padding:11px 14px;font-weight:900;cursor:pointer}
      .football-feed-meta{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;color:#929eae;font-size:11px;margin:10px 0 14px}
      .football-matches{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:13px}
      .football-match{background:linear-gradient(145deg,#171d27,#10141b);border:1px solid #303846;border-radius:15px;padding:16px;box-shadow:0 12px 32px #0003}
      .football-match-top{display:flex;justify-content:space-between;align-items:center;gap:8px;color:#9da8b7;font-size:10px;font-weight:800;letter-spacing:.7px;margin-bottom:16px}
      .football-match-status{border-radius:999px;background:#27303c;color:#cbd4df;padding:5px 8px;white-space:nowrap}.football-match-status.live{background:#4b1720;color:#ff8792}
      .football-teams{display:grid;grid-template-columns:1fr 44px 1fr;align-items:center;gap:8px}.football-team{display:flex;align-items:center;gap:9px;min-width:0}.football-team.away{justify-content:flex-end;text-align:right}.football-team-name{font-size:13px;font-weight:850;line-height:1.3;overflow-wrap:anywhere}
      .football-team-crest,.football-team-placeholder{width:34px;height:34px;object-fit:contain;flex:none}.football-team-placeholder{display:grid;place-items:center;border-radius:50%;background:#293342;color:#f6f7f9;font-weight:900}
      .football-score{text-align:center;font-size:19px;font-weight:950;font-variant-numeric:tabular-nums}.football-score.pending{font-size:11px;color:#8f9aaa}
      .football-match-bottom{display:flex;justify-content:space-between;align-items:center;gap:8px;border-top:1px solid #2b3441;margin-top:15px;padding-top:12px;color:#9da8b7;font-size:10px}
      .football-watch-link{color:#ff8792;font-weight:900;text-decoration:none;background:none;border:0;padding:0;cursor:pointer;font:inherit}.football-video-backdrop{position:fixed;inset:0;z-index:1000;background:#000d;display:grid;place-items:center;padding:18px}.football-video-dialog{width:min(920px,100%);background:#10151e;border:1px solid #3b4656;border-radius:16px;overflow:hidden;box-shadow:0 24px 80px #0009}.football-video-header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 18px;color:#fff}.football-video-header button{background:#252d39;border:0;border-radius:8px;color:#fff;padding:8px 11px;cursor:pointer}.football-video-frame{width:100%;aspect-ratio:16/9;border:0;display:block}.football-empty,.football-setup{border:1px solid #343e4c;background:#111720;border-radius:14px;padding:22px;color:#b9c1cd;line-height:1.7}.football-setup strong{color:#fff}.football-setup a,.football-source a{color:#ff8792;font-weight:900;text-decoration:none}
      .football-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:14px}.football-source{border:1px solid #2c3441;border-radius:14px;background:linear-gradient(145deg,#171d27,#10141b);padding:20px;display:flex;flex-direction:column;gap:10px;min-height:190px}.football-source-tag{align-self:flex-start;border-radius:999px;background:#2b2027;color:#ff9aa2;padding:6px 10px;font-size:10px;font-weight:900}.football-source h3{font-size:19px;margin:0}.football-source p{color:#aab2bf;line-height:1.65;font-size:13px;flex:1;margin:0}
      .football-note{border:1px solid #394251;background:#111720;border-radius:14px;padding:17px;color:#b9c1cd;font-size:12px;line-height:1.7;display:flex;gap:12px;margin-top:20px}.football-note svg{color:#ff6874;flex:none}.football-highlight-card{border:1px solid #303846;border-radius:15px;overflow:hidden;background:linear-gradient(145deg,#171d27,#10141b)}.football-highlight-thumb{width:100%;aspect-ratio:16/9;object-fit:cover;background:#090d13;display:block}.football-highlight-placeholder{width:100%;aspect-ratio:16/9;display:grid;place-items:center;background:radial-gradient(circle at center,#3b1b25,#10141b 70%);color:#ff8792}.football-highlight-body{padding:15px}.football-highlight-body h3{margin:0 0 7px;font-size:16px;line-height:1.35}.football-highlight-body p{margin:0 0 12px;color:#aab2bf;font-size:12px;line-height:1.6}.football-highlight-play{display:inline-flex;align-items:center;gap:7px;border:0;border-radius:9px;padding:10px 13px;background:#e21d32;color:#fff;font-weight:900;cursor:pointer}.football-highlight-card{border:1px solid #303846;border-radius:15px;overflow:hidden;background:linear-gradient(145deg,#171d27,#10141b)}.football-highlight-thumb{width:100%;aspect-ratio:16/9;object-fit:cover;background:#090d13;display:block}.football-highlight-placeholder{width:100%;aspect-ratio:16/9;display:grid;place-items:center;background:radial-gradient(circle at center,#3b1b25,#10141b 70%);color:#ff8792}.football-highlight-body{padding:15px}.football-highlight-body h3{margin:0 0 7px;font-size:16px;line-height:1.35}.football-highlight-body p{margin:0 0 12px;color:#aab2bf;font-size:12px;line-height:1.6}.football-highlight-play{display:inline-flex;align-items:center;gap:7px;border:0;border-radius:9px;padding:10px 13px;background:#e21d32;color:#fff;font-weight:900;cursor:pointer}
      @media(max-width:600px){.football-back{margin-bottom:34px}.football-section{padding:27px 0}.football-head{display:block}.football-refresh{width:100%;justify-content:center}.football-team-name{font-size:12px}}
    `}</style>
    <header className="football-hero"><div className="football-wrap">
      <a className="football-back" href="/"><ArrowLeft size={16}/> CAT CPN TV</a>
      <div className="football-kicker"><Trophy size={17}/> CAT CPN TV · MATCH CENTRE</div>
      <h1 className="football-title">Football, <em>live.</em><br/>Across borders.</h1>
      <p className="football-intro">African and international fixtures in one place. Match information refreshes automatically. Video playback uses independent authorised streaming providers; YouTube is not used for match playback.</p>
      <div className="football-hero-actions"><a className="football-chip hot" href="#fixtures"><CalendarDays size={14} style={{verticalAlign:'middle',marginRight:6}}/> View fixtures</a><a className="football-chip" href="#africa">African football</a><a className="football-chip" href="#international">International football</a></div>
    </div></header>
    <div className="football-wrap">
      <section id="live-now" className="football-section">
        <div className="football-head"><div><div className="football-eyebrow">HAPPENING RIGHT NOW</div><h2 className="football-h2">Live matches</h2></div><div className="football-live-tag"><Radio size={14}/> {liveCount} LIVE</div></div>
        {liveMatches.length ? <div className="football-matches">{liveMatches.map(match => {
          const hasScore = match.score.home !== null && match.score.away !== null;
          return <article className="football-match" key={"live-"+match.id}>
            <div className="football-match-top"><span>{match.competition.toUpperCase()}</span><span className="football-match-status live"><Radio size={11} style={{verticalAlign:"middle",marginRight:4}}/> LIVE</span></div>
            <div className="football-teams"><div className="football-team"><TeamCrest src={match.homeCrest} name={match.homeTeam}/><span className="football-team-name">{match.homeTeam}</span></div><div className={"football-score "+(!hasScore?"pending":"")}>{hasScore?match.score.home+" – "+match.score.away:"LIVE"}</div><div className="football-team away"><span className="football-team-name">{match.awayTeam}</span><TeamCrest src={match.awayCrest} name={match.awayTeam}/></div></div>
            <div className="football-match-bottom"><span>{matchTime(match.utcDate)}</span><span>{match.area || "International"}</span></div>
            {(() => { const embedUrl = authorisedEmbedUrl(match.embedUrl); const watchUrl = authorisedWatchUrl(match.watchUrl); return (embedUrl || watchUrl) ? <div style={{marginTop:12}}>{embedUrl && <button className="football-watch-link" type="button" onClick={() => setSelectedVideo({title:match.homeTeam+' vs '+match.awayTeam,url:embedUrl})}><PlayCircle size={14} style={{verticalAlign:"middle",marginRight:5}}/>Watch here on CAT CPN TV</button>}{!embedUrl && watchUrl && <a className="football-watch-link" href={watchUrl} target="_blank" rel="noreferrer"><PlayCircle size={14} style={{verticalAlign:"middle",marginRight:5}}/>Official live coverage <ExternalLink size={12}/></a>}</div> : <div className="football-match-bottom" style={{marginTop:10}}><span>Live score updates</span><span>Video feed not linked</span></div>; })()}
          </article>;
        })}</div> : <div className="football-empty"><strong>No live matches detected right now.</strong><p style={{marginBottom:0}}>This panel will automatically show matches when the data provider reports them as in-play. Upcoming fixtures remain listed below.</p></div>}
        <p className="football-muted" style={{fontSize:11,marginTop:12}}>Live match status and scores refresh every five minutes. Exact update frequency and live-score coverage depend on the data provider’s plan.</p>
      </section>
      <section id="fixtures" className="football-section">
        <div className="football-head"><div><div className="football-eyebrow">AUTOMATIC MATCH DATA</div><h2 className="football-h2">Fixtures & scores</h2></div><div className="football-live-tag"><Radio size={14}/> {liveCount} LIVE</div></div>
        <div className="football-toolbar">
          {(['all','live','upcoming','finished'] as const).map(item=><button key={item} className={'football-tab '+(tab===item?'active':'')} onClick={()=>setTab(item)}>{item==='all'?'All matches':item==='live'?'Live now':item==='upcoming'?'Upcoming':'Finished'}</button>)}
          <input className="football-search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search teams or competitions…" aria-label="Search teams or competitions"/>
          <button className="football-refresh" onClick={()=>void loadMatches(true)} disabled={refreshing}><RefreshCw size={15}/> {refreshing?'Updating…':'Refresh'}</button>
        </div>
        <div className="football-toolbar"><button className={'football-tab '+(region==='all'?'active':'')} onClick={()=>setRegion('all')}>All regions</button><button className={'football-tab '+(region==='africa'?'active':'')} onClick={()=>setRegion('africa')}>Africa</button><button className={'football-tab '+(region==='international'?'active':'')} onClick={()=>setRegion('international')}>International</button></div>
        <div className="football-feed-meta"><span><Clock3 size={12} style={{verticalAlign:'middle',marginRight:5}}/>Auto-refresh every 5 minutes</span><span>{lastChecked?'Last checked '+new Date(lastChecked).toLocaleTimeString():'Waiting for match data'}</span></div>
        {!feed.configured ? <div className="football-setup"><strong>Match data connection needed</strong><p>We have prepared the automatic fixtures integration. To activate it, the station's backend needs a free football-data.org API token. The token must be stored privately in Vercel, never in this page.</p><a href="https://www.football-data.org/client/register" target="_blank" rel="noreferrer">Get a free API token <ExternalLink size={13}/></a><p style={{fontSize:12}}>After you create it, add it to the BACKEND Vercel project as <code>FOOTBALL_DATA_API_TOKEN</code>. Do not paste the token into this public page.</p></div>
          : feed.error ? <div className="football-empty">{feed.error}</div>
          : loading ? <div className="football-empty">Loading fixtures…</div>
          : matches.length ? <div className="football-matches">{matches.map(match=>{
            const live=['IN_PLAY','LIVE','PAUSED'].includes(match.status); const finished=match.status==='FINISHED'; const hasScore=match.score.home!==null&&match.score.away!==null;
            return <article className="football-match" key={match.id}>
              <div className="football-match-top"><span>{match.competition.toUpperCase()}</span><span className={'football-match-status '+(live?'live':'')}>{statusLabel(match.status)}</span></div>
              <div className="football-teams"><div className="football-team"><TeamCrest src={match.homeCrest} name={match.homeTeam}/><span className="football-team-name">{match.homeTeam}</span></div><div className={'football-score '+(!hasScore?'pending':'')}>{hasScore?match.score.home+' – '+match.score.away:'VS'}</div><div className="football-team away"><span className="football-team-name">{match.awayTeam}</span><TeamCrest src={match.awayCrest} name={match.awayTeam}/></div></div>
              <div className="football-match-bottom"><span>{matchTime(match.utcDate)}</span><span>{match.area|| (match.region==='africa'?'Africa':'International')}</span></div>
              {(() => { const embedUrl = authorisedEmbedUrl(match.embedUrl); const watchUrl = authorisedWatchUrl(match.watchUrl); return (embedUrl || watchUrl) && <div style={{marginTop:12}}>{embedUrl && <button className="football-watch-link" type="button" onClick={() => setSelectedVideo({title:match.homeTeam+' vs '+match.awayTeam,url:embedUrl})}><PlayCircle size={14} style={{verticalAlign:'middle',marginRight:5}}/>Watch here on CAT CPN TV</button>}{!embedUrl && watchUrl && <a className="football-watch-link" href={watchUrl} target="_blank" rel="noreferrer"><PlayCircle size={14} style={{verticalAlign:'middle',marginRight:5}}/>Official match coverage <ExternalLink size={12}/></a>}</div>; })()}
            </article>;
          })}</div>
          : <div className="football-empty">{loading?'Loading matches…':'No matches found for these filters in the provider’s available competitions and date range.'}</div>}
        <p className="football-muted" style={{fontSize:11,marginTop:14}}>Data supplied by football-data.org. Free-tier access is limited to selected competitions and provider rate limits. Match data is not a video licence.</p>
      </section>
      <section id="africa" className="football-section"><div className="football-head"><div><div className="football-eyebrow">FROM THE CONTINENT</div><h2 className="football-h2">African football</h2></div><Globe2 color="#ff6874"/></div><p className="football-muted">African competitions appear whenever they are included in the connected data provider’s access tier. We can expand this section when additional rights and data coverage are arranged.</p></section>
      <section id="highlights" className="football-section"><div className="football-head"><div><div className="football-eyebrow">THE BIG MOMENTS</div><h2 className="football-h2">Match highlights</h2></div><PlayCircle color="#ff6874"/></div><p className="football-muted">Watch published match highlights directly here when an authorised video partner has supplied an approved player. The collection updates automatically.</p>
        {highlightsLoading ? <div className="football-empty">Loading match highlights…</div> : highlightsError ? <div className="football-empty">{highlightsError}</div> : highlights.length ? <div className="football-grid">{highlights.map(item => <article className="football-highlight-card" key={item._id}>{item.thumbnailUrl ? <img className="football-highlight-thumb" src={item.thumbnailUrl} alt="" loading="lazy"/> : <div className="football-highlight-placeholder"><PlayCircle size={44}/></div>}<div className="football-highlight-body"><h3>{item.title}</h3><p>{[item.competition, item.homeTeam && item.awayTeam ? item.homeTeam + ' vs ' + item.awayTeam : '', item.provider].filter(Boolean).join(' · ')}</p>{item.description && <p>{item.description}</p>}<button type="button" className="football-highlight-play" onClick={() => setSelectedVideo({title:item.title,url:item.embedUrl})}><PlayCircle size={15}/> Watch highlight</button></div></article>)}</div> : <div className="football-empty"><strong>No authorised highlights have been published yet.</strong><p style={{marginBottom:0}}>Once CAT CPN TV has permission and a video partner supplies approved highlight embeds, they will appear here and play on this page.</p></div>}
      </section>
      <section id="international" className="football-section"><div className="football-head"><div><div className="football-eyebrow">AUTHORISED BROADCASTS</div><h2 className="football-h2">Live match video</h2></div><Tv2 color="#ff6874"/></div><div className="football-setup" style={{marginBottom:16}}><strong>Independent authorised video only</strong><p>Live scores are displayed above when available. A match video player will appear only when an independent streaming provider supplies an authorised HTTPS embed URL. YouTube links and embeds are rejected. Until then, use the official coverage links below.</p></div>
        <div className="football-grid">{officialSources.map(source=><article className="football-source" key={source.name}><span className="football-source-tag">{source.tag}</span><h3>{source.name}</h3><p>{source.detail}</p><a href={source.url} target="_blank" rel="noreferrer">Open official coverage <ExternalLink size={13}/></a></article>)}</div>
        <aside className="football-note"><ShieldCheck size={19}/><span><b>Rights-safe viewing.</b> CAT CPN TV is an independent match-information service and is not affiliated with FIFA or DAZN. Fixture data and video rights are separate. CAT CPN TV will embed a match only when the official broadcaster explicitly permits embedding. The player accepts authorised non-YouTube HTTPS embed URLs supplied by a streaming partner. Ordinary viewing links open on the provider's own website.</span></aside>
      </section>
      <p style={{padding:'0 0 38px'}}><a href="/sports" style={{color:'#fff',fontWeight:800,textDecoration:'none'}}>← Back to Sports Desk</a></p>
    </div>
    {selectedVideo && <div className="football-video-backdrop" role="presentation" onClick={() => setSelectedVideo(null)}><section className="football-video-dialog" role="dialog" aria-modal="true" aria-label={selectedVideo.title} onClick={event => event.stopPropagation()}><header className="football-video-header"><strong>{selectedVideo.title}</strong><button type="button" onClick={() => setSelectedVideo(null)}>Close</button></header><iframe className="football-video-frame" src={selectedVideo.url} title={selectedVideo.title + ' official match video'} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></section></div>}
  </main>;
}
