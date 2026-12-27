import { useEffect, useState } from 'react';
import Admin from './Admin';
import ReporterPortal from './ReporterPortal';
import NewsroomDashboard from './NewsroomDashboard';
import GraphicsStudio from './GraphicsStudio';
import BroadcastControlRoom from './BroadcastControlRoom';
import CollaborationCentre from './CollaborationCentre';
import VideoOnDemand from './VideoOnDemand';
import EducationDesk from './EducationDesk';
import WorldNewsDesk from './WorldNewsDesk';
import EntertainmentDesk from './EntertainmentDesk';
import LegalPages from './LegalPages';
import EditorialSections from './EditorialSections';
import CatchUpLibrary from './CatchUpLibrary';
import ThemeToggle from './ThemeToggle';
import EmbedPlayer from './EmbedPlayer';
import { Play, Radio, Menu, Search, Clock3, Globe2, Tv2, ChevronRight, X, Film, Newspaper, Trophy, GraduationCap, Music2, ThumbsUp, Users, Share2, Eye } from 'lucide-react';
import UniversalVideoPlayer from './UniversalVideoPlayer';
import RouteSeo from './RouteSeo';
import VideoStudio from './VideoStudio';

type Programme = { _id?: string; title: string; contentType?: 'programme' | 'movie' | 'documentary'; category: string; description?: string; scheduledAt?: string | null; videoUrl?: string; thumbnailUrl?: string; views?: number; viewCount?: number };
type ScheduleProgramme = { title: string; category: string; scheduledAt: string };
type NewsArticle = { _id: string; title: string; category: string; summary: string; content: string; imageUrl?: string; videoUrl?: string; sourceUrl?: string; sourceName?: string; imported?: boolean; publishedAt?: string; views?: number; viewCount?: number };
type LiveChannel = { status: 'offline' | 'live'; title: string; description: string; playbackUrl: string; logoKey?: string; tiktokStatus?: 'offline' | 'live'; tiktokUrl?: string };
const LIVE_LOGO_SOURCES: Record<string, string> = { main: '/cat-cpn-tv-logo.svg', news: '/cat-cpn-news-logo.svg', sports: '/cat-cpn-sports-logo.svg', entertainment: '/cat-cpn-entertainment-logo.svg', world: '/cat-cpn-world-logo.svg', compact: '/cat-cpn-tv-watermark.svg' };
type DisplayProgramme = { _id?: string; category: string; title: string; description: string; time: string; tone: string; videoUrl?: string; thumbnailUrl?: string; views: number };
const API = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || '';
function trackView(contentType: 'programme' | 'news', contentId: string | undefined, title: string) { if (!contentId) return; void fetch(API + '/api/analytics/view', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contentType, contentId, title }) }).catch(() => undefined); }
const fallbackProgrammes: DisplayProgramme[] = [];
function safeMediaUrl(value?: string) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}
function isTikTokLiveUrl(value?: string) {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && ['tiktok.com', 'www.tiktok.com', 'm.tiktok.com'].includes(url.hostname.toLowerCase()) && /^\/@[^/]+\/live\/?$/.test(url.pathname);
  } catch { return false; }
}
const SCHEDULE_TIME_ZONE = 'Africa/Kampala';
function kampalaDateKey(date: Date) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: SCHEDULE_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}
function scheduleDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Time to be confirmed' : new Intl.DateTimeFormat(undefined, { timeZone: SCHEDULE_TIME_ZONE, weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(date);
}
function scheduleDay(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date to be confirmed';
  const today = new Date();
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  if (kampalaDateKey(date) === kampalaDateKey(today)) return 'Today';
  if (kampalaDateKey(date) === kampalaDateKey(tomorrow)) return 'Tomorrow';
  return new Intl.DateTimeFormat(undefined, { timeZone: SCHEDULE_TIME_ZONE, weekday: 'long', day: 'numeric', month: 'long' }).format(date);
}
function scheduleClock(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Time TBC' : new Intl.DateTimeFormat(undefined, { timeZone: SCHEDULE_TIME_ZONE, hour: 'numeric', minute: '2-digit' }).format(date) + ' EAT';
}
function programmeTime(value?: string | null) {
  if (!value) return 'On demand';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'On demand';
  return new Intl.DateTimeFormat(undefined, { timeZone: SCHEDULE_TIME_ZONE, weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(date) + ' EAT';
}

export default function App() {
  if (window.location.pathname === '/studio' || window.location.pathname === '/studio/') return <><RouteSeo path="/studio" /><VideoStudio /></>;
  if (window.location.pathname === '/embed' || window.location.pathname === '/embed/') return <><RouteSeo path="/embed" /><EmbedPlayer /></>;
  if (window.location.pathname.startsWith('/admin')) return <><RouteSeo path={window.location.pathname} /><Admin /></>;
  if (window.location.pathname === '/reporter') return <><RouteSeo path="/reporter" /><ReporterPortal /></>;
  if (window.location.pathname === '/newsroom') return <><RouteSeo path="/newsroom" /><NewsroomDashboard /></>;
  if (window.location.pathname === '/graphics') return <><RouteSeo path="/graphics" /><GraphicsStudio /></>;
  if (window.location.pathname === '/control-room') return <><RouteSeo path="/control-room" /><BroadcastControlRoom /></>;
  if (window.location.pathname === '/collaboration') return <><RouteSeo path="/collaboration" /><CollaborationCentre /></>;
  if (window.location.pathname === '/vod') return <><RouteSeo path="/vod" /><VideoOnDemand /></>;
  if (window.location.pathname === '/education') return <><RouteSeo path="/education" /><EducationDesk /></>;
  if (window.location.pathname === '/world-news') return <><RouteSeo path="/world-news" /><WorldNewsDesk /></>;
  if (window.location.pathname === '/entertainment') return <><RouteSeo path="/entertainment" /><EntertainmentDesk /></>;
  if (window.location.pathname === '/editorial-desk') return <><RouteSeo path="/editorial-desk" /><ReporterPortal reviewOnly /></>;
  if (['/privacy', '/terms', '/copyright', '/editorial', '/contact-policy'].includes(window.location.pathname)) return <><RouteSeo path={window.location.pathname} /><LegalPages /></>;
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [programmes, setProgrammes] = useState<DisplayProgramme[]>(fallbackProgrammes);
  const [programmeSource, setProgrammeSource] = useState<'sample' | 'live'>('sample');
  const [schedule, setSchedule] = useState<ScheduleProgramme[]>([]);
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [live, setLive] = useState<LiveChannel>({ status: 'offline', title: 'CAT CPN TV Live', description: 'Our website is available. Live programmes appear here when a broadcast begins.', playbackUrl: '', logoKey: 'main', tiktokStatus: 'offline', tiktokUrl: '' });
  const [selectedProgramme, setSelectedProgramme] = useState<DisplayProgramme | null>(null);
  const [selectedNews, setSelectedNews] = useState<NewsArticle | null>(null);
  const [likedLive, setLikedLive] = useState(false);
  const [followingStation, setFollowingStation] = useState(false);
  const [engagement, setEngagement] = useState({ likes: 0, follows: 0, shares: 0, viewers: 0, totalVisits: 0 });
  const [engagementKey, setEngagementKey] = useState('');

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem('catcpn-tv-visit-sent') !== '1') {
        window.sessionStorage.setItem('catcpn-tv-visit-sent', '1');
        void fetch(API + '/api/analytics/visit', { method: 'POST', keepalive: true }).catch(() => undefined);
      }
    } catch { void fetch(API + '/api/analytics/visit', { method: 'POST', keepalive: true }).catch(() => undefined); }
  }, []);

  useEffect(() => {
    let key = window.localStorage.getItem('catcpn-tv-engagement-key');
    if (!key) {
      key = window.crypto?.randomUUID?.() || 'cpn-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
      window.localStorage.setItem('catcpn-tv-engagement-key', key);
    }
    setEngagementKey(key);
    setLikedLive(window.localStorage.getItem('catcpn-tv-liked') === '1');
    setFollowingStation(window.localStorage.getItem('catcpn-tv-following') === '1');
  }, []);

  useEffect(() => {
    if (!engagementKey) return;
    let active = true;
    const send = (action: 'watch') => fetch(API + '/api/engagement', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, visitorKey: engagementKey })
    }).catch(() => undefined);
    const refresh = () => fetch(API + '/api/engagement')
      .then(response => { if (!response.ok) throw new Error('Engagement unavailable'); return response.json(); })
      .then(data => { if (active) setEngagement({ likes: Number(data.likes) || 0, follows: Number(data.follows) || 0, shares: Number(data.shares) || 0, viewers: Number(data.viewers) || 0, totalVisits: Number(data.totalVisits) || 0 }); })
      .catch(() => undefined);
    void send('watch');
    void refresh();
    const heartbeat = window.setInterval(() => { void send('watch'); }, 25000);
    const poll = window.setInterval(refresh, 15000);
    const onVisible = () => { if (document.visibilityState === 'visible') { void send('watch'); void refresh(); } };
    document.addEventListener('visibilitychange', onVisible);
    return () => { active = false; window.clearInterval(heartbeat); window.clearInterval(poll); document.removeEventListener('visibilitychange', onVisible); };
  }, [engagementKey]);

  const recordStationAction = async (action: 'like' | 'follow' | 'share') => {
    if (!engagementKey) return;
    const eventKey = action === 'share' ? (window.crypto?.randomUUID?.() || String(Date.now()) + Math.random()) : engagementKey;
    try {
      const response = await fetch(API + '/api/engagement', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, visitorKey: engagementKey, eventKey })
      });
      if (!response.ok) throw new Error('Could not save engagement');
      const data = await fetch(API + '/api/engagement');
      if (data.ok) {
        const counts = await data.json();
        setEngagement({ likes: Number(counts.likes) || 0, follows: Number(counts.follows) || 0, shares: Number(counts.shares) || 0, viewers: Number(counts.viewers) || 0, totalVisits: Number(counts.totalVisits) || 0 });
      }
      if (action === 'like') { setLikedLive(true); window.localStorage.setItem('catcpn-tv-liked', '1'); }
      if (action === 'follow') { setFollowingStation(true); window.localStorage.setItem('catcpn-tv-following', '1'); }
    } catch { /* Keep the UI honest when the analytics service is unavailable. */ }
  };

  useEffect(() => {
    let active = true;
    fetch(API + '/api/videos')
      .then(response => {
        if (!response.ok) throw new Error('Programme service unavailable');
        return response.json();
      })
      .then((data: { items?: Programme[] }) => {
        if (!active || !Array.isArray(data.items)) return;
        const published = data.items.filter(item => (item.contentType || 'programme') === 'programme').map(item => ({
          _id: item._id,
          category: item.category.toUpperCase(),
          title: item.title,
          description: item.description || 'Discover this programme on CAT CPN TV.',
          time: programmeTime(item.scheduledAt),
          tone: item.category.toLowerCase().replace(/[^a-z]/g, ''),
          videoUrl: safeMediaUrl(item.videoUrl),
          thumbnailUrl: safeMediaUrl(item.thumbnailUrl),
          views: Number(item.views ?? item.viewCount ?? 0)
        }));
        setProgrammes(published.length ? published : fallbackProgrammes);
        setProgrammeSource(published.length ? 'live' : 'sample');
      })
      .catch(() => {
        if (active) {
          setProgrammes(fallbackProgrammes);
          setProgrammeSource('sample');
        }
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    fetch(API + '/api/schedule')
      .then(response => { if (!response.ok) throw new Error('Schedule unavailable'); return response.json(); })
      .then((data: { items?: ScheduleProgramme[] }) => {
        if (!active || !Array.isArray(data.items)) return;
        const now = Date.now();
        const upcoming = data.items
          .filter(item => {
            if (!item || typeof item.title !== 'string' || !item.title.trim() || !item.scheduledAt) return false;
            const scheduledTime = new Date(item.scheduledAt).getTime();
            return Number.isFinite(scheduledTime) && scheduledTime >= now;
          })
          .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
        setSchedule(upcoming);
      })
      .catch(() => { if (active) setSchedule([]); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    const loadLiveStatus = () => {
      fetch(API + '/api/live')
        .then(response => { if (!response.ok) throw new Error('Live channel unavailable'); return response.json(); })
        .then((data: LiveChannel) => {
          if (!active) return;
          const tiktokUrl = safeMediaUrl(data.tiktokUrl);
          const tiktokStatus = data.tiktokStatus === 'live' && isTikTokLiveUrl(tiktokUrl) ? 'live' : 'offline';
          if (data.status === 'live' && safeMediaUrl(data.playbackUrl)) {
            setLive({ ...data, playbackUrl: safeMediaUrl(data.playbackUrl)!, tiktokStatus, tiktokUrl: tiktokUrl || '' });
          } else {
            setLive({ status: 'offline', title: data.title || 'CAT CPN TV Live', description: data.description || 'Our broadcast stream will appear here when the station is on air.', playbackUrl: '', tiktokStatus, tiktokUrl: tiktokUrl || '' });
          }
        })
        .catch(() => {
          if (active) setLive({ status: 'offline', title: 'CAT CPN TV Live', description: 'Our broadcast stream will appear here when the station is on air.', playbackUrl: '', tiktokStatus: 'offline', tiktokUrl: '' });
        });
    };
    loadLiveStatus();
    const poll = window.setInterval(loadLiveStatus, 15000);
    return () => { active = false; window.clearInterval(poll); };
  }, []);

  useEffect(() => {
    let active = true;
    const refreshNews = () => {
      fetch(API + '/api/news')
        .then(response => { if (!response.ok) throw new Error('News unavailable'); return response.json(); })
        .then((data: { items?: NewsArticle[] }) => { if (active && Array.isArray(data.items)) setNews(data.items); })
        .catch(() => undefined);
    };
    refreshNews();
    const poll = window.setInterval(refreshNews, 180000);
    const onVisible = () => { if (document.visibilityState === 'visible') refreshNews(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => { active = false; window.clearInterval(poll); document.removeEventListener('visibilitychange', onVisible); };
  }, []);



  const categories = ['ALL', ...Array.from(new Set(news.map(article => article.category.trim()).filter(Boolean))).sort()];
  const anyPlatformLive = live.status === 'live';
  const filteredStories = news.filter(article =>
    (categoryFilter === 'ALL' || article.category === categoryFilter) &&
    (article.title + ' ' + article.category + ' ' + article.summary + ' ' + article.content).toLowerCase().includes(query.toLowerCase())
  );
  useEffect(() => {
    if (selectedProgramme?._id) trackView('programme', selectedProgramme._id, selectedProgramme.title);
  }, [selectedProgramme]);




  const trendingItems = news.slice(0, 5);
  const topViewedStories = [...news].sort((a, b) => Number(b.views ?? b.viewCount ?? 0) - Number(a.views ?? a.viewCount ?? 0)).slice(0, 5);
  const topViewedVideos = [...programmes].filter(item => item.videoUrl).sort((a, b) => b.views - a.views).slice(0, 5);

  return <div className="site-shell" id="top"><RouteSeo path="/" /><ThemeToggle />
    <header className="topbar">
      <a className="brand" href="#top" onClick={() => setMenuOpen(false)}><img className="brand-logo" src="/cat-cpn-tv-logo.svg" alt="CAT CPN TV logo" /><span>CAT CPN TV<small>YOUR WORLD. YOUR STORIES.</small></span></a>
      <a className="header-live-link" href="#live"><Radio size={15}/> LIVE TV</a><span className={anyPlatformLive ? "station-air-badge is-on-air" : "station-air-badge"}><i/> {anyPlatformLive ? "ON AIR" : "OFF AIR"}</span>
      <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}>{menuOpen ? <X /> : <Menu />}</button>
      <nav className={menuOpen ? "nav open" : "nav"} aria-label="Main navigation">
        <a href="#shows" onClick={() => setMenuOpen(false)}>Programs</a><a href="#catch-up" onClick={() => setMenuOpen(false)}>Videos</a><a href="#news" onClick={() => setMenuOpen(false)}>News</a><a href="#schedule" onClick={() => setMenuOpen(false)}>Schedule</a>
        <details className="nav-more"><summary>More <ChevronRight size={13}/></summary><div className="nav-more-menu">
          <a href="/education" onClick={() => setMenuOpen(false)}>Education</a><a href="/world-news" onClick={() => setMenuOpen(false)}>World News</a><a href="/entertainment" onClick={() => setMenuOpen(false)}>Entertainment</a><a href="/vod" onClick={() => setMenuOpen(false)}>On Demand</a>
        </div></details>
      </nav>
    </header>
    <main>
      <section className="live-section live-first-section" id="live" aria-label="CAT CPN TV live broadcast">
        <div className="live-first-heading"><h1>CAT CPN TV <span>Live</span></h1><span className={anyPlatformLive ? "live-now-pill is-live" : "live-now-pill"}><i/> {anyPlatformLive ? "ON AIR" : "OFF AIR"}</span></div>
        <div className="live-panel live-full-panel">{live.status === 'live' && live.playbackUrl ? <div className="live-player-wrap"><UniversalVideoPlayer url={live.playbackUrl} title="CAT CPN TV live broadcast" autoPlay logoSrc={LIVE_LOGO_SOURCES[live.logoKey || 'main'] || LIVE_LOGO_SOURCES.main} /></div> : <div className="live-waiting-screen" role="status"><div className="live-waiting-message">WE'RE COMING UP SHORTLY AFTER THE BREAK</div></div>}</div>
        <div className="live-engagement">
          <div className="live-audience"><Globe2 size={18}/><span>CAT CPN TV audience</span></div>
          <div className="live-actions" aria-label="Live audience activity">
            <button type="button" className={likedLive ? "live-action live-icon-only is-active" : "live-action live-icon-only"} aria-label={`Like, ${engagement.likes} likes`} title="Like" onClick={() => { if (!likedLive) void recordStationAction('like'); }} aria-pressed={likedLive}><ThumbsUp size={20}/><span className="live-action-count">{engagement.likes.toLocaleString()}</span></button>
            <button type="button" className={followingStation ? "live-action live-icon-only is-active" : "live-action live-icon-only"} aria-label={`Follow, ${engagement.follows} followers`} title="Follow CAT CPN TV" onClick={() => { if (!followingStation) void recordStationAction('follow'); }} aria-pressed={followingStation}><Users size={20}/><span className="live-action-count">{engagement.follows.toLocaleString()}</span></button>
            <button type="button" className="live-action live-icon-only" aria-label={`Share, ${engagement.shares} shares`} title="Share" onClick={async () => { const url = window.location.href; try { if (navigator.share) await navigator.share({ title: "CAT CPN TV", url }); else if (navigator.clipboard) await navigator.clipboard.writeText(url); else return; await recordStationAction('share'); } catch { /* A cancelled share is not counted. */ } }}><Share2 size={20}/><span className="live-action-count">{engagement.shares.toLocaleString()}</span></button>
            <span className="live-action live-watch-count" title="People currently watching"><Eye size={20}/><span className="live-action-count">{engagement.viewers.toLocaleString()}</span><span className="live-watch-label">watching now</span></span><span className="live-action live-watch-count" title="Total CAT CPN TV website visits"><Globe2 size={20}/><span className="live-action-count">{engagement.totalVisits.toLocaleString()}</span><span className="live-watch-label">total views</span></span>
          </div>
        </div>
      </section>
      <section className="trending-bar" aria-label="Trending stories">
      <span className="trending-label"><i /> TRENDING STORIES · UGANDA & WORLD</span>
      <div className="trending-track">{trendingItems.length ? trendingItems.map(article => <a href="#news" key={article._id} title={article.title}>{article.title}</a>) : <span className="trending-placeholder">Latest stories</span>}</div>
      <a className="trending-all" href="#news">ALL NEWS <ChevronRight size={14}/></a>
    </section>
      <section className="section top-viewed-section" id="most-viewed"><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> VIEWER FAVOURITES</div><h2>Most viewed <em>stories & videos.</em></h2><p className="programme-source-note">Popular picks based on recorded view counts.</p></div></div><div className="top-viewed-columns"><div><h3 className="top-viewed-subtitle">Most viewed stories</h3>{topViewedStories.length ? topViewedStories.map((item,index)=><a className="top-viewed-row" href="#news" key={item._id}><span className="top-viewed-rank">{index+1}</span>{safeMediaUrl(item.imageUrl) ? <img src={safeMediaUrl(item.imageUrl)} alt="" loading="lazy"/> : <span className="top-viewed-placeholder"><Newspaper size={20}/></span>}<span className="top-viewed-copy"><b>{item.title}</b><small>{item.category} · {Number(item.views ?? item.viewCount ?? 0).toLocaleString()} views</small></span></a>) : <p className="empty-state">Story view counts will appear here as analytics are recorded.</p>}</div><div><h3 className="top-viewed-subtitle">Most viewed videos</h3>{topViewedVideos.length ? topViewedVideos.map((item,index)=><button type="button" className="top-viewed-row top-viewed-video" key={item._id || item.title} onClick={()=>setSelectedProgramme(item)}><span className="top-viewed-rank">{index+1}</span>{safeMediaUrl(item.thumbnailUrl) ? <img src={safeMediaUrl(item.thumbnailUrl)} alt="" loading="lazy"/> : <span className="top-viewed-placeholder"><Play size={20}/></span>}<span className="top-viewed-copy"><b>{item.title}</b><small>{item.category} · {item.views.toLocaleString()} views</small></span></button>) : <p className="empty-state">Published video view counts will appear here when available.</p>}</div></div></section>
      <section className="section newsroom-section" id="news"><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> THE LATEST</div><h2>News from <em>our newsroom.</em></h2><p className="programme-source-note">Stories published by CAT CPN TV.</p></div></div>{news.length > 0 ? <div className="public-news-grid">{news.slice(0, 6).map(article => <article className="public-news-card" key={article._id}><div className="public-news-image" data-category={article.category}>{safeMediaUrl(article.imageUrl) ? <img src={safeMediaUrl(article.imageUrl)} alt={article.title} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={event => { event.currentTarget.parentElement?.classList.add("image-fallback"); event.currentTarget.remove(); }}/> : <div className="news-image-placeholder"><Newspaper size={30}/><span>{article.category || 'CAT CPN TV NEWS'}</span></div>}</div><div className="public-news-meta"><span>{article.category}</span>{article.imported && <span className="source-reported-label">SOURCE-REPORTED</span>}{article.publishedAt && <span>{new Date(article.publishedAt).toLocaleDateString()}</span>}</div><h3>{article.title}</h3><button type="button" className="news-read-button" onClick={() => { setSelectedNews(article); trackView('news', article._id, article.title); }}>Read full story <ChevronRight size={15}/></button></article>)}</div> : <p className="empty-state">No news articles have been published yet. Check back soon.</p>}</section>
      <section className="section shows-section" id="shows"><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> UGANDA & THE WORLD</div><h2>Stories worth <em>watching.</em></h2><p className="programme-source-note">Latest stories published by the CAT CPN TV newsroom, organised by category.</p></div><label className="search-box"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search stories"/></label></div>
        <div className="category-filters" aria-label="Filter stories by category">{categories.map(category => <button type="button" key={category} className={categoryFilter === category ? 'category-filter active' : 'category-filter'} onClick={() => setCategoryFilter(category)}>{category === 'ALL' ? 'All stories' : category}</button>)}</div>
        <div className="public-news-grid worth-watch-grid">{filteredStories.map(article => <article className="public-news-card worth-watch-card" key={'worth-' + article._id}><div className="public-news-image" data-category={article.category}>{safeMediaUrl(article.imageUrl) ? <img src={safeMediaUrl(article.imageUrl)} alt={article.title} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={event => { event.currentTarget.parentElement?.classList.add("image-fallback"); event.currentTarget.remove(); }}/> : <div className="news-image-placeholder"><Newspaper size={30}/><span>{article.category || 'CAT CPN TV NEWS'}</span></div>}</div><div className="public-news-meta"><span>{article.category}</span>{article.imported && <span className="source-reported-label">SOURCE-REPORTED</span>}{article.publishedAt && <time dateTime={article.publishedAt}>{new Date(article.publishedAt).toLocaleDateString()}</time>}</div><h3>{article.title}</h3>{article.summary && <p className="worth-watch-summary">{article.summary}</p>}<button type="button" className="news-read-button" onClick={() => { setSelectedNews(article); trackView('news', article._id, article.title); }}>Read full story <ChevronRight size={15}/></button></article>)}</div>
        {filteredStories.length === 0 && <p className="empty-state">{news.length ? 'No stories match this category or search.' : 'No stories published yet. Add verified Uganda and international stories in the Admin newsroom to display them here.'}</p>}
      </section>
      <CatchUpLibrary />
      <section className="schedule-band" id="schedule"><div className="schedule-icon"><Tv2 size={25}/></div><div className="schedule-content"><span className="muted-label">THE CAT CPN TV CHANNEL GUIDE</span><h2>What’s coming up</h2><p>Browse upcoming broadcasts and plan what to watch next. All times are East Africa Time (Uganda · UTC+3).</p><div className="guide-status-grid"><article className={live.status === 'live' ? 'guide-status-card is-live' : 'guide-status-card'}><span className="guide-status-label">{live.status === 'live' ? '● ON AIR NOW' : '○ BETWEEN BROADCASTS'}</span><b>{live.title || 'CAT CPN TV Live'}</b><span>{live.status === 'live' ? live.description : ''}</span></article><article className="guide-status-card guide-next-card"><span className="guide-status-label">COMING UP NEXT</span>{schedule.length > 0 ? <><b>{schedule[0].title}</b><span>{schedule[0].category} · {scheduleClock(schedule[0].scheduledAt)} EAT</span></> : <><b>Programme to be announced</b><span>Check back for the next scheduled broadcast.</span></>}</article></div>{schedule.length > 0 ? <div className="public-schedule-list"><h3 className="guide-list-heading">UPCOMING PROGRAMMES</h3>{schedule.map((item, index) => <div className="schedule-entry" key={item.title + item.scheduledAt}>{(index === 0 || scheduleDay(schedule[index - 1].scheduledAt) !== scheduleDay(item.scheduledAt)) && <h3 className="schedule-day-heading">{scheduleDay(item.scheduledAt)}</h3>}<article className="public-schedule-item"><time className="public-schedule-date" dateTime={item.scheduledAt}>{scheduleClock(item.scheduledAt)}</time><div><b>{item.title}</b><span>{item.category} · {scheduleDate(item.scheduledAt)}</span></div></article></div>)}</div> : <p className="schedule-placeholder">No upcoming programmes have been scheduled yet. Check back soon.</p>}</div><a className="schedule-note" href="#shows">EXPLORE PROGRAMMES <ChevronRight size={17}/></a></section>
    </main>
    {selectedNews && <div className="watch-modal-backdrop news-story-backdrop" onClick={() => setSelectedNews(null)}><article className="watch-modal news-story-modal" role="dialog" aria-modal="true" aria-label={selectedNews.title} onClick={event => event.stopPropagation()}><header className="watch-modal-header"><div><span className="muted-label">CAT CPN TV · {selectedNews.category.toUpperCase()}</span><h2>{selectedNews.title}</h2><p className="news-story-date">{selectedNews.publishedAt ? new Date(selectedNews.publishedAt).toLocaleString() : 'Latest update'} {selectedNews.imported ? '· SOURCE-REPORTED' : '· CAT CPN TV REPORT'}</p></div><button type="button" onClick={() => setSelectedNews(null)} aria-label="Close story"><X size={20}/></button></header>{safeMediaUrl(selectedNews.imageUrl) && <img className="news-story-hero" src={safeMediaUrl(selectedNews.imageUrl)} alt={selectedNews.title} loading="eager"/>}{selectedNews.summary && <p className="news-story-summary">{selectedNews.summary}</p>}{safeMediaUrl(selectedNews.videoUrl) && <div className="news-story-video"><UniversalVideoPlayer url={selectedNews.videoUrl} title={selectedNews.title + ' news video'} poster={selectedNews.imageUrl} /></div>}<div className="public-news-content news-story-body">{selectedNews.content}</div>{selectedNews.sourceUrl && <p className="news-source-credit">Reporting reference: <a href={selectedNews.sourceUrl} target="_blank" rel="noopener noreferrer">{selectedNews.sourceName || 'Original publisher'}</a></p>}</article></div>}
    {selectedProgramme && <div className="watch-modal-backdrop" onClick={() => setSelectedProgramme(null)}><section className="watch-modal" role="dialog" aria-modal="true" aria-label={selectedProgramme.title} onClick={event => event.stopPropagation()}><header className="watch-modal-header"><div><span className="muted-label">CAT CPN TV · PROGRAMME</span><h2>{selectedProgramme.title}</h2></div><button type="button" onClick={() => setSelectedProgramme(null)} aria-label="Close player"><X size={20}/></button></header>{selectedProgramme.videoUrl ? <div className="watch-modal-video-frame"><UniversalVideoPlayer url={selectedProgramme.videoUrl} title={selectedProgramme.title} poster={selectedProgramme.thumbnailUrl} autoPlay /></div> : <div className="watch-modal-empty"><Film size={34}/><h3>Episode coming soon</h3><p>This programme has been listed, but its recorded video has not been added yet.</p></div>}<p className="watch-modal-description">{selectedProgramme.description}</p></section></div>}
    <footer className="reference-footer icon-only-footer" id="about-station"><div className="footer-social-links" aria-label="CAT CPN TV social media"><a href="https://www.youtube.com/@cat-cpntv" target="_blank" rel="noreferrer" aria-label="YouTube"><img src="https://cdn.simpleicons.org/youtube/FF0033" alt=""/></a><a href="https://www.facebook.com/l/6lp1kJRRR" target="_blank" rel="noreferrer" aria-label="Facebook"><img src="https://cdn.simpleicons.org/facebook/1877F2" alt=""/></a><a href="https://www.instagram.com/catphoenix3/" target="_blank" rel="noreferrer" aria-label="Instagram"><img src="https://cdn.simpleicons.org/instagram/E4405F" alt=""/></a><a href="https://www.tiktok.com/@catphoenix3" target="_blank" rel="noreferrer" aria-label="TikTok"><img src="https://cdn.simpleicons.org/tiktok/FFFFFF" alt=""/></a><a href="https://t.me/Catcpn3" target="_blank" rel="noreferrer" aria-label="Telegram"><img src="https://cdn.simpleicons.org/telegram/26A5E4" alt=""/></a></div></footer>
  </div>;
}
