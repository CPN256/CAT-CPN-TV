import { useEffect, useRef, useState } from 'react';
import Admin from './Admin';
import ReporterPortal from './ReporterPortal';
import NewsroomDashboard from './NewsroomDashboard';
import GraphicsStudio from './GraphicsStudio';
import BroadcastControlRoom from './BroadcastControlRoom';
import CollaborationCentre from './CollaborationCentre';
import ProgrammeGuide from './ProgrammeGuide';
import VideoOnDemand from './VideoOnDemand';
import MoviesDocumentaries from './MoviesDocumentaries';
import SportsDesk from './SportsDesk';
import FootballLive from './FootballLive';
import EducationDesk from './EducationDesk';
import BusinessTechDesk from './BusinessTechDesk';
import WorldNewsDesk from './WorldNewsDesk';
import CommunityDesk from './CommunityDesk';
import WeatherTravelDesk from './WeatherTravelDesk';
import KidsFamilyDesk from './KidsFamilyDesk';
import EntertainmentDesk from './EntertainmentDesk';
import LegalPages from './LegalPages';
import EditorialSections from './EditorialSections';
import CatchUpLibrary from './CatchUpLibrary';
import ThemeToggle from './ThemeToggle';
import { PartnershipSection, SocialChannels } from './StationOperations';
import { Play, Radio, Menu, Search, Clock3, Globe2, Tv2, ChevronRight, X, Film, Newspaper, Trophy, GraduationCap, Music2 } from 'lucide-react';
import Hls from 'hls.js';

type Programme = { _id?: string; title: string; contentType?: 'programme' | 'movie' | 'documentary'; category: string; description?: string; scheduledAt?: string | null; videoUrl?: string; thumbnailUrl?: string };
type ScheduleProgramme = { title: string; category: string; scheduledAt: string };
type NewsArticle = { _id: string; title: string; category: string; summary: string; content: string; imageUrl?: string; publishedAt?: string };
type LiveChannel = { status: 'offline' | 'live'; title: string; description: string; playbackUrl: string; tiktokStatus?: 'offline' | 'live'; tiktokUrl?: string };
type DisplayProgramme = { _id?: string; category: string; title: string; description: string; time: string; tone: string; videoUrl?: string; thumbnailUrl?: string };
const API = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || '';
function trackView(contentType: 'programme' | 'news', contentId: string | undefined, title: string) { if (!contentId) return; void fetch(API + '/api/analytics/view', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contentType, contentId, title }) }).catch(() => undefined); }
const fallbackProgrammes: DisplayProgramme[] = [
  { category: 'NEWS', title: 'The World in Focus', description: 'Stories and perspectives shaping the world.', time: 'Daily · 7:00 PM', tone: 'news' },
  { category: 'CULTURE', title: 'The Culture Lounge', description: 'Music, people, creativity and culture.', time: 'Fridays · 8:30 PM', tone: 'culture' },
  { category: 'SPORTS', title: 'The Matchday Review', description: 'A fresh look at the biggest sporting moments.', time: 'Weekends · 6:00 PM', tone: 'sports' },
];
function safeMediaUrl(value?: string) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}
function youtubeEmbedUrl(value?: string) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:') return undefined;
    const host = url.hostname.toLowerCase();
    let videoId = '';
    if (host === 'youtu.be') videoId = url.pathname.split('/').filter(Boolean)[0] || '';
    else if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(host)) {
      videoId = url.searchParams.get('v') || url.pathname.match(/^\/(?:embed|live|shorts)\/([\w-]{11})/)?.[1] || '';
    }
    return /^[\w-]{11}$/.test(videoId) ? `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1` : undefined;
  } catch { return undefined; }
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
  if (window.location.pathname.startsWith('/admin')) return <Admin />;
  if (window.location.pathname === '/reporter') return <ReporterPortal />;
  if (window.location.pathname === '/newsroom') return <NewsroomDashboard />;
  if (window.location.pathname === '/graphics') return <GraphicsStudio />;
  if (window.location.pathname === '/control-room') return <BroadcastControlRoom />;
  if (window.location.pathname === '/collaboration') return <CollaborationCentre />;
  if (window.location.pathname === '/guide') return <ProgrammeGuide />;
  if (window.location.pathname === '/vod') return <VideoOnDemand />;
  if (window.location.pathname === '/movies') return <MoviesDocumentaries />;
  if (window.location.pathname === '/sports') return <SportsDesk />;
  if (window.location.pathname === '/football-live') return <FootballLive />;
  if (window.location.pathname === '/education') return <EducationDesk />;
  if (window.location.pathname === '/business-tech') return <BusinessTechDesk />;
  if (window.location.pathname === '/world-news') return <WorldNewsDesk />;
  if (window.location.pathname === '/community') return <CommunityDesk />;
  if (window.location.pathname === '/weather-travel') return <WeatherTravelDesk />;
  if (window.location.pathname === '/kids-family') return <KidsFamilyDesk />;
  if (window.location.pathname === '/entertainment') return <EntertainmentDesk />;
  if (window.location.pathname === '/editorial-desk') return <ReporterPortal reviewOnly />;
  if (['/privacy', '/terms', '/copyright', '/editorial', '/contact-policy'].includes(window.location.pathname)) return <LegalPages />;
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [programmes, setProgrammes] = useState<DisplayProgramme[]>(fallbackProgrammes);
  const [programmeSource, setProgrammeSource] = useState<'sample' | 'live'>('sample');
  const [schedule, setSchedule] = useState<ScheduleProgramme[]>([]);
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [live, setLive] = useState<LiveChannel>({ status: 'offline', title: 'CAT CPN TV Live', description: 'Our broadcast stream will appear here when the station is on air.', playbackUrl: '', tiktokStatus: 'offline', tiktokUrl: '' });
  const livePlayerRef = useRef<HTMLVideoElement>(null);
  const [selectedProgramme, setSelectedProgramme] = useState<DisplayProgramme | null>(null);
  const playerRef = useRef<HTMLVideoElement>(null);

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
          thumbnailUrl: safeMediaUrl(item.thumbnailUrl)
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
    fetch(API + '/api/live')
      .then(response => { if (!response.ok) throw new Error('Live channel unavailable'); return response.json(); })
      .then((data: LiveChannel) => { if (!active) return; const tiktokUrl = safeMediaUrl(data.tiktokUrl); const tiktokStatus = data.tiktokStatus === 'live' && isTikTokLiveUrl(tiktokUrl) ? 'live' : 'offline'; if (data.status === 'live' && safeMediaUrl(data.playbackUrl)) setLive({ ...data, playbackUrl: safeMediaUrl(data.playbackUrl)!, tiktokStatus, tiktokUrl: tiktokUrl || '' }); else setLive({ status: 'offline', title: data.title || 'CAT CPN TV Live', description: data.description || 'Our broadcast stream will appear here when the station is on air.', playbackUrl: '', tiktokStatus, tiktokUrl: tiktokUrl || '' }); })
      .catch(() => { if (active) setLive({ status: 'offline', title: 'CAT CPN TV Live', description: 'Our broadcast stream will appear here when the station is on air.', playbackUrl: '', tiktokStatus: 'offline', tiktokUrl: '' }); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    fetch(API + '/api/news').then(response => { if (!response.ok) throw new Error('News unavailable'); return response.json(); })
      .then((data: { items?: NewsArticle[] }) => { if (active && Array.isArray(data.items)) setNews(data.items); })
      .catch(() => { if (active) setNews([]); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const video = livePlayerRef.current;
    const source = live.status === 'live' ? live.playbackUrl : '';
    if (!video || !source) return;
    let hls: Hls | undefined;
    if (source.includes('.m3u8') && Hls.isSupported()) {
      hls = new Hls();
      hls.loadSource(source);
      hls.attachMedia(video);
    } else {
      video.src = source;
    }
    return () => { hls?.destroy(); video.pause(); video.removeAttribute('src'); video.load(); };
  }, [live.status, live.playbackUrl]);

  const categories = ['ALL', ...Array.from(new Set(programmes.map(p => p.category))).sort()];
  const featuredProgramme = programmes.find(programme => programme.videoUrl) || programmes[0];
  const anyPlatformLive = live.status === 'live';
  const filtered = programmes.filter(p => (categoryFilter === 'ALL' || p.category === categoryFilter) && (p.title + p.category + p.description).toLowerCase().includes(query.toLowerCase()));
  useEffect(() => {
    if (selectedProgramme?._id) trackView('programme', selectedProgramme._id, selectedProgramme.title);
  }, [selectedProgramme]);

  useEffect(() => {
    const video = playerRef.current;
    const source = selectedProgramme?.videoUrl;
    if (!video || !source) return;
    let hls: Hls | undefined;
    if (source.includes('.m3u8') && Hls.isSupported()) {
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
  }, [selectedProgramme]);


  const trendingItems = news.slice(0, 5);

  return <div className="site-shell"><ThemeToggle />
    <section className="trending-bar" aria-label="Trending stories">
      <span className="trending-label"><i /> TRENDING STORIES</span>
      <div className="trending-track">{trendingItems.length ? trendingItems.map(article => <a href="#news" key={article._id} title={article.title}>{article.title}</a>) : <span className="trending-placeholder">Latest newsroom headlines will appear here as stories are published.</span>}</div>
      <a className="trending-all" href="#news">ALL NEWS <ChevronRight size={14}/></a>
    </section>
    <header className="topbar">
      <a className="brand" href="#"><img className="brand-logo" src="/cat-cpn-tv-logo.svg" alt="" /><span>CAT CPN <b>TV</b><small>YOUR WORLD. YOUR STORIES.</small></span></a>
      <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu" aria-expanded={menuOpen}><Menu /></button>
      <nav className={menuOpen ? 'nav open' : 'nav'}>
        <a href="#live" onClick={() => setMenuOpen(false)}>Live TV</a><a href="#news" onClick={() => setMenuOpen(false)}>News</a><a href="#shows" onClick={() => setMenuOpen(false)}>Shows</a><a href="/sports" onClick={() => setMenuOpen(false)}>Sports</a><a href="/football-live" onClick={() => setMenuOpen(false)}>Football Live</a><a href="/education" onClick={() => setMenuOpen(false)}>Education</a><a href="/business-tech" onClick={() => setMenuOpen(false)}>Business & Technology</a><a href="/world-news" onClick={() => setMenuOpen(false)}>World News</a><a href="/community" onClick={() => setMenuOpen(false)}>Community</a><a href="/weather-travel" onClick={() => setMenuOpen(false)}>Weather & Travel</a><a href="/kids-family" onClick={() => setMenuOpen(false)}>Kids & Family</a><a href="/entertainment" onClick={() => setMenuOpen(false)}>Entertainment</a><a href="/vod" onClick={() => setMenuOpen(false)}>On Demand</a><a href="/movies" onClick={() => setMenuOpen(false)}>Movies & Docs</a><a href="#catch-up" onClick={() => setMenuOpen(false)}>Catch-up</a><a href="/guide" onClick={() => setMenuOpen(false)}>TV Guide</a><a href="#about" onClick={() => setMenuOpen(false)}>About</a><a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a><a href="/reporter" onClick={() => setMenuOpen(false)}>Reporter Portal</a><a href="/admin" onClick={() => setMenuOpen(false)}>Admin</a>
      </nav>
      <a className="watch-button" href="#live"><Play size={15} fill="currentColor"/> Watch now</a>
    </header>
    <main>
      <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"/> INDEPENDENT. CONNECTED. GLOBAL.</div>
          <h1>Your world.<br/><em>Your stories.</em><br/>Your TV.</h1>
          <p>News, culture, sport and entertainment — bringing stories closer to you, wherever you are.</p>
          <div className="hero-actions"><a className="primary-button" href="#live"><Play size={16} fill="currentColor"/> Explore live TV</a><a className="text-link" href="#shows">Discover programmes <ChevronRight size={16}/></a></div>
        </div>
        <div className="hero-art"><div className="orb orb-one"/><div className="orb orb-two"/><div className="screen-card"><div className="screen-top"><span>CAT CPN TV</span><span className="signal"><i/> {live.status === 'live' ? 'ON AIR' : 'CHANNEL STANDBY'}</span></div><div className="screen-center"><div className="play-ring"><Play fill="currentColor" size={26}/></div><strong>THE WORLD<br/>IS YOUR STAGE.</strong><span>Stories without borders.</span></div><div className="screen-bottom"><span>LIVE • GLOBAL • CONNECTED</span><span>01 / 04</span></div></div><div className="floating-tag"><Globe2 size={16}/> Available worldwide</div></div>
        <div className="hero-foot"><span>01 — A NEW VIEW</span><span>MADE IN UGANDA · WATCH ANYWHERE</span></div>
      </section>
      <section className="live-section section" id="live"><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> THE BROADCAST</div><h2>Live on <em>CAT CPN TV</em></h2></div><span className="status-pill"><i/> {anyPlatformLive ? 'ON AIR' : 'CHANNEL STANDBY'}</span></div>
        <div className="live-panel">{live.status === 'live' && youtubeEmbedUrl(live.playbackUrl) ? <div className="live-player-wrap"><iframe src={youtubeEmbedUrl(live.playbackUrl)} title="CAT CPN TV live broadcast" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen style={{ width: '100%', aspectRatio: '16 / 9', border: 0, display: 'block' }} /></div> : live.status === 'live' && live.playbackUrl ? <div className="live-player-wrap"><video ref={livePlayerRef} controls playsInline autoPlay aria-label="CAT CPN TV live broadcast">Your browser does not support live video playback.</video></div> : <div className="live-visual"><div className="live-logo">CAT CPN <b>TV</b></div><div className="live-play"><Radio size={30}/></div><span className="live-label">LIVE CHANNEL</span></div>}<div className="live-info"><span className="muted-label">{live.status === 'live' ? 'NOW BROADCASTING' : 'OUR LIVE CHANNEL'}</span><h3>{live.status === 'live' ? live.title : 'We’re getting ready to go live.'}</h3><p>{live.description || (live.status === 'live' ? 'Watch the CAT CPN TV broadcast.' : 'Our broadcast stream will appear here when the station is on air.')}</p><a className="text-link" href="#schedule">View broadcast schedule <ChevronRight size={16}/></a></div></div>
        <div className="platform-live-grid" aria-label="CAT CPN TV streaming platforms">
          <article className="platform-live-card youtube-platform">
            <div className="platform-live-icon"><Play size={22} fill="currentColor"/></div>
            <div className="platform-live-copy">
              <span className="platform-status-label"><i className={live.status === 'live' ? 'platform-status-dot is-live' : 'platform-status-dot'}/>{live.status === 'live' ? 'BROADCAST AVAILABLE' : 'CHANNEL UPDATES'}</span>
              <h3>YouTube LIVE</h3>
              <p>{live.status === 'live' ? 'The public broadcast is configured. Watch directly in the CAT CPN TV player above.' : 'The main CAT CPN TV broadcast is currently offline. Follow the channel for programme announcements.'}</p>
            </div>
            <span className="platform-live-link platform-inline-note">{live.status === 'live' ? 'Watch in the CAT CPN TV player above' : 'YouTube player will appear here when the channel is live'}</span>
          </article>
          <article className="platform-live-card tiktok-platform">
            <div className="platform-live-icon"><Music2 size={22}/></div>
            <div className="platform-live-copy">
              <span className="platform-status-label"><i className={live.tiktokStatus === 'live' ? 'platform-status-dot is-live' : 'platform-status-dot'}/>{live.tiktokStatus === 'live' ? 'PUBLIC LIVE LINK' : 'CHANNEL UPDATES'}</span>
              <h3>TikTok LIVE</h3>
              <p>{live.tiktokStatus === 'live' ? 'A public TikTok LIVE has been announced. This page will show its status; TikTok does not currently provide an official external LIVE player for embedding here.' : 'No public TikTok LIVE link is currently announced. Follow CAT CPN for short clips and LIVE announcements.'}</p>
            </div>
            <span className="platform-live-link platform-inline-note">{live.tiktokStatus === 'live' ? 'TikTok LIVE status only · no official in-site LIVE player available' : 'TikTok LIVE will be shown here if an official embeddable player becomes available'}</span>
          </article>
        </div>
      </section>
            <section className="section newsroom-section" id="news"><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> THE LATEST</div><h2>News from <em>our newsroom.</em></h2><p className="programme-source-note">Stories published by CAT CPN TV.</p></div></div>{news.length > 0 ? <div className="public-news-grid">{news.map(article => <article className="public-news-card" key={article._id}><div className="public-news-image" data-category={article.category}>{safeMediaUrl(article.imageUrl) ? <img src={safeMediaUrl(article.imageUrl)} alt={article.title} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={event => { event.currentTarget.parentElement?.classList.add("image-fallback"); event.currentTarget.remove(); }}/> : <div className="news-image-placeholder"><Newspaper size={30}/><span>{article.category || 'CAT CPN TV NEWS'}</span></div>}</div><div className="public-news-meta">{article.category}{article.publishedAt && <span>{new Date(article.publishedAt).toLocaleDateString()}</span>}</div><h3>{article.title}</h3><p>{article.summary}</p><details onToggle={event => { if (event.currentTarget.open) trackView('news', article._id, article.title); }}><summary>Read story</summary><div className="public-news-content">{article.content}</div></details></article>)}</div> : <p className="empty-state">No news articles have been published yet. Check back soon.</p>}</section>
      <section className="network-strip section" aria-label="CAT CPN TV network categories">
        <div className="network-strip-heading"><span className="muted-label">ONE NETWORK. MANY PERSPECTIVES.</span><p>From Uganda to audiences everywhere.</p></div>
        <div className="network-pillars">
          <a className="network-pillar" href="#news"><span className="network-pillar-icon"><Newspaper size={21}/></span><span><b>World & local news</b><small>Stories that matter</small></span><ChevronRight size={16}/></a>
          <a className="network-pillar" href="#shows"><span className="network-pillar-icon"><Trophy size={21}/></span><span><b>Sports & events</b><small>Moments worth sharing</small></span><ChevronRight size={16}/></a>
          <a className="network-pillar" href="/entertainment"><span className="network-pillar-icon"><Film size={21}/></span><span><b>Shows & entertainment</b><small>Watch on your time</small></span><ChevronRight size={16}/></a>
          <a className="network-pillar" href="/education"><span className="network-pillar-icon"><GraduationCap size={21}/></span><span><b>Learning & culture</b><small>Ideas without borders</small></span><ChevronRight size={16}/></a>
          <a className="network-pillar" href="#shows"><span className="network-pillar-icon"><Music2 size={21}/></span><span><b>Music & lifestyle</b><small>Discover new voices</small></span><ChevronRight size={16}/></a>
        </div>
      </section>
      <EditorialSections />
      {featuredProgramme && <section className="featured-section section" aria-label="Featured programme"><div className="featured-copy"><span className="muted-label">FEATURED ON CAT CPN TV</span><h2>{featuredProgramme.title}</h2><p>{featuredProgramme.description}</p><div className="featured-meta"><span>{featuredProgramme.category}</span><span>{featuredProgramme.time}</span></div><button type="button" className="primary-button" onClick={() => setSelectedProgramme(featuredProgramme)}><Play size={15} fill="currentColor"/> {featuredProgramme.videoUrl ? 'Watch programme' : 'Explore programme'}</button></div><div className="featured-art" style={featuredProgramme.thumbnailUrl ? { backgroundImage: 'linear-gradient(0deg,rgba(5,10,20,.55),rgba(5,10,20,.08)),url("' + featuredProgramme.thumbnailUrl + '")' } : undefined}><span>CAT CPN TV · FEATURED</span><strong>{featuredProgramme.category}</strong><div className="featured-play"><Play size={22} fill="currentColor"/></div></div></section>}
      <CatchUpLibrary />
      <section className="section shows-section" id="shows"><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> WHAT'S ON</div><h2>Stories worth <em>watching.</em></h2><p className="programme-source-note">{programmeSource === 'live' ? 'Showing programmes published by CAT CPN TV.' : 'Featured programmes · sample lineup'}</p></div><label className="search-box"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a programme"/></label></div>
        <div className="category-filters" aria-label="Filter programmes by category">{categories.map(category => <button type="button" key={category} className={categoryFilter === category ? 'category-filter active' : 'category-filter'} onClick={() => setCategoryFilter(category)}>{category === 'ALL' ? 'All programmes' : category}</button>)}</div>
        <div className="programme-grid">{filtered.map((p,i) => <article className="programme-card" key={p.title}><div className={'programme-art '+p.tone} style={p.thumbnailUrl ? { backgroundImage: 'linear-gradient(0deg,rgba(5,10,20,.25),rgba(5,10,20,.05)),url("' + p.thumbnailUrl + '")', backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}><span>0{i+1}</span><div className="art-word">{p.category}</div><button className="art-play" type="button" aria-label={p.videoUrl ? `Play ${p.title}` : `View ${p.title}`} onClick={() => setSelectedProgramme(p)}><Play size={17} fill="currentColor"/></button></div><div className="programme-meta">{p.category}<span><Clock3 size={13}/>{p.time}</span></div><h3>{p.title}</h3><p>{p.description}</p></article>)}</div>
        {filtered.length === 0 && <p className="empty-state">No programmes match that search.</p>}
      </section>
      <section className="schedule-band" id="schedule"><div className="schedule-icon"><Tv2 size={25}/></div><div className="schedule-content"><span className="muted-label">THE CAT CPN TV CHANNEL GUIDE</span><h2>What’s coming up</h2><p>Browse upcoming broadcasts and plan what to watch next. All times are East Africa Time (Uganda · UTC+3).</p><div className="guide-status-grid"><article className={live.status === 'live' ? 'guide-status-card is-live' : 'guide-status-card'}><span className="guide-status-label">{live.status === 'live' ? '● ON AIR NOW' : '○ CURRENTLY OFF AIR'}</span><b>{live.title || 'CAT CPN TV Live'}</b><span>{live.status === 'live' ? live.description : 'The live channel is waiting for its next broadcast.'}</span></article><article className="guide-status-card guide-next-card"><span className="guide-status-label">COMING UP NEXT</span>{schedule.length > 0 ? <><b>{schedule[0].title}</b><span>{schedule[0].category} · {scheduleClock(schedule[0].scheduledAt)} EAT</span></> : <><b>Programme to be announced</b><span>Check back for the next scheduled broadcast.</span></>}</article></div>{schedule.length > 0 ? <div className="public-schedule-list"><h3 className="guide-list-heading">UPCOMING PROGRAMMES</h3>{schedule.map((item, index) => <div className="schedule-entry" key={item.title + item.scheduledAt}>{(index === 0 || scheduleDay(schedule[index - 1].scheduledAt) !== scheduleDay(item.scheduledAt)) && <h3 className="schedule-day-heading">{scheduleDay(item.scheduledAt)}</h3>}<article className="public-schedule-item"><time className="public-schedule-date" dateTime={item.scheduledAt}>{scheduleClock(item.scheduledAt)}</time><div><b>{item.title}</b><span>{item.category} · {scheduleDate(item.scheduledAt)}</span></div></article></div>)}</div> : <p className="schedule-placeholder">No upcoming programmes have been scheduled yet. Check back soon.</p>}</div><a className="schedule-note" href="#shows">EXPLORE PROGRAMMES <ChevronRight size={17}/></a></section>
      <PartnershipSection />
      <section className="about-section section" id="about"><div className="eyebrow"><span className="eyebrow-line"/> OUR MISSION</div><h2>A wider view.<br/><em>A world of voices.</em></h2><p>CAT CPN TV is an independent digital television project built to connect audiences through informative, creative and entertaining programmes. Made in Uganda. Made for a worldwide audience.</p><div className="presenter-profile"><img src="/cat-phoenix-chief-presenter.jpg" alt="Portrait of Oundo Nelson, known as CAT PHOENIX, Chief Presenter of CAT CPN TV" loading="lazy" decoding="async" width="420" height="560" /><div className="presenter-profile-copy"><span className="muted-label">MEET THE PRESENTER</span><h3>Oundo Nelson <em>CAT PHOENIX</em></h3><strong>Chief Presenter · CAT CPN TV</strong><p>Creator of CAT CPN TV, an independent digital television project made in Uganda for a worldwide audience.</p></div></div><div className="about-stats"><div><strong>ON DEMAND</strong><span>Recorded programmes</span></div><div><strong>GLOBAL</strong><span>Our audience</span></div><div><strong>UGANDA</strong><span>Our home</span></div></div></section>
      <SocialChannels />
      <section className="contact-section section" id="contact">
        <div className="contact-card">
          <div className="contact-copy">
            <div className="eyebrow"><span className="eyebrow-line"/> CONTACT</div>
            <h2>Contact <em>CAT CPN TV.</em></h2>
            <div className="contact-actions">
              <a className="primary-button contact-whatsapp" href="https://wa.me/256750713834" target="_blank" rel="noreferrer" aria-label="WhatsApp CAT CPN TV at +256 750 713 834">
                <img src="https://cdn.simpleicons.org/whatsapp/25D366" alt="" /> +256 750 713 834
              </a>
              <a className="text-link" href="https://www.youtube.com/@cat-cpntv" target="_blank" rel="noreferrer" aria-label="Open CAT CPN TV YouTube channel">
                <img className="contact-youtube-icon" src="https://cdn.simpleicons.org/youtube/FF0033" alt="" /> YouTube
              </a>
            </div>
          </div>
          <div className="contact-side">
            <img src="/cat-cpn-tv-logo.svg" alt="CAT CPN TV logo" />
            <span>MADE IN UGANDA</span>
            <strong>YOUR WORLD.<br/>YOUR STORIES.<br/>YOUR TV.</strong>
          </div>
        </div>
      </section>
    </main>
    {selectedProgramme && <div className="watch-modal-backdrop" onClick={() => setSelectedProgramme(null)}><section className="watch-modal" role="dialog" aria-modal="true" aria-label={selectedProgramme.title} onClick={event => event.stopPropagation()}><header className="watch-modal-header"><div><span className="muted-label">CAT CPN TV · PROGRAMME</span><h2>{selectedProgramme.title}</h2></div><button type="button" onClick={() => setSelectedProgramme(null)} aria-label="Close player"><X size={20}/></button></header>{selectedProgramme.videoUrl ? <video ref={playerRef} controls playsInline poster={selectedProgramme.thumbnailUrl || undefined}>Your browser does not support video playback.</video> : <div className="watch-modal-empty"><Film size={34}/><h3>Episode coming soon</h3><p>This programme has been listed, but its recorded video has not been added yet.</p></div>}<p className="watch-modal-description">{selectedProgramme.description}</p></section></div>}
    <footer><a className="brand" href="#"><img className="brand-logo" src="/cat-cpn-tv-logo.svg" alt="" /><span>CAT CPN <b>TV</b><small>YOUR WORLD. YOUR STORIES.</small></span></a><span>© {new Date().getFullYear()} CAT CPN TV. All rights reserved.</span><div className="footer-links"><a href="https://www.youtube.com/@cat-cpntv" target="_blank" rel="noreferrer">YouTube channel</a><a href="#contact">Contact & updates</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/copyright">Copyright</a><a href="/editorial">Editorial policy</a><a href="/contact-policy">Complaints</a><a href="/admin">Station team</a></div><a href="https://catcpn.cc.cd">A CAT CPN NETWORK</a></footer>
  </div>;
}
