import { useEffect, useRef, useState, type FormEvent } from 'react';
import UniversalVideoPlayer from './UniversalVideoPlayer';
import ThemeToggle from './ThemeToggle';
import StationOperations from './StationOperations';
import AnalyticsDashboard from './AnalyticsDashboard';
import AdminOverview from './AdminOverview';
import AdvertisingManager from './AdvertisingManager';
import MediaLibrary from './MediaLibrary';
import FootballVideoManager from './FootballVideoManager';
import MediaAssetPicker from './MediaAssetPicker';
import ProductionWorkspace from './ProductionWorkspace';
import StaffAnnouncements from './StaffAnnouncements';
import { Activity, Megaphone, Film, CalendarDays, Clapperboard, LayoutDashboard, LogOut, Menu, Plus, Radio, Settings, Video, X, LockKeyhole, Search, FileText, MonitorPlay, Users, Tv2, Cpu, Globe2, MapPin, CloudSun, Heart } from 'lucide-react';

type Staff = { email: string; role: 'admin' | 'editor' | 'producer' | 'presenter' | 'reporter' };
type StaffAccount = { _id: string; email: string; role: 'admin' | 'editor' | 'producer' | 'presenter' | 'reporter'; active: boolean };
type Programme = { _id: string; title: string; contentType?: 'programme' | 'movie' | 'documentary' | 'short'; category: string; status: 'published' | 'draft'; scheduledAt?: string | null; description?: string; videoUrl?: string; thumbnailUrl?: string; seriesTitle?: string; seasonNumber?: number; episodeNumber?: number };
type NewsItem = { _id: string; title: string; category: string; summary: string; content: string; imageUrl?: string; videoUrl?: string; status: 'published' | 'draft' };
type LiveSettings = { title: string; description: string; status: 'offline' | 'live'; playbackUrl: string; logoKey: string; tiktokStatus: 'offline' | 'live'; tiktokUrl: string };
const LIVE_LOGO_OPTIONS = [
  { key: 'main', label: 'CAT CPN TV', src: '/cat-cpn-tv-logo.svg', description: 'Main station identity' },
  { key: 'news', label: 'CAT CPN NEWS', src: '/cat-cpn-news-logo.svg', description: 'News and current affairs' },
  { key: 'sports', label: 'CAT CPN SPORTS', src: '/cat-cpn-sports-logo.svg', description: 'Sports broadcasts' },
  { key: 'entertainment', label: 'CAT CPN ENTERTAINMENT', src: '/cat-cpn-entertainment-logo.svg', description: 'Entertainment programmes' },
  { key: 'world', label: 'CAT CPN WORLD', src: '/cat-cpn-world-logo.svg', description: 'International coverage' },
  { key: 'compact', label: 'CAT CPN COMPACT', src: '/cat-cpn-tv-watermark.svg', description: 'Compact corner watermark' }
];
const API = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || '';
function youtubeEmbedUrl(value?: string) {
  if (!value) return undefined;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:') return undefined;
    const host = url.hostname.toLowerCase().startsWith('www.') ? url.hostname.toLowerCase().slice(4) : url.hostname.toLowerCase();
    const allowedHosts = ['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com', 'youtu.be'];
    if (!allowedHosts.includes(host)) return undefined;
    const segments = url.pathname.split('/').filter(Boolean);
    let videoId = host === 'youtu.be' ? (segments[0] || '') : (url.searchParams.get('v') || '');
    if (!videoId && ['embed', 'live', 'shorts', 'v'].includes(segments[0] || '')) videoId = segments[1] || '';
    const validVideoId = /^[A-Za-z0-9_-]{11}$/.test(videoId);
    const listId = url.searchParams.get('list') || '';
    if (validVideoId) {
      const params = new URLSearchParams({ autoplay: '1', mute: '1', playsinline: '1' });
      if (listId) params.set('list', listId);
      return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
    }
    if (listId && /^[A-Za-z0-9_-]+$/.test(listId)) {
      return `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(listId)}`;
    }
    return undefined;
  } catch {
    return undefined;
  }
}
const SCHEDULE_TIME_ZONE = 'Africa/Kampala';
function toLocalDateTime(value?: string | null) {
  if (!value) return '';
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return '';
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: SCHEDULE_TIME_ZONE, year: 'numeric', month: '2-digit',
    day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(date);
  const part = (type: string) => parts.find(item => item.type === type)?.value || '';
  return `${part('year')}-${part('month')}-${part('day')}T${part('hour')}:${part('minute')}`;
}
function fromKampalaDateTime(value: string) {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const [, year, month, day, hour, minute] = match;
  return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour) - 3, Number(minute))).toISOString();
}
function formatKampalaDateTime(value?: string | null) {
  if (!value) return 'Time not set';
  const date = new Date(value);
  return Number.isFinite(date.getTime())
    ? new Intl.DateTimeFormat(undefined, { timeZone: SCHEDULE_TIME_ZONE, dateStyle: 'medium', timeStyle: 'short' }).format(date) + ' EAT'
    : 'Time not set';
}
async function api(path: string, options: RequestInit = {}) {
  const response = await fetch(API + path, { ...options, credentials: 'include', headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'The request could not be completed.');
  return data;
}

export default function Admin() {
  const [staff, setStaff] = useState<Staff | null>(null);
  const [items, setItems] = useState<Programme[]>([]);
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [newsSearch, setNewsSearch] = useState('');
  const [newsStatusFilter, setNewsStatusFilter] = useState<'all' | 'draft' | 'published'>('all');
  const [staffItems, setStaffItems] = useState<StaffAccount[]>([]);
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [staffRole, setStaffRole] = useState<'editor' | 'producer' | 'presenter' | 'reporter'>('editor');
  const [editingProgramme, setEditingProgramme] = useState<Programme | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContentType, setEditContentType] = useState<'programme' | 'movie' | 'documentary' | 'short'>('programme');
  const [editCategory, setEditCategory] = useState('News');
  const [editDescription, setEditDescription] = useState('');
  const [editSeriesTitle, setEditSeriesTitle] = useState('');
  const [editSeasonNumber, setEditSeasonNumber] = useState('1');
  const [editEpisodeNumber, setEditEpisodeNumber] = useState('1');
  const [editVideoUrl, setEditVideoUrl] = useState('');
  const [editThumbnailUrl, setEditThumbnailUrl] = useState('');
  const [editScheduledAt, setEditScheduledAt] = useState('');
  const [editStatus, setEditStatus] = useState<'draft' | 'published'>('draft');
  const [editingNews, setEditingNews] = useState<NewsItem | null>(null);
  const [editNewsTitle, setEditNewsTitle] = useState('');
  const [editNewsCategory, setEditNewsCategory] = useState('News');
  const [editNewsSummary, setEditNewsSummary] = useState('');
  const [editNewsContent, setEditNewsContent] = useState('');
  const [editNewsImageUrl, setEditNewsImageUrl] = useState('');
  const [editNewsVideoUrl, setEditNewsVideoUrl] = useState('');
  const [editNewsStatus, setEditNewsStatus] = useState<'draft' | 'published'>('draft');
  const [liveSettings, setLiveSettings] = useState<LiveSettings>({ title: 'CAT CPN TV Live', description: '', status: 'offline', playbackUrl: '', logoKey: 'main', tiktokStatus: 'offline', tiktokUrl: '' });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [title, setTitle] = useState('');
  const [contentType, setContentType] = useState<'programme' | 'movie' | 'documentary' | 'short'>('programme');
  const [category, setCategory] = useState('News');
  const [description, setDescription] = useState('');
  const [seriesTitle, setSeriesTitle] = useState('');
  const [seasonNumber, setSeasonNumber] = useState('1');
  const [episodeNumber, setEpisodeNumber] = useState('1');
  const [videoUrl, setVideoUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [newsTitle, setNewsTitle] = useState('');
  const [newsCategory, setNewsCategory] = useState('News');
  const [newsSummary, setNewsSummary] = useState('');
  const [newsContent, setNewsContent] = useState('');
  const [newsImageUrl, setNewsImageUrl] = useState('');
  const [newsVideoUrl, setNewsVideoUrl] = useState('');
  const [newsStatus, setNewsStatus] = useState<'draft' | 'published'>('draft');
  const [showNewsForm, setShowNewsForm] = useState(false);
  const [status, setStatus] = useState<'draft' | 'published'>('draft');
  const [showForm, setShowForm] = useState(false);
  const [scheduleView, setScheduleView] = useState<'upcoming' | 'past'>('upcoming');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  async function loadProgrammes() {
    const data = await api('/api/admin/programmes');
    setItems(data.items || []);
  }
  async function loadNews() {
    const data = await api('/api/admin/news');
    setNewsItems(data.items || []);
  }
  async function loadStaff() { const data = await api('/api/admin/staff'); setStaffItems(data.items || []); }
  async function loadLiveSettings() { const data = await api('/api/admin/live'); if (data.item) setLiveSettings({ title: data.item.title || 'CAT CPN TV Live', description: data.item.description || '', status: data.item.status === 'live' ? 'live' : 'offline', playbackUrl: data.item.playbackUrl || '', logoKey: data.item.logoKey || 'main', tiktokStatus: data.item.tiktokStatus === 'live' ? 'live' : 'offline', tiktokUrl: data.item.tiktokUrl || '' }); }
  async function loadDashboard() { await Promise.all([loadProgrammes(), loadNews()]); }

  useEffect(() => {
    api('/api/auth/me').then(async data => { setStaff(data.user); await loadDashboard(); if (data.user.role === 'admin') await loadStaff(); if (['admin','producer'].includes(data.user.role)) await loadLiveSettings(); }).catch(() => setStaff(null));
  }, []);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const data = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      setStaff(data.user); setPassword(''); await loadDashboard(); if (data.user.role === 'admin') await loadStaff(); if (['admin','producer'].includes(data.user.role)) await loadLiveSettings();
    } catch (e) { setError(e instanceof Error ? e.message : 'Sign in failed.'); }
    finally { setBusy(false); }
  }
  async function logout() {
    await api('/api/auth/logout', { method: 'POST' }).catch(() => null);
    setStaff(null); setItems([]); setNewsItems([]); setNotice('You have signed out.');
  }
  async function saveLiveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const playbackUrl = liveSettings.playbackUrl.trim();
      if (playbackUrl) {
        let parsedPlaybackUrl: URL;
        try { parsedPlaybackUrl = new URL(playbackUrl); } catch { throw new Error('Enter a valid public HTTPS video link from a supported platform or a direct video stream.'); }
        if (parsedPlaybackUrl.protocol !== 'https:') throw new Error('The public playback link must use HTTPS.');
        const host = parsedPlaybackUrl.hostname.toLowerCase();
        if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(host) && !youtubeEmbedUrl(playbackUrl)) {
          throw new Error('That YouTube link is not a supported public video or playlist link. Paste a YouTube watch, live, Shorts, youtu.be, embed or playlist URL.');
        }
      }
      const tiktokUrl = liveSettings.tiktokUrl.trim();
      if (liveSettings.tiktokStatus === 'live') {
        let parsedTikTokUrl: URL;
        try { parsedTikTokUrl = new URL(tiktokUrl); } catch { throw new Error('Add the public TikTok LIVE URL before marking TikTok as LIVE.'); }
        if (parsedTikTokUrl.protocol !== 'https:' || !['tiktok.com', 'www.tiktok.com', 'm.tiktok.com'].includes(parsedTikTokUrl.hostname.toLowerCase()) || !/^\/@[^/]+\/live\/?$/.test(parsedTikTokUrl.pathname)) {
          throw new Error('Use the public TikTok LIVE link in the format https://www.tiktok.com/@channel/live. Keep TikTok offline until the LIVE is already public.');
        }
      } else if (tiktokUrl) {
        let parsedTikTokUrl: URL;
        try { parsedTikTokUrl = new URL(tiktokUrl); } catch { throw new Error('Enter a valid public TikTok profile or LIVE URL.'); }
        if (parsedTikTokUrl.protocol !== 'https:' || !['tiktok.com', 'www.tiktok.com', 'm.tiktok.com'].includes(parsedTikTokUrl.hostname.toLowerCase())) throw new Error('Use a public HTTPS TikTok URL.');
      }
      const data = await api('/api/admin/live', { method: 'PUT', body: JSON.stringify({ ...liveSettings, tiktokUrl }) });
      setLiveSettings({ title: data.item.title, description: data.item.description || '', status: data.item.status, playbackUrl: data.item.playbackUrl || '', logoKey: data.item.logoKey || 'main', tiktokStatus: data.item.tiktokStatus === 'live' ? 'live' : 'offline', tiktokUrl: data.item.tiktokUrl || '' });
      setNotice(data.archivedPrevious ? 'Previous YouTube broadcast added to the Catch-up library. Playback is available if YouTube channel archiving was enabled.' : data.item.tiktokStatus === 'live' ? 'TikTok LIVE destination saved. The website link is ready; the broadcast itself is managed in TikTok.' : data.item.status === 'live' ? 'Broadcast settings saved. The channel is marked LIVE.' : 'Channel taken offline. Public playback has been disabled.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save broadcast settings.'); }
    finally { setBusy(false); }
  }
  async function addProgramme(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      await api('/api/admin/programmes', { method: 'POST', body: JSON.stringify({ title, contentType, category, description, seriesTitle, seasonNumber: Number(seasonNumber) || 1, episodeNumber: Number(episodeNumber) || 1, videoUrl, thumbnailUrl, scheduledAt: fromKampalaDateTime(scheduledAt), status }) });
      setTitle(''); setContentType('programme'); setDescription(''); setSeriesTitle(''); setSeasonNumber('1'); setEpisodeNumber('1'); setVideoUrl(''); setThumbnailUrl(''); setScheduledAt(''); setStatus('draft'); setShowForm(false);
      await loadProgrammes(); setNotice('Programme saved to the CAT CPN TV database.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save programme.'); }
    finally { setBusy(false); }
  }
  async function addNews(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      await api('/api/admin/news', { method: 'POST', body: JSON.stringify({ title: newsTitle, category: newsCategory, summary: newsSummary, content: newsContent, imageUrl: newsImageUrl, videoUrl: newsVideoUrl, status: newsStatus }) });
      setNewsTitle(''); setNewsCategory('News'); setNewsSummary(''); setNewsContent(''); setNewsImageUrl(''); setNewsVideoUrl(''); setNewsStatus('draft'); setShowNewsForm(false);
      await loadNews(); setNotice('News article saved to the CAT CPN TV newsroom.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save news article.'); }
    finally { setBusy(false); }
  }
  function openNewsEditor(item: NewsItem) { setEditingNews(item); setEditNewsTitle(item.title); setEditNewsCategory(item.category); setEditNewsSummary(item.summary || ''); setEditNewsContent(item.content || ''); setEditNewsImageUrl(item.imageUrl || ''); setEditNewsVideoUrl(item.videoUrl || ''); setEditNewsStatus(item.status); }
  async function saveNewsEdit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); if (!editingNews) return; setBusy(true); setError(''); try { await api('/api/admin/news/' + editingNews._id, { method: 'PATCH', body: JSON.stringify({ title: editNewsTitle, category: editNewsCategory, summary: editNewsSummary, content: editNewsContent, imageUrl: editNewsImageUrl, videoUrl: editNewsVideoUrl, status: editNewsStatus }) }); setEditingNews(null); await loadNews(); setNotice('News article updated.'); } catch (e) { setError(e instanceof Error ? e.message : 'Could not update article.'); } finally { setBusy(false); } }
  async function changeNewsStatus(item: NewsItem) {
    try {
      await api('/api/admin/news/' + item._id, { method: 'PATCH', body: JSON.stringify({ status: item.status === 'published' ? 'draft' : 'published' }) });
      await loadNews(); setNotice('News article status updated.');
    } catch (e) { setError(e instanceof Error ? e.message : 'News update failed.'); }
  }
  async function removeNews(item: NewsItem) {
    if (!window.confirm('Permanently delete the article "' + item.title + '"?')) return;
    try { await api('/api/admin/news/' + item._id, { method: 'DELETE' }); await loadNews(); setNotice('News article deleted.'); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not delete news article.'); }
  }

  function openProgrammeEditor(item: Programme) { setEditingProgramme(item); setEditTitle(item.title); setEditContentType(item.contentType || 'programme'); setEditCategory(item.category); setEditDescription(item.description || ''); setEditSeriesTitle(item.seriesTitle || ''); setEditSeasonNumber(String(item.seasonNumber || 1)); setEditEpisodeNumber(String(item.episodeNumber || 1)); setEditVideoUrl((item as Programme & { videoUrl?: string }).videoUrl || ''); setEditThumbnailUrl((item as Programme & { thumbnailUrl?: string }).thumbnailUrl || ''); setEditScheduledAt(toLocalDateTime(item.scheduledAt)); setEditStatus(item.status); }
  async function saveProgrammeEdit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); if (!editingProgramme) return; setBusy(true); setError(''); try { await api('/api/admin/programmes/' + editingProgramme._id, { method: 'PATCH', body: JSON.stringify({ title: editTitle, contentType: editContentType, category: editCategory, description: editDescription, seriesTitle: editSeriesTitle, seasonNumber: Number(editSeasonNumber) || 1, episodeNumber: Number(editEpisodeNumber) || 1, videoUrl: editVideoUrl, thumbnailUrl: editThumbnailUrl, scheduledAt: fromKampalaDateTime(editScheduledAt), status: editStatus }) }); setEditingProgramme(null); await loadProgrammes(); setNotice('Programme details and schedule updated.'); } catch (e) { setError(e instanceof Error ? e.message : 'Could not update programme.'); } finally { setBusy(false); } }
  async function createStaff(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setBusy(true); setError(''); try { await api('/api/admin/staff', { method: 'POST', body: JSON.stringify({ email: staffEmail, password: staffPassword, role: staffRole }) }); setStaffEmail(''); setStaffPassword(''); await loadStaff(); setNotice('Staff account created. Share its temporary password securely with the staff member.'); } catch (e) { setError(e instanceof Error ? e.message : 'Could not create staff account.'); } finally { setBusy(false); } }
  async function updateStaff(item: StaffAccount, update: { role?: StaffAccount['role']; active?: boolean }) { setError(''); try { await api('/api/admin/staff/' + item._id, { method: 'PATCH', body: JSON.stringify(update) }); await loadStaff(); setNotice('Staff account updated.'); } catch (e) { setError(e instanceof Error ? e.message : 'Could not update staff account.'); } }

  async function changeStatus(item: Programme) {
    try {
      await api('/api/admin/programmes/' + item._id, { method: 'PATCH', body: JSON.stringify({ title: item.title, category: item.category, description: item.description || '', status: item.status === 'published' ? 'draft' : 'published' }) });
      await loadProgrammes(); setNotice('Programme status updated.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Update failed.'); }
  }
  async function removeProgramme(item: Programme) {
    if (!window.confirm('Permanently delete "' + item.title + '"?')) return;
    try { await api('/api/admin/programmes/' + item._id, { method: 'DELETE' }); await loadProgrammes(); setNotice('Programme deleted.'); }
    catch (e) { setError(e instanceof Error ? e.message : 'Delete failed.'); }
  }

  const scheduledProgrammes = items
    .filter(item => item.scheduledAt && Number.isFinite(new Date(item.scheduledAt).getTime()))
    .sort((a, b) => new Date(a.scheduledAt || 0).getTime() - new Date(b.scheduledAt || 0).getTime());
  const upcomingScheduledProgrammes = scheduledProgrammes.filter(item => new Date(item.scheduledAt || 0).getTime() >= Date.now());
  const pastScheduledProgrammes = scheduledProgrammes.filter(item => new Date(item.scheduledAt || 0).getTime() < Date.now());

  const filteredNewsItems = newsItems.filter(item => {
    const matchesStatus = newsStatusFilter === 'all' || item.status === newsStatusFilter;
    const searchText = (item.title + ' ' + item.category + ' ' + item.summary).toLowerCase();
    return matchesStatus && searchText.includes(newsSearch.trim().toLowerCase());
  });
  const publishedNewsCount = newsItems.filter(item => item.status === 'published').length;
  const draftNewsCount = newsItems.length - publishedNewsCount;

  if (!staff) return <div className="admin-login-shell"><ThemeToggle /><form className="admin-login-card" onSubmit={login}><a className="brand" href="/"><img className="brand-logo" src="/cat-cpn-tv-logo.svg" alt="" /><span>CAT CPN <b>TV</b><small>SECURE STATION ACCESS</small></span></a><div className="admin-login-icon"><LockKeyhole size={24}/></div><span className="muted-label">STAFF PORTAL</span><h1>Sign in to your station.</h1><p>Access is restricted to authorised CAT CPN TV staff.</p>{error && <div className="admin-error">{error}</div>}<label>Email address<input type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required/></label><label>Password<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required/></label><button className="admin-add-button" disabled={busy}>{busy ? 'Signing in…' : 'Sign in securely'}</button><a className="admin-back-link" href="/">← Back to CAT CPN TV website</a></form></div>;

  return <div className="admin-shell"><ThemeToggle />
    <aside className={mobileMenu ? 'admin-sidebar mobile-visible' : 'admin-sidebar'}>
      <a className="brand admin-brand" href="/"><img className="brand-logo" src="/cat-cpn-tv-logo.svg" alt="" /><span>CAT CPN <b>TV</b><small>STATION CONTROL</small></span></a>
      <div className="admin-nav-label">WORKSPACE</div><a className="admin-nav active" href="#overview"><LayoutDashboard size={17}/> Overview</a><a className="admin-nav" href="/newsroom"><Activity size={17}/> Newsroom dashboard</a><a className="admin-nav" href="/sports"><Activity size={17}/> Public sports desk</a><a className="admin-nav" href="/education"><Activity size={17}/> Public education desk</a><a className="admin-nav" href="/business-tech"><Cpu size={17}/> Business & Technology desk</a><a className="admin-nav" href="/world-news"><Globe2 size={17}/> World News desk</a><a className="admin-nav" href="/community"><MapPin size={17}/> Community desk</a><a className="admin-nav" href="/weather-travel"><CloudSun size={17}/> Weather & Travel desk</a><a className="admin-nav" href="/kids-family"><Heart size={17}/> Kids & Family desk</a><a className="admin-nav" href="/entertainment"><Film size={17}/> Public entertainment desk</a><a className="admin-nav" href="/editorial-desk"><Clapperboard size={17}/> Editorial review</a><a className="admin-nav" href="/reporter"><FileText size={17}/> Reporter portal</a><a className="admin-nav" href="/graphics"><MonitorPlay size={17}/> Graphics studio</a><a className="admin-nav" href="/control-room"><Radio size={17}/> Broadcast control room</a><a className="admin-nav" href="/collaboration"><Users size={17}/> Staff collaboration</a><a className="admin-nav" href="/guide"><Tv2 size={17}/> Public TV guide</a><a className="admin-nav" href="/vod"><Film size={17}/> Public on-demand library</a><a className="admin-nav" href="/movies"><Film size={17}/> Movies & documentaries</a><a className="admin-nav" href="#programmes"><Clapperboard size={17}/> Programmes</a><a className="admin-nav" href="#broadcast"><Radio size={17}/> Live broadcast</a><a className="admin-nav" href="#schedule"><CalendarDays size={17}/> Schedule</a><a className="admin-nav" href="#staff-announcements"><Megaphone size={17}/> Staff notices</a><a className="admin-nav" href="#operations"><Activity size={17}/> Operations</a>{['admin','producer'].includes(staff.role) && <a className="admin-nav" href="#advertising"><Megaphone size={17}/> Advertising</a>}{staff.role === "admin" && <a className="admin-nav" href="#staff"><LockKeyhole size={17}/> Staff management</a>}{['admin','editor','producer'].includes(staff.role) && <a className="admin-nav" href="#media-library"><Film size={17}/> Media library</a>}{['admin','editor','producer'].includes(staff.role) && <a className="admin-nav" href="#football-videos"><Radio size={17}/> Football videos</a>}<a className="admin-nav" href="#production"><Clapperboard size={17}/> Production desk</a><div className="admin-nav-label admin-tools-label">STATION</div><a className="admin-nav" href="/"><Settings size={17}/> Public website</a>
      <div className="admin-sidebar-foot"><span className="admin-avatar">{staff.role.slice(0,2).toUpperCase()}</span><span><b>{staff.email}</b><small>{staff.role} account</small></span></div>
    </aside>
    {mobileMenu && <button className="admin-scrim" aria-label="Close menu" onClick={() => setMobileMenu(false)} />}
    <main className="admin-main" id="overview">
      <header className="admin-topbar"><button className="admin-mobile-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle navigation">{mobileMenu ? <X/> : <Menu/>}</button><div><span className="admin-breadcrumb">CAT CPN TV /</span> Dashboard</div><button className="admin-signout" onClick={logout}><LogOut size={14}/> Sign out</button></header>
      <div className="admin-content">
        <div className="admin-welcome"><div><div className="eyebrow"><span className="eyebrow-line"/> STATION CONTROL CENTRE</div><h1>Welcome, <em>{staff.role}.</em></h1><p>Manage your station's programme library and publishing status.</p></div>{['admin','editor'].includes(staff.role) && <button className="admin-add-button" onClick={() => setShowForm(true)}><Plus size={16}/> Add programme</button>}</div>
        {notice && <div className="admin-success">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={15}/></button></div>}
        {error && <div className="admin-error">{error}<button onClick={() => setError('')} aria-label="Dismiss"><X size={15}/></button></div>}
        <div className="admin-notice"><Activity size={17}/><span><b>Secure session active.</b> Changes are sent to the CAT CPN TV API. Keep your staff password private and sign out on shared devices.</span></div>
        <AdminOverview programmes={items} news={newsItems} live={liveSettings.status === 'live'} onAddProgramme={() => setShowForm(true)} onAddNews={() => setShowNewsForm(true)} />
        <StationOperations />
         {(staff.role === 'admin' || staff.role === 'producer') && <><AnalyticsDashboard /><AdvertisingManager /></>}
        {['admin','editor','producer'].includes(staff.role) && <MediaLibrary programmes={items} staffRole={staff.role as 'admin' | 'editor' | 'producer' | 'presenter'} />}{['admin','editor','producer'].includes(staff.role) && <FootballVideoManager />}
        <ProductionWorkspace programmes={items} staffRole={staff.role} />
        <StaffAnnouncements staffRole={staff.role as 'admin' | 'editor' | 'producer' | 'presenter'} />
        <section className="admin-metrics"><article><span>PROGRAMMES</span><strong>{items.length.toString().padStart(2,'0')}</strong><small><Clapperboard size={14}/> Database records</small></article><article><span>PUBLISHED</span><strong>{items.filter(i => i.status === 'published').length.toString().padStart(2,'0')}</strong><small>Visible on public API</small></article><article><span>LIVE CHANNEL</span><strong className="offline-value">{liveSettings.status === "live" ? "LIVE" : "OFFLINE"}</strong><small><i className="offline-dot"/> {liveSettings.status === "live" ? "Marked live in station control" : "No stream connected"}</small></article></section>
        <section className="admin-panel" id="programmes"><div className="admin-panel-heading"><div><span className="muted-label">CONTENT LIBRARY</span><h2>Programmes, movies & documentaries</h2></div>{['admin','editor'].includes(staff.role) && <button className="admin-outline-button" onClick={() => setShowForm(true)}><Plus size={15}/> New programme</button>}</div>
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>PROGRAMME</th><th>CATEGORY</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{items.map(item => <tr key={item._id}><td><span className="admin-programme-icon"><Video size={16}/></span><b>{item.title}</b><div className="programme-source-note">{item.contentType === 'movie' ? 'Movie' : item.contentType === 'documentary' ? 'Documentary' : item.contentType === 'short' ? 'Short video' : 'TV programme'}</div>{item.seriesTitle && <div className="programme-source-note">{item.seriesTitle} · Season {item.seasonNumber || 1}, Episode {item.episodeNumber || 1}</div>}</td><td>{item.category}</td><td><span className={item.status === 'published' ? 'admin-status published' : 'admin-status draft'}>{item.status}</span></td><td><div className="admin-row-actions">{['admin','editor'].includes(staff.role) && <><button onClick={() => openProgrammeEditor(item)}>Edit</button><button onClick={() => changeStatus(item)}>{item.status === 'published' ? 'Unpublish' : 'Publish'}</button></>}{staff.role === 'admin' && <button className="delete-action" onClick={() => removeProgramme(item)}>Delete</button>}</div></td></tr>)}</tbody></table></div>{items.length === 0 && <p className="admin-empty">No programmes yet. Add your first programme.</p>}
        </section>
        <section className="admin-panel" id="newsroom">
          <div className="admin-panel-heading"><div><span className="muted-label">EDITORIAL DESK</span><h2>Newsroom</h2><p className="newsroom-summary">Manage drafts, review published stories and keep the public news feed up to date.</p></div>{['admin','editor','producer'].includes(staff.role) && <button className="admin-outline-button" onClick={() => setShowNewsForm(true)}><Plus size={15}/> New article</button>}</div>
          <div className="newsroom-metrics"><div><span>TOTAL STORIES</span><b>{newsItems.length}</b></div><div><span>PUBLISHED</span><b>{publishedNewsCount}</b></div><div><span>DRAFTS</span><b>{draftNewsCount}</b></div></div>
          <div className="newsroom-toolbar"><label className="newsroom-search"><Search size={16}/><input aria-label="Search newsroom articles" placeholder="Search headlines, categories or summaries" value={newsSearch} onChange={event => setNewsSearch(event.target.value)}/></label><label className="newsroom-status-filter"><span>Show</span><select value={newsStatusFilter} onChange={event => setNewsStatusFilter(event.target.value as 'all' | 'draft' | 'published')}><option value="all">All stories</option><option value="draft">Drafts only</option><option value="published">Published only</option></select></label></div>
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>HEADLINE</th><th>CATEGORY</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{filteredNewsItems.map(item => <tr key={item._id}><td><b>{item.title}</b><small className="newsroom-row-summary">{item.summary}</small></td><td>{item.category}</td><td><span className={item.status === 'published' ? 'admin-status published' : 'admin-status draft'}>{item.status}</span></td><td><div className="admin-row-actions">{['admin','editor','producer'].includes(staff.role) && <><button onClick={() => openNewsEditor(item)}>Edit</button><button onClick={() => changeNewsStatus(item)}>{item.status === 'published' ? 'Unpublish' : 'Publish'}</button></>}{staff.role === 'admin' && <button className="delete-action" onClick={() => removeNews(item)}>Delete</button>}</div></td></tr>)}</tbody></table></div>
          {newsItems.length === 0 ? <p className="admin-empty">No news articles yet. Create the first newsroom story.</p> : filteredNewsItems.length === 0 ? <p className="admin-empty">No stories match this search and status filter.</p> : null}
        </section>
        <div className="admin-lower-grid"><section className="admin-panel" id="broadcast"><span className="muted-label">BROADCAST MONITOR</span><h2>Live channel control</h2>
          <div className="broadcast-preview"><b>1. Prepare your YouTube broadcast</b><span><strong>Current main service:</strong> YouTube Live. The authorised channel operator schedules or starts the broadcast in YouTube Studio.</span><span><strong>Computer:</strong> OBS Studio can send the programme to the channel using private settings managed by the channel operator.</span><span><strong>Phone:</strong> The authorised operator can use an available YouTube mobile broadcasting option when the channel is eligible.</span><span>Copy only the public YouTube watch/LIVE link into the field below. Never put a stream key, private ingest address or account password on this page.</span></div>
          {['admin','producer'].includes(staff.role) ? <form className="broadcast-control-form" onSubmit={saveLiveSettings}>
            <div className="broadcast-preview"><Radio size={28}/><b>{liveSettings.status === 'live' ? 'Broadcast marked LIVE' : 'Channel offline'}</b><span>{liveSettings.status === 'live' ? 'The public player will use the configured YouTube broadcast or HLS playback link.' : 'The public player remains on standby until a broadcast is published.'}</span></div>
            <label>Broadcast title<input value={liveSettings.title} onChange={e => setLiveSettings({ ...liveSettings, title: e.target.value })} maxLength={120} required/></label>
            <label>On-air description<textarea value={liveSettings.description} onChange={e => setLiveSettings({ ...liveSettings, description: e.target.value })} maxLength={1000}/></label>
            <div className="platform-setup-card youtube-setup-card">
              <div className="platform-setup-heading"><span className="platform-mark youtube-mark">▶</span><div><span className="muted-label">WEBSITE PLAYER</span><h3>CAT CPN TV live player</h3><p>The broadcast appears inside this website, not in a separate app.</p></div><span className={liveSettings.status === 'live' ? 'admin-status published' : 'admin-status draft'}>{liveSettings.status === 'live' ? 'LIVE' : 'OFFLINE'}</span></div>
              <div className="platform-quick-links"><a className="admin-outline-button" href="https://www.youtube.com/@cat-cpntv" target="_blank" rel="noreferrer">Open CAT CPN TV channel</a><a className="admin-outline-button" href="https://studio.youtube.com/" target="_blank" rel="noreferrer">Open YouTube Studio</a></div>
              <label>Video or live-stream URL (YouTube, TikTok, Vimeo, Facebook, Instagram, HLS, etc.)<input type="url" inputMode="url" placeholder="Paste a public video page link or direct MP4 / WebM / HLS stream" value={liveSettings.playbackUrl} onChange={e => setLiveSettings({ ...liveSettings, playbackUrl: e.target.value })}/></label>
              <div className="live-branding-picker" style={{ margin: '18px 0', padding: 16, border: '1px solid var(--border, #315343)', borderRadius: 12, background: 'rgba(7,17,14,.45)' }}><div><span className="muted-label">ON-SCREEN CHANNEL LOGO</span><h3 style={{ margin: '7px 0' }}>Choose the logo for this broadcast</h3><p style={{ margin: 0 }}>Select the station identity viewers will see over the live player. You can change it whenever you replace the live link.</p></div><div className="live-branding-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(135px,1fr))', gap: 10, marginTop: 14 }}>{LIVE_LOGO_OPTIONS.map(option => <button type="button" key={option.key} aria-pressed={liveSettings.logoKey === option.key} onClick={() => setLiveSettings({ ...liveSettings, logoKey: option.key })} style={{ minWidth: 0, display: 'grid', justifyItems: 'center', gap: 7, padding: 10, borderRadius: 10, border: liveSettings.logoKey === option.key ? '2px solid #31c58b' : '1px solid #52685d', background: liveSettings.logoKey === option.key ? 'rgba(25,110,75,.22)' : 'rgba(0,0,0,.12)', color: 'inherit', cursor: 'pointer' }}><span style={{ width: '100%', height: 58, display: 'grid', placeItems: 'center' }}><img src={option.src} alt="" style={{ maxWidth: '100%', maxHeight: 54, objectFit: 'contain' }}/></span><b style={{ fontSize: 12, textAlign: 'center' }}>{option.label}</b><small style={{ fontSize: 11, opacity: .75, textAlign: 'center' }}>{option.description}</small></button>)}</div><div className="live-branding-preview" style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 14, padding: 10, background: '#020806', borderRadius: 9 }}><span style={{ fontSize: 12, opacity: .8 }}>Selected player logo</span><img src={LIVE_LOGO_OPTIONS.find(option => option.key === liveSettings.logoKey)?.src || '/cat-cpn-tv-logo.svg'} alt="Selected channel logo preview" style={{ maxWidth: 170, maxHeight: 48, objectFit: 'contain' }}/></div></div>
              <p><strong>Multiple video sources are supported.</strong> Paste a public video or live-player URL. CAT CPN TV uses the matching platform player where available, or a direct player for MP4, WebM and HLS streams. Some hosts restrict embedding. Never paste a stream key, private ingest URL, password or API token.</p>
              <div className="platform-status-note"><b>Website status:</b> {liveSettings.status === 'live' ? 'The public website player is set to show the configured stream.' : 'The public player stays on standby.'} Test that it plays before switching to LIVE.</div>
            </div>
            <div className="platform-setup-card tiktok-setup-card">
              <div className="platform-setup-heading"><span className="platform-mark tiktok-mark">♪</span><div><span className="muted-label">PLATFORM 02</span><h3>TikTok LIVE</h3><p>Connect viewers to the official CAT CPN TikTok account.</p></div><span className={liveSettings.tiktokStatus === 'live' ? 'admin-status published' : 'admin-status draft'}>{liveSettings.tiktokStatus === 'live' ? 'LIVE' : 'OFFLINE'}</span></div>
              <div className="platform-quick-links"><a className="admin-outline-button" href="https://www.tiktok.com/@catphoenix3" target="_blank" rel="noreferrer">Open CAT CPN TikTok</a></div>
              <label>Public TikTok channel or LIVE URL<input type="url" inputMode="url" placeholder="https://www.tiktok.com/@channel/live" value={liveSettings.tiktokUrl} onChange={e => setLiveSettings({ ...liveSettings, tiktokUrl: e.target.value })}/></label>
              <label>TikTok public status<select value={liveSettings.tiktokStatus} onChange={e => setLiveSettings({ ...liveSettings, tiktokStatus: e.target.value as 'offline' | 'live' })}><option value="offline">Offline / channel only</option><option value="live">Public LIVE available</option></select></label>
              <p>Only choose Public LIVE available after the eligible account holder has started a public TikTok LIVE and its link opens correctly. This website links to TikTok; it cannot start, host or restream the broadcast. Never enter login details, private ingest URLs or stream keys.</p>
            </div>
            {liveSettings.playbackUrl.trim().startsWith('https://') && <div className="broadcast-preview"><b>Playback preview</b><UniversalVideoPlayer url={liveSettings.playbackUrl} title="CAT CPN TV broadcast preview" logoSrc={LIVE_LOGO_OPTIONS.find(option => option.key === liveSettings.logoKey)?.src || '/cat-cpn-tv-logo.svg'} style={{ maxHeight: 260, borderRadius: 10 }}/><span>Test the public broadcast link here. This preview does not publish the channel.</span></div>}
            {liveSettings.playbackUrl.startsWith('https://') && <p><a className="admin-outline-button" href={liveSettings.playbackUrl} target="_blank" rel="noreferrer">Open public broadcast link</a></p>}
            <label>Channel status<select value={liveSettings.status} onChange={e => setLiveSettings({ ...liveSettings, status: e.target.value as 'offline' | 'live' })}><option value="offline">Offline / standby</option><option value="live">Publish as live</option></select></label>
            <button className="admin-add-button" disabled={busy}>{busy ? 'Saving…' : 'Save broadcast settings'}</button>
          </form> : <div className="broadcast-preview"><Radio size={28}/><b>Broadcast controls restricted</b><span>Only station administrators and producers can change live channel settings.</span></div>}
        </section><section className="admin-panel" id="schedule"><div className="admin-panel-heading"><div><span className="muted-label">UP NEXT</span><h2>Broadcast schedule</h2><p className="programme-source-note">All times are East Africa Time (Uganda · UTC+3). Published upcoming entries appear on the public channel guide.</p></div><span className="admin-status published">{upcomingScheduledProgrammes.length} upcoming</span></div><div className="schedule-view-switch" role="group" aria-label="Schedule view"><button type="button" className={scheduleView === 'upcoming' ? 'active' : ''} aria-pressed={scheduleView === 'upcoming'} onClick={() => setScheduleView('upcoming')}>Upcoming ({upcomingScheduledProgrammes.length})</button><button type="button" className={scheduleView === 'past' ? 'active' : ''} aria-pressed={scheduleView === 'past'} onClick={() => setScheduleView('past')}>Past ({pastScheduledProgrammes.length})</button></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>DATE &amp; TIME</th><th>PROGRAMME</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{(scheduleView === 'upcoming' ? upcomingScheduledProgrammes : pastScheduledProgrammes.slice().reverse()).map(item => <tr key={item._id}><td>{formatKampalaDateTime(item.scheduledAt)}</td><td><b>{item.title}</b><div className="programme-source-note">{item.category}</div></td><td><span className={item.status === 'published' ? 'admin-status published' : 'admin-status draft'}>{item.status}</span></td><td>{['admin','editor'].includes(staff.role) && <button className="admin-outline-button" onClick={() => openProgrammeEditor(item)}>Edit time</button>}</td></tr>)}</tbody></table></div>{scheduledProgrammes.length === 0 ? <p className="admin-empty">No programmes have a broadcast time yet. Edit a programme to add one. Only published programmes appear on the public schedule.</p> : (scheduleView === 'upcoming' ? upcomingScheduledProgrammes.length : pastScheduledProgrammes.length) === 0 ? <p className="admin-empty">{scheduleView === 'upcoming' ? 'There are no upcoming broadcasts. Add or reschedule a programme to update the public guide.' : 'No past broadcasts are recorded yet.'}</p> : null}</section></div>
        {staff.role === 'admin' && <section className="admin-panel" id="staff"><div className="admin-panel-heading"><div><span className="muted-label">ACCESS CONTROL</span><h2>Staff management</h2></div><span className="admin-status published">{staffItems.length} accounts</span></div><form className="broadcast-control-form" onSubmit={createStaff}><label>Staff email<input type="email" autoComplete="off" value={staffEmail} onChange={e => setStaffEmail(e.target.value)} required/></label><label>Temporary password (minimum 14 characters)<input type="password" autoComplete="new-password" minLength={14} maxLength={200} value={staffPassword} onChange={e => setStaffPassword(e.target.value)} required/></label><label>Role<select value={staffRole} onChange={e => setStaffRole(e.target.value as 'editor' | 'producer' | 'presenter' | 'reporter')}><option value="editor">Editor</option><option value="producer">Producer</option><option value="presenter">Presenter</option><option value="reporter">Reporter</option></select></label><p>Passwords are hashed by the server and are never displayed in this staff list. Use a unique password and share it privately.</p><button className="admin-add-button" disabled={busy}>{busy ? 'Creating…' : 'Create staff account'}</button></form><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>STAFF EMAIL</th><th>ROLE</th><th>ACCESS</th><th>ACTION</th></tr></thead><tbody>{staffItems.map(person => <tr key={person._id}><td><b>{person.email}</b></td><td><select aria-label={'Role for ' + person.email} value={person.role} onChange={e => updateStaff(person, { role: e.target.value as StaffAccount['role'] })}><option value="admin">Admin</option><option value="editor">Editor</option><option value="producer">Producer</option><option value="presenter">Presenter</option><option value="reporter">Reporter</option></select></td><td><span className={person.active ? 'admin-status published' : 'admin-status draft'}>{person.active ? 'Active' : 'Disabled'}</span></td><td><button className="admin-outline-button" onClick={() => updateStaff(person, { active: !person.active })}>{person.active ? 'Disable' : 'Enable'}</button></td></tr>)}</tbody></table></div><p className="admin-help">Only administrators can manage staff accounts. Do not disable your own account while signed in.</p></section>}<footer className="admin-footer">CAT CPN TV · SECURE STATION CONTROL <span>Signed in as {staff.role}</span></footer>
      </div>
    </main>
    {editingProgramme && <div className="admin-modal-backdrop"><form className="admin-modal" onSubmit={saveProgrammeEdit}><div className="admin-modal-head"><div><span className="muted-label">PROGRAMME EDITOR</span><h2>Edit programme</h2></div><button type="button" onClick={() => setEditingProgramme(null)} aria-label="Close"><X/></button></div><label>Title<input value={editTitle} onChange={e => setEditTitle(e.target.value)} maxLength={120} required/></label><label>Content type<select value={editContentType} onChange={e => setEditContentType(e.target.value as 'programme' | 'movie' | 'documentary' | 'short' | 'short')}><option value="programme">TV programme</option><option value="movie">Movie</option><option value="documentary">Documentary</option><option value="short">Short video (vertical)</option></select></label><label>Category<select value={editCategory} onChange={e => setEditCategory(e.target.value)}>{['News','Culture','Sports','Entertainment','Education','Kids & Family','Business','Technology','Science','Innovation','World','International','Africa','Uganda','Europe','Asia','Americas','Middle East','Community','Local','Local News','Public Information','Events','Weather','Travel','Transport','Traffic','Aviation','Road Safety','Other'].map(x => <option key={x}>{x}</option>)}</select></label><label>Description<textarea value={editDescription} onChange={e => setEditDescription(e.target.value)} maxLength={1000}/></label><label>Series name (optional)<input value={editSeriesTitle} onChange={e => setEditSeriesTitle(e.target.value)} maxLength={120} placeholder="e.g. The Culture Lounge"/></label><div className="form-grid"><label>Season number<input type="number" min="1" max="99" value={editSeasonNumber} onChange={e => setEditSeasonNumber(e.target.value)}/></label><label>Episode number<input type="number" min="1" max="999" value={editEpisodeNumber} onChange={e => setEditEpisodeNumber(e.target.value)}/></label></div><label>Video URL<input type="url" value={editVideoUrl} onChange={e => setEditVideoUrl(e.target.value)}/></label><MediaAssetPicker kind="video" onSelect={setEditVideoUrl}/><label>Thumbnail URL<input type="url" value={editThumbnailUrl} onChange={e => setEditThumbnailUrl(e.target.value)}/></label><MediaAssetPicker kind="image" onSelect={setEditThumbnailUrl}/><label>Broadcast date and time (Uganda · EAT, UTC+3)<input type="datetime-local" value={editScheduledAt} onChange={e => setEditScheduledAt(e.target.value)}/></label><label>Status<select value={editStatus} onChange={e => setEditStatus(e.target.value as 'draft' | 'published')}><option value="draft">Draft</option><option value="published">Published</option></select></label><p>Leave the date and time empty to remove this programme from the public schedule.</p><div className="admin-modal-actions"><button type="button" className="admin-outline-button" onClick={() => setEditingProgramme(null)}>Cancel</button><button className="admin-add-button" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button></div></form></div>}
    {editingNews && <div className="admin-modal-backdrop"><form className="admin-modal news-modal" onSubmit={saveNewsEdit}><div className="admin-modal-head"><div><span className="muted-label">EDITORIAL DESK</span><h2>Edit news article</h2></div><button type="button" onClick={() => setEditingNews(null)} aria-label="Close"><X/></button></div><label>Headline<input value={editNewsTitle} onChange={e => setEditNewsTitle(e.target.value)} minLength={4} maxLength={150} required/></label><label>Category<select value={editNewsCategory} onChange={e => setEditNewsCategory(e.target.value)}>{['News','Business','Technology','World','International','Africa','Uganda','Europe','Asia','Americas','Middle East','Sports','Education','Kids & Family','Culture','Entertainment','Community','Local','Local News','Public Information','Events','Weather','Travel','Transport','Traffic','Aviation','Road Safety','Other'].map(x => <option key={x}>{x}</option>)}</select></label><label>Summary<textarea value={editNewsSummary} onChange={e => setEditNewsSummary(e.target.value)} maxLength={280}/></label><label>Full article<textarea className="news-body-input" value={editNewsContent} onChange={e => setEditNewsContent(e.target.value)} minLength={20} maxLength={12000} required/></label><label>Image URL<input type="url" value={editNewsImageUrl} onChange={e => setEditNewsImageUrl(e.target.value)}/></label><MediaAssetPicker kind="image" onSelect={setEditNewsImageUrl}/><label>Embedded news video URL (optional)<input type="url" inputMode="url" placeholder="YouTube, Vimeo or authorised MP4/HLS link" value={editNewsVideoUrl} onChange={e => setEditNewsVideoUrl(e.target.value)}/></label><MediaAssetPicker kind="video" onSelect={setEditNewsVideoUrl}/>{editNewsVideoUrl.trim().startsWith('https://') && <div className="news-image-preview"><span className="muted-label">VIDEO PREVIEW</span><UniversalVideoPlayer url={editNewsVideoUrl} title="News video preview"/></div>}{editNewsImageUrl.trim() && <div className="news-image-preview"><span className="muted-label">IMAGE PREVIEW</span><img src={editNewsImageUrl} alt="Selected article image preview" loading="eager" onError={event => { event.currentTarget.style.display = "none"; }}/></div>}<label>Status<select value={editNewsStatus} onChange={e => setEditNewsStatus(e.target.value as 'draft' | 'published')}><option value="draft">Draft</option><option value="published">Published</option></select></label><div className="admin-modal-actions"><button type="button" className="admin-outline-button" onClick={() => setEditingNews(null)}>Cancel</button><button className="admin-add-button" disabled={busy}>{busy ? 'Saving…' : 'Save article'}</button></div></form></div>}
    {showNewsForm && <div className="admin-modal-backdrop"><form className="admin-modal news-modal" onSubmit={addNews}><div className="admin-modal-head"><div><span className="muted-label">EDITORIAL DESK</span><h2>New news article</h2></div><button type="button" onClick={() => setShowNewsForm(false)} aria-label="Close"><X/></button></div><label>Headline<input autoFocus value={newsTitle} onChange={e => setNewsTitle(e.target.value)} maxLength={150} minLength={4} required/></label><label>Category<select value={newsCategory} onChange={e => setNewsCategory(e.target.value)}>{['News','Business','Technology','World','International','Africa','Uganda','Europe','Asia','Americas','Middle East','Sports','Education','Kids & Family','Culture','Entertainment','Community','Local','Local News','Public Information','Events','Weather','Travel','Transport','Traffic','Aviation','Road Safety','Other'].map(x => <option key={x}>{x}</option>)}</select></label><label>Short summary<textarea value={newsSummary} onChange={e => setNewsSummary(e.target.value)} maxLength={280} required/></label><label>Full article<textarea className="news-body-input" value={newsContent} onChange={e => setNewsContent(e.target.value)} minLength={20} maxLength={12000} required/></label><label>Image URL (optional)<input type="url" inputMode="url" placeholder="https://example.com/news-photo.jpg" value={newsImageUrl} onChange={e => setNewsImageUrl(e.target.value)}/></label><MediaAssetPicker kind="image" onSelect={setNewsImageUrl}/><label>Embedded news video URL (optional)<input type="url" inputMode="url" placeholder="YouTube, Vimeo or authorised MP4/HLS link" value={newsVideoUrl} onChange={e => setNewsVideoUrl(e.target.value)}/></label><MediaAssetPicker kind="video" onSelect={setNewsVideoUrl}/>{newsVideoUrl.trim().startsWith('https://') && <div className="news-image-preview"><span className="muted-label">VIDEO PREVIEW</span><UniversalVideoPlayer url={newsVideoUrl} title="News video preview"/></div>}{newsImageUrl.trim() && <div className="news-image-preview"><span className="muted-label">IMAGE PREVIEW</span><img src={newsImageUrl} alt="Selected article image preview" loading="eager" onError={event => { event.currentTarget.style.display = "none"; }}/></div>}<label>Publishing status<select value={newsStatus} onChange={e => setNewsStatus(e.target.value as 'draft' | 'published')}><option value="draft">Save as draft</option><option value="published">Publish now</option></select></label><p>Only publish accurate, verified information. Use images you own or have permission to publish.</p><div className="admin-modal-actions"><button type="button" className="admin-outline-button" onClick={() => setShowNewsForm(false)}>Cancel</button><button className="admin-add-button" disabled={busy}>{busy ? 'Saving…' : 'Save article'}</button></div></form></div>}
    {showForm && <div className="admin-modal-backdrop"><form className="admin-modal" onSubmit={addProgramme}><div className="admin-modal-head"><div><span className="muted-label">CONTENT LIBRARY</span><h2>Add programme</h2></div><button type="button" onClick={() => setShowForm(false)} aria-label="Close"><X/></button></div><label>Title<input autoFocus value={title} onChange={e => setTitle(e.target.value)} maxLength={120} required/></label><label>Content type<select value={contentType} onChange={e => setContentType(e.target.value as 'programme' | 'movie' | 'documentary')}><option value="programme">TV programme</option><option value="movie">Movie</option><option value="documentary">Documentary</option><option value="short">Short video (vertical)</option></select></label><label>Category<select value={category} onChange={e => setCategory(e.target.value)}>{['News','Culture','Sports','Entertainment','Education','Kids & Family','Business','Technology','Science','Innovation','World','International','Africa','Uganda','Europe','Asia','Americas','Middle East','Community','Local','Local News','Public Information','Events','Weather','Travel','Transport','Traffic','Aviation','Road Safety','Other'].map(x => <option key={x}>{x}</option>)}</select></label><label>Description<textarea value={description} onChange={e => setDescription(e.target.value)} maxLength={1000}/></label><label>Series name (optional)<input value={seriesTitle} onChange={e => setSeriesTitle(e.target.value)} maxLength={120} placeholder="e.g. The Culture Lounge"/></label><div className="form-grid"><label>Season number<input type="number" min="1" max="99" value={seasonNumber} onChange={e => setSeasonNumber(e.target.value)}/></label><label>Episode number<input type="number" min="1" max="999" value={episodeNumber} onChange={e => setEpisodeNumber(e.target.value)}/></label></div><label>Recorded video URL<input type="url" inputMode="url" placeholder="https://example.com/episode.mp4 or .m3u8" value={videoUrl} onChange={e => setVideoUrl(e.target.value)} /></label><MediaAssetPicker kind="video" onSelect={setVideoUrl}/><label>Thumbnail image URL<input type="url" inputMode="url" placeholder="https://example.com/poster.jpg" value={thumbnailUrl} onChange={e => setThumbnailUrl(e.target.value)} /></label><MediaAssetPicker kind="image" onSelect={setThumbnailUrl}/><label>Broadcast date and time (Uganda · EAT, UTC+3)<input type="datetime-local" value={scheduledAt} onChange={e => setScheduledAt(e.target.value)} /></label><p>Paste a public video link from a supported platform, or a direct MP4, WebM or HLS stream URL from your authorised host. Do not paste private stream keys here.</p><label>Publishing status<select value={status} onChange={e => setStatus(e.target.value as 'draft' | 'published')}><option value="draft">Save as draft</option><option value="published">Publish</option></select></label><p>Published programmes become visible through the public programmes API.</p><div className="admin-modal-actions"><button type="button" className="admin-outline-button" onClick={() => setShowForm(false)}>Cancel</button><button className="admin-add-button" disabled={busy}>{busy ? 'Saving…' : 'Save programme'}</button></div></form></div>}
  </div>;
}
