import 'dotenv/config';
import { createHash, randomUUID } from 'node:crypto';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import cookieParser from 'cookie-parser';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { z } from 'zod';
import { AnalyticsCounter, LiveBroadcast, NewsArticle, Programme, ProductionPlan, StaffAnnouncement, StaffTask, MediaAsset, NewsSubmission, User, FootballVideo, StationEngagement, StationPageView } from './models.js';
import { clearSessionCookie, issueSession, requireAuth, requireRoles, setSessionCookie, type StaffRole } from './auth.js';
import { ingestNewsFeeds } from './news-ingest.js';

export const app = express();
// Vercel forwards requests through one trusted proxy; required for client IP rate limiting.
app.set('trust proxy', 1);
export default app;
const helmetMiddleware = helmet as unknown as () => express.RequestHandler;
const allowedOrigins = new Set(
  (process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map(value => new URL(value.trim()).origin)
);

app.use(helmetMiddleware());
app.use(cors({
  origin: (requestOrigin, callback) => callback(null, !requestOrigin || allowedOrigins.has(requestOrigin)),
  credentials: true
}));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 120, standardHeaders: 'draft-7', legacyHeaders: false }));
app.use('/api/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: 'draft-7', legacyHeaders: false }));

app.use('/api', (req, res, next) => {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && req.headers.origin && !allowedOrigins.has(req.headers.origin)) {
    return res.status(403).json({ error: 'Request origin is not allowed.' });
  }
  next();
});

const liveSchema = z.object({
  status: z.enum(['offline', 'live']).default('offline'),
  title: z.string().trim().min(1).max(120).default('CAT CPN TV Live'),
  description: z.string().trim().max(1000).default(''),
  playbackUrl: z.string().url().optional().or(z.literal('')).refine(value => !value || new URL(value).protocol === 'https:', 'Playback URL must use HTTPS.'),
  logoKey: z.enum(['main', 'news', 'sports', 'entertainment', 'world', 'compact']).default('main'),
  tiktokStatus: z.enum(['offline', 'live']).default('offline'),
  tiktokUrl: z.string().url().optional().or(z.literal('')).refine(value => !value || new URL(value).protocol === 'https:', 'TikTok public viewing URL must use HTTPS.')
}).refine(value => value.status !== 'live' || Boolean(value.playbackUrl), { message: 'Add a secure YouTube/HLS playback URL before marking YouTube live.' })
  .refine(value => value.tiktokStatus !== 'live' || Boolean(value.tiktokUrl), { message: 'Add a public TikTok viewing URL before marking TikTok live.' });

const footballVideoInputSchema = z.object({
  kind: z.enum(['live', 'highlight']),
  matchId: z.number().int().positive().nullable().optional(),
  title: z.string().trim().min(4).max(180),
  description: z.string().trim().max(700).default(''),
  competition: z.string().trim().max(140).default(''),
  homeTeam: z.string().trim().max(100).default(''),
  awayTeam: z.string().trim().max(100).default(''),
  provider: z.string().trim().min(2).max(100),
  embedUrl: z.string().url().refine(value => new URL(value).protocol === 'https:', 'Video embed URL must use HTTPS.'),
  thumbnailUrl: z.string().url().optional().or(z.literal('')),
  rightsConfirmed: z.literal(true),
  status: z.enum(['draft', 'published']).default('draft')
});
function isApprovedFootballEmbed(value: string) {
  try {
    const url = new URL(value);
    const allowed = (process.env.FOOTBALL_VIDEO_ALLOWED_HOSTS || '').split(',').map(host => host.trim().toLowerCase()).filter(Boolean);
    const hostname = url.hostname.toLowerCase();
    const isYoutube = hostname === 'youtube.com' || hostname.endsWith('.youtube.com') || hostname === 'youtu.be' || hostname.endsWith('.youtu.be') || hostname === 'youtube-nocookie.com' || hostname.endsWith('.youtube-nocookie.com');
    return url.protocol === 'https:' && !isYoutube && allowed.some(host => hostname === host || hostname.endsWith('.' + host));
  } catch { return false; }
}

const loginSchema = z.object({ email: z.string().email().max(254), password: z.string().min(1).max(200) });
const staffSchema = z.object({ email: z.string().email().max(254), password: z.string().min(14).max(200), role: z.enum(['editor', 'producer', 'presenter', 'reporter']) });
const staffUpdateSchema = z.object({ role: z.enum(['admin', 'editor', 'producer', 'presenter', 'reporter']).optional(), active: z.boolean().optional() }).refine(value => Object.keys(value).length > 0);
const newsSchema = z.object({
  title: z.string().trim().min(4).max(150),
  category: z.enum(['News', 'Business', 'Technology', 'Sports', 'Culture', 'Entertainment', 'Community', 'Other']).default('News'),
  summary: z.string().trim().max(280).default(''),
  content: z.string().trim().min(20).max(12000),
  imageUrl: z.string().url().or(z.literal('')).optional(),
  videoUrl: z.string().url().or(z.literal('')).optional(),
  status: z.enum(['draft', 'published']).default('draft')
});
const programmeSchema = z.object({
  title: z.string().trim().min(2).max(120),
  contentType: z.enum(['programme', 'movie', 'documentary', 'short']).default('programme'),
  category: z.enum(['News', 'Culture', 'Sports', 'Entertainment', 'Education', 'Other']),
  description: z.string().trim().max(1000).default(''),
  seriesTitle: z.string().trim().max(120).default(''),
  seasonNumber: z.number().int().min(1).max(99).default(1),
  episodeNumber: z.number().int().min(1).max(999).default(1),
  scheduledAt: z.string().datetime().nullable().optional(),
  status: z.enum(['draft', 'published']).default('draft'),
  videoUrl: z.string().url().or(z.literal('')).optional(),
  thumbnailUrl: z.string().url().or(z.literal('')).optional()
});

// Public view tracking stores daily aggregate counters only. It never stores IPs,
// account identifiers, cookies, or viewer-level histories.

const productionPlanInputSchema = z.object({
  episodeTitle: z.string().max(140).default(''),
  presenter: z.string().max(100).default(''),
  guests: z.string().max(240).default(''),
  recordDate: z.string().max(10).default(''),
  openingNotes: z.string().max(2500).default(''),
  segments: z.array(z.object({
    id: z.string().min(1).max(80),
    title: z.string().max(120).default(''),
    duration: z.number().min(0).max(240),
    presenter: z.string().max(100).default(''),
    cue: z.string().max(300).default(''),
    notes: z.string().max(700).default('')
  })).max(80).default([]),
  checks: z.record(z.boolean()).default({}),
  expectedUpdatedAt: z.string().datetime().nullable().optional()
});

const staffAnnouncementInputSchema = z.object({
  title: z.string().trim().min(4).max(120),
  body: z.string().trim().min(5).max(3000),
  priority: z.enum(['normal', 'important', 'urgent']).default('normal'),
  audience: z.enum(['all', 'admin', 'editor', 'producer', 'presenter']).default('all'),
  expiresAt: z.string().datetime().nullable().optional()
});
const staffAnnouncementUpdateSchema = z.object({ pinned: z.boolean().optional(), archived: z.boolean().optional() }).refine(value => Object.keys(value).length > 0);

const staffTaskCreateSchema = z.object({
  title: z.string().trim().min(3).max(140),
  details: z.string().trim().max(1200).default(''),
  category: z.enum(['Newsroom', 'Broadcast', 'Graphics', 'Production', 'Administration', 'Other']).default('Production'),
  priority: z.enum(['low', 'normal', 'high']).default('normal'),
  assignedToEmail: z.string().trim().email().max(180).or(z.literal('')).default(''),
  dueAt: z.string().datetime().nullable().optional()
});
const staffTaskUpdateSchema = z.object({
  status: z.enum(['todo', 'in_progress', 'done']).optional(),
  assignedToEmail: z.string().trim().email().max(180).or(z.literal('')).optional(),
  priority: z.enum(['low', 'normal', 'high']).optional(),
  dueAt: z.string().datetime().nullable().optional()
}).refine(value => Object.keys(value).length > 0);



const mediaSignSchema = z.object({
  resourceType: z.enum(['image', 'video']),
  fileName: z.string().trim().min(1).max(180),
  mimeType: z.string().trim().min(3).max(100),
  bytes: z.number().int().positive()
});
const mediaCompleteSchema = z.object({
  publicId: z.string().min(5).max(220),
  resourceType: z.enum(['image', 'video']),
  originalFilename: z.string().trim().min(1).max(180)
});

const viewSchema = z.object({
  contentType: z.enum(['programme', 'news', 'short']),
  contentId: z.string().trim().min(1).max(80),
  title: z.string().trim().min(1).max(150)
});
app.post('/api/analytics/view', async (req, res) => {
  const parsed = viewSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'View event is invalid.' });
  const { contentType, contentId, title } = parsed.data;
  const published = contentType === 'news'
    ? await NewsArticle.exists({ _id: contentId, status: 'published' })
    : await Programme.exists({ _id: contentId, status: 'published', ...(contentType === 'short' ? { contentType: 'short' } : { contentType: { $in: ['programme', null] } }) });
  if (!published) return res.status(404).json({ error: 'Published content was not found.' });
  const day = new Date().toISOString().slice(0, 10);
  await AnalyticsCounter.updateOne(
    { contentType, contentId, day },
    { $inc: { views: 1 }, $set: { title } },
    { upsert: true }
  );
  res.status(202).json({ ok: true });
});
const engagementSchema = z.object({
  action: z.enum(['like', 'follow', 'share', 'watch']),
  visitorKey: z.string().trim().min(8).max(120),
  eventKey: z.string().trim().min(8).max(120).optional()
});
app.get('/api/engagement', async (_req, res) => {
  const activeSince = new Date(Date.now() - 75000);
  const [likes, follows, shares, viewers, visitRows] = await Promise.all([
    StationEngagement.countDocuments({ action: 'like' }),
    StationEngagement.countDocuments({ action: 'follow' }),
    StationEngagement.countDocuments({ action: 'share' }),
    StationEngagement.countDocuments({ action: 'watch', lastSeen: { $gte: activeSince } }),
    StationPageView.aggregate([{ $group: { _id: null, total: { $sum: '$views' } } }])
  ]);
  const totalVisits = visitRows[0]?.total || 0;
  res.setHeader('Cache-Control', 'no-store');
  res.json({ likes, follows, shares, viewers, totalVisits, generatedAt: new Date().toISOString() });
});
app.post('/api/analytics/visit', async (_req, res) => {
  const day = new Date().toISOString().slice(0, 10);
  await StationPageView.updateOne({ day }, { $inc: { views: 1 } }, { upsert: true });
  res.status(202).json({ ok: true });
});
app.post('/api/engagement', async (req, res) => {
  const parsed = engagementSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Engagement event is invalid.' });
  const { action, visitorKey, eventKey } = parsed.data;
  const key = action === 'share' ? (eventKey || visitorKey) : visitorKey;
  const visitorHash = createHash('sha256').update(key).digest('hex');
  const now = new Date();
  await StationEngagement.updateOne(
    { action, visitorHash },
    { $set: { lastSeen: now }, $setOnInsert: { action, visitorHash, createdAt: now } },
    { upsert: true }
  );
  res.status(202).json({ ok: true });
});
app.get('/api/admin/analytics', requireAuth, requireRoles('admin', 'producer'), async (req, res) => {
  const days = Math.min(90, Math.max(7, Number(req.query.days) || 30));
  const since = new Date(Date.now() - (days - 1) * 86400000).toISOString().slice(0, 10);
  const rows = await AnalyticsCounter.find({ day: { $gte: since } }).sort({ day: 1 }).select('contentType contentId title day views -_id').lean();
  const totalViews = rows.reduce((sum, row) => sum + row.views, 0);
  const dailyMap = new Map<string, number>();
  const contentMap = new Map<string, { contentType: string; contentId: string; title: string; views: number }>();
  for (const row of rows) {
    dailyMap.set(row.day, (dailyMap.get(row.day) || 0) + row.views);
    const key = row.contentType + ':' + row.contentId;
    const current = contentMap.get(key) || { contentType: row.contentType, contentId: row.contentId, title: row.title, views: 0 };
    current.views += row.views;
    current.title = row.title;
    contentMap.set(key, current);
  }
  res.json({ days, totalViews, daily: Array.from(dailyMap, ([day, views]) => ({ day, views })), topContent: Array.from(contentMap.values()).sort((a, b) => b.views - a.views).slice(0, 10), privacy: 'Anonymous daily aggregates only; no viewer identifiers or IP addresses are stored.' });
});


type FootballProviderMatch = {
  id: number;
  utcDate: string;
  status: string;
  matchday?: number | null;
  competition?: { name?: string; code?: string; emblem?: string | null; area?: { name?: string; code?: string } };
  area?: { name?: string; code?: string };
  homeTeam?: { name?: string; shortName?: string; crest?: string | null };
  awayTeam?: { name?: string; shortName?: string; crest?: string | null };
  score?: { fullTime?: { home?: number | null; away?: number | null }; halfTime?: { home?: number | null; away?: number | null } };
};
let footballMatchesCache: { key: string; expiresAt: number; payload: unknown } | null = null;
const africanAreas = new Set(['Algeria','Angola','Benin','Botswana','Burkina Faso','Burundi','Cameroon','Cape Verde','Central African Republic','Chad','Comoros','Congo','Côte d’Ivoire','Democratic Republic of the Congo','Djibouti','Egypt','Equatorial Guinea','Eritrea','Eswatini','Ethiopia','Gabon','Gambia','Ghana','Guinea','Guinea-Bissau','Kenya','Lesotho','Liberia','Libya','Madagascar','Malawi','Mali','Mauritania','Mauritius','Morocco','Mozambique','Namibia','Niger','Nigeria','Rwanda','São Tomé and Príncipe','Senegal','Seychelles','Sierra Leone','Somalia','South Africa','South Sudan','Sudan','Tanzania','Togo','Tunisia','Uganda','Zambia','Zimbabwe']);
app.get('/api/football/matches', async (req, res) => {
  const token = process.env.FOOTBALL_DATA_API_TOKEN;
  if (!token) return res.json({
    configured: false,
    provider: 'football-data.org',
    coverage: 'Fixtures, results and standings for competitions included in the provider free tier.',
    matches: [],
    message: 'Football data is not connected yet. Add FOOTBALL_DATA_API_TOKEN to the backend Vercel project environment variables.'
  });
  const days = Math.min(7, Math.max(1, Number(req.query.days) || 7));
  const now = new Date();
  const dateFrom = now.toISOString().slice(0, 10);
  const end = new Date(now.getTime() + (days - 1) * 86400000);
  const dateTo = end.toISOString().slice(0, 10);
  const cacheKey = dateFrom + ':' + dateTo;
  if (footballMatchesCache?.key === cacheKey && footballMatchesCache.expiresAt > Date.now()) {
    return res.json({ ...footballMatchesCache.payload as object, cached: true });
  }
  try {
    const endpoint = new URL('https://api.football-data.org/v4/matches');
    endpoint.searchParams.set('dateFrom', dateFrom);
    endpoint.searchParams.set('dateTo', dateTo);
    const response = await fetch(endpoint, {
      headers: { 'X-Auth-Token': token, Accept: 'application/json' },
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) {
      const status = response.status === 401 || response.status === 403 ? 503 : response.status === 429 ? 503 : 502;
      return res.status(status).json({
        configured: true,
        provider: 'football-data.org',
        matches: [],
        error: response.status === 429 ? 'The free football data request limit has been reached. Please try again later.' : response.status === 401 || response.status === 403 ? 'The football data provider rejected the API token or this competition is outside the free plan.' : 'The football data provider is temporarily unavailable.'
      });
    }
    const raw = await response.json() as { matches?: FootballProviderMatch[] };
    const publishedStreams = await FootballVideo.find({ kind: 'live', status: 'published', rightsConfirmed: true }).lean();
    const streamByMatch = new Map(publishedStreams.filter(item => isApprovedFootballEmbed(item.embedUrl)).map(item => [item.matchId, item]));
    const matches = (Array.isArray(raw.matches) ? raw.matches : []).map(match => {
      const area = match.area || match.competition?.area || {};
      const areaName = area.name || '';
      const competitionName = match.competition?.name || 'Football';
      const isAfrican = africanAreas.has(areaName) || /africa|caf|afcon/i.test(competitionName) || area.code === 'CAF';
      return {
        id: match.id,
        utcDate: match.utcDate,
        status: match.status || 'SCHEDULED',
        matchday: match.matchday ?? null,
        competition: competitionName,
        competitionCode: match.competition?.code || '',
        competitionEmblem: match.competition?.emblem || null,
        area: areaName,
        region: isAfrican ? 'africa' : 'international',
        homeTeam: match.homeTeam?.name || 'Home team',
        homeShortName: match.homeTeam?.shortName || match.homeTeam?.name || 'Home',
        homeCrest: match.homeTeam?.crest || null,
        awayTeam: match.awayTeam?.name || 'Away team',
        awayShortName: match.awayTeam?.shortName || match.awayTeam?.name || 'Away',
        awayCrest: match.awayTeam?.crest || null,
        score: {
          home: match.score?.fullTime?.home ?? null,
          away: match.score?.fullTime?.away ?? null,
          halfTimeHome: match.score?.halfTime?.home ?? null,
          halfTimeAway: match.score?.halfTime?.away ?? null
        },
        watchUrl: null,
        streamProvider: streamByMatch.get(match.id)?.provider || null,
        embedUrl: streamByMatch.get(match.id)?.embedUrl || null
      };
    }).sort((a, b) => new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime());
    const payload = {
      configured: true,
      provider: 'football-data.org',
      coverage: 'Free-tier competition coverage; live score detail and competition access depend on the provider plan.',
      dateFrom,
      dateTo,
      matches,
      updatedAt: new Date().toISOString(),
      cached: false
    };
    footballMatchesCache = { key: cacheKey, expiresAt: Date.now() + 4 * 60 * 1000, payload };
    res.setHeader('Cache-Control', 'public, s-maxage=240, stale-while-revalidate=300');
    return res.json(payload);
  } catch {
    return res.status(502).json({ configured: true, provider: 'football-data.org', matches: [], error: 'Could not retrieve football fixtures right now. Please try again shortly.' });
  }
});


app.get('/api/football/highlights', async (_req, res) => {
  const items = await FootballVideo.find({ kind: 'highlight', status: 'published', rightsConfirmed: true })
    .sort({ createdAt: -1 }).limit(100).select('title description competition homeTeam awayTeam provider embedUrl thumbnailUrl createdAt').lean();
  res.json({ items: items.filter(item => isApprovedFootballEmbed(item.embedUrl)) });
});
app.get('/api/admin/football/videos', requireAuth, requireRoles('admin', 'editor', 'producer'), async (_req, res) => {
  const items = await FootballVideo.find({}).sort({ createdAt: -1 }).select('-createdBy').lean();
  res.json({ items });
});
app.post('/api/admin/football/videos', requireAuth, requireRoles('admin', 'editor', 'producer'), async (req, res) => {
  const parsed = footballVideoInputSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Football video details are invalid. Confirm rights and provide a valid HTTPS embed URL.', details: parsed.error.flatten() });
  if (!isApprovedFootballEmbed(parsed.data.embedUrl)) return res.status(400).json({ error: 'This video host is not approved. Add the rights-holder-approved domain to FOOTBALL_VIDEO_ALLOWED_HOSTS first. YouTube is not accepted.' });
  if (parsed.data.kind === 'live' && !parsed.data.matchId) return res.status(400).json({ error: 'A live stream must be linked to a match ID.' });
  const item = await FootballVideo.create({ ...parsed.data, createdBy: req.staff!.id });
  res.status(201).json({ item: { ...item.toObject(), createdBy: undefined } });
});
app.patch('/api/admin/football/videos/:id', requireAuth, requireRoles('admin', 'editor', 'producer'), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid football video ID.' });
  const parsed = footballVideoInputSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Football video update is invalid.', details: parsed.error.flatten() });
  if (parsed.data.rightsConfirmed !== undefined && parsed.data.rightsConfirmed !== true) return res.status(400).json({ error: 'Rights confirmation is required.' });
  if (parsed.data.embedUrl && !isApprovedFootballEmbed(parsed.data.embedUrl)) return res.status(400).json({ error: 'This video host is not approved. YouTube is not accepted.' });
  const item = await FootballVideo.findByIdAndUpdate(req.params.id, parsed.data, { new: true, runValidators: true }).select('-createdBy');
  if (!item) return res.status(404).json({ error: 'Football video not found.' });
  res.json({ item });
});
app.delete('/api/admin/football/videos/:id', requireAuth, requireRoles('admin'), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid football video ID.' });
  const item = await FootballVideo.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ error: 'Football video not found.' });
  res.status(204).end();
});

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'CAT CPN TV API', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' }));

app.post('/api/auth/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Enter a valid email and password.' });
  const user = await User.findOne({ email: parsed.data.email.toLowerCase(), active: true }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) return res.status(401).json({ error: 'Email or password is incorrect.' });
  setSessionCookie(res, issueSession({ id: user.id, email: user.email, role: user.role }));
  res.json({ user: { email: user.email, role: user.role } });
});
app.post('/api/auth/logout', (_req, res) => { clearSessionCookie(res); res.status(204).end(); });
app.get('/api/auth/me', requireAuth, (req, res) => res.json({ user: req.staff }));

app.get('/api/live', async (_req, res) => {
  const broadcast = await LiveBroadcast.findOne({}).lean() as { status?: string; playbackUrl?: string; title?: string; description?: string; logoKey?: string; tiktokStatus?: string; tiktokUrl?: string } | null;
  const status = broadcast?.status === 'live' && broadcast.playbackUrl ? 'live' : 'offline';
  res.json({
    status,
    title: broadcast?.title || 'CAT CPN TV Live',
    description: broadcast?.description || 'Our live channel is preparing for its next broadcast.',
    playbackUrl: status === 'live' ? broadcast!.playbackUrl : '',
    logoKey: broadcast?.logoKey || 'main',
    tiktokStatus: broadcast?.tiktokStatus === 'live' && broadcast.tiktokUrl ? 'live' : 'offline',
    tiktokUrl: broadcast?.tiktokUrl || ''
  });
});
app.get('/api/admin/live', requireAuth, requireRoles('admin', 'producer'), async (_req, res) => {
  const broadcast = await LiveBroadcast.findOne({}).lean();
  res.json({ item: broadcast || { title: 'CAT CPN TV Live', description: '', status: 'offline', playbackUrl: '', logoKey: 'main', tiktokStatus: 'offline', tiktokUrl: '' } });
});
app.put('/api/admin/live', requireAuth, requireRoles('admin', 'producer'), async (req, res) => {
  const parsed = liveSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Broadcast settings are invalid. A live channel requires a valid HTTPS playback URL.', details: parsed.error.flatten() });
  const previous = await LiveBroadcast.findOne({});
  let archivedPrevious = false;
  const shouldArchivePrevious = previous?.status === 'live'
    && Boolean(previous.playbackUrl)
    && (parsed.data.status !== 'live' || parsed.data.playbackUrl !== previous.playbackUrl);
  if (shouldArchivePrevious && previous?.playbackUrl) {
    try {
      const replayUrl = new URL(previous.playbackUrl);
      const host = replayUrl.hostname.toLowerCase().replace(/^www\./, '');
      const videoId = host === 'youtu.be'
        ? replayUrl.pathname.split('/').filter(Boolean)[0]
        : (replayUrl.searchParams.get('v') || replayUrl.pathname.match(/\/(?:live|embed|shorts|v)\/([A-Za-z0-9_-]{11})/)?.[1] || '');
      const isYouTube = ['youtube.com', 'm.youtube.com', 'youtu.be', 'youtube-nocookie.com'].includes(host);
      if (isYouTube && /^[A-Za-z0-9_-]{11}$/.test(videoId || '') && !(await Programme.exists({ videoUrl: previous.playbackUrl }))) {
        await Programme.create({
          title: (previous.title || 'CAT CPN TV Broadcast') + ' — Replay',
          contentType: 'programme',
          category: 'Other',
          description: 'Recorded broadcast replay. Availability depends on the original YouTube channel having live-stream archiving enabled.',
          scheduledAt: previous.updatedAt || new Date(),
          status: 'published',
          videoUrl: previous.playbackUrl,
          thumbnailUrl: 'https://img.youtube.com/vi/' + videoId + '/hqdefault.jpg',
          createdBy: req.staff!.id
        });
        archivedPrevious = true;
      }
    } catch {
      // A non-YouTube stream may not provide a replay URL after it ends.
    }
  }
  const item = await LiveBroadcast.findOneAndUpdate(
    {},
    { ...parsed.data, updatedBy: req.staff!.id },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  ).select('-updatedBy');
  res.json({ item, archivedPrevious });
});
app.get('/api/media/tiktok-embed', async (req, res) => {
  const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
  let source: URL;
  try { source = new URL(rawUrl); } catch { return res.status(400).json({ error: 'A valid TikTok URL is required.' }); }
  const allowedHosts = new Set(['tiktok.com', 'www.tiktok.com', 'm.tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com']);
  if (source.protocol !== 'https:' || !allowedHosts.has(source.hostname.toLowerCase())) {
    return res.status(400).json({ error: 'Only TikTok video links can be resolved.' });
  }
  try {
    const response = await fetch('https://www.tiktok.com/oembed?url=' + encodeURIComponent(source.toString()), {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) return res.status(422).json({ error: 'TikTok could not provide an embeddable player for this video.' });
    const data = await response.json() as { embed_product_id?: string; html?: string };
    const id = data.embed_product_id || data.html?.match(/player\/v1\/(\d{8,25})/)?.[1] || '';
    if (!/^\d{8,25}$/.test(id)) return res.status(422).json({ error: 'This TikTok link did not return a valid public video.' });
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
    return res.json({ embedUrl: 'https://www.tiktok.com/player/v1/' + id + '?autoplay=0&controls=1&description=1' });
  } catch {
    return res.status(502).json({ error: 'TikTok could not be reached. Open the original link to check its availability.' });
  }
});
app.get('/api/videos', async (_req, res) => {
  const items = await Programme.find({ status: 'published' }).sort({ scheduledAt: 1, createdAt: -1 }).select('-createdBy');
  res.json({ items });
});
app.get('/api/news', async (_req, res) => {
  const records = await NewsArticle.find({ status: 'published' }).sort({ publishedAt: -1 }).limit(15).select('title category summary content imageUrl videoUrl sourceName imported publishedAt').lean();
  const stripPublicUrls = (value: string) => value.replace(/https?:\/\/[^\s<>"']+/gi, '').replace(/\s{2,}/g, ' ').trim();
  const items = records.map(item => ({ ...item, summary: stripPublicUrls(item.summary || ''), content: stripPublicUrls(item.content || '') }));
  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=120, stale-while-revalidate=300');
  res.json({ items });
});

// Vercel Schedule: publish short, attributed source-reported updates; never copy full publisher articles or media.
app.get('/api/cron/news-ingest', async (req, res) => {
  const secret = process.env.CRON_SECRET;
  if (!secret) return res.status(503).json({ error: 'CRON_SECRET is not configured.' });
  if (req.headers.authorization !== 'Bearer ' + secret) return res.status(401).json({ error: 'Unauthorized.' });
  try {
    const result = await ingestNewsFeeds();
    res.setHeader('Cache-Control', 'no-store');
    return res.json({ ok: true, ...result });
  } catch {
    return res.status(500).json({ error: 'News collection failed. Check the API logs.' });
  }
});
app.get('/api/schedule', async (_req, res) => {
  const items = await Programme.find({
    status: 'published', contentType: 'programme',
    scheduledAt: { $gte: new Date() }
  }).sort({ scheduledAt: 1 }).limit(30).select('title category scheduledAt');
  res.json({ items });
});


app.get('/api/admin/production-plans', requireAuth, requireRoles('admin', 'editor', 'producer', 'presenter'), async (_req, res) => {
  const items = await ProductionPlan.find().sort({ updatedAt: -1 }).select('-updatedBy').lean();
  res.json({ items: items.map(item => ({ ...item, programmeId: String(item.programmeId) })) });
});
app.put('/api/admin/production-plans/:programmeId', requireAuth, requireRoles('admin', 'editor', 'producer', 'presenter'), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.programmeId)) return res.status(400).json({ error: 'Invalid programme ID.' });
  const parsed = productionPlanInputSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Production plan details are invalid.', details: parsed.error.flatten() });
  const programme = await Programme.findById(req.params.programmeId).select('_id');
  if (!programme) return res.status(404).json({ error: 'Programme not found.' });
  const existing = await ProductionPlan.findOne({ programmeId: programme._id });
  const expected = parsed.data.expectedUpdatedAt ?? null;
  if ((existing?.updatedAt?.toISOString() ?? null) !== expected) {
    return res.status(409).json({ error: 'This production plan was updated by another staff member. Refresh the latest version before saving.' });
  }
  const { expectedUpdatedAt: _expectedUpdatedAt, ...fields } = parsed.data;
  try {
    await ProductionPlan.findOneAndUpdate(
      { programmeId: programme._id },
      { ...fields, updatedBy: req.staff!.id },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).select('-updatedBy');
    const savedPlan = await ProductionPlan.findOne({ programmeId: programme._id }).select('-updatedBy').lean();
    if (!savedPlan) return res.status(500).json({ error: 'Could not save production plan.' });
    res.json({ item: savedPlan });
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && (error as { code?: number }).code === 11000) {
      return res.status(409).json({ error: 'Another staff member created this plan at the same time. Refresh the latest version.' });
    }
    throw error;
  }
});

// Staff notices are private and visible only to signed-in staff in the selected audience.

// Cloudinary signed uploads: API secrets remain on the server.
app.get('/api/admin/media', requireAuth, requireRoles('admin', 'editor', 'producer'), async (_req, res) => {
  const items = await MediaAsset.find().sort({ createdAt: -1 }).limit(100).select('-createdBy').lean();
  res.json({ items });
});
app.post('/api/admin/media/sign', requireAuth, requireRoles('admin', 'editor', 'producer', 'reporter'), async (req, res) => {
  const parsed = mediaSignSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Media details are invalid.' });
  const { resourceType, mimeType, bytes } = parsed.data;
  const maxBytes = resourceType === 'image' ? 15 * 1024 * 1024 : 100 * 1024 * 1024;
  const allowed = resourceType === 'image'
    ? ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    : ['video/mp4', 'video/quicktime', 'video/webm', 'video/x-m4v'];
  if (!allowed.includes(mimeType) || bytes > maxBytes) {
    return res.status(400).json({ error: resourceType === 'image' ? 'Choose JPG, PNG, WEBP or GIF up to 15 MB.' : 'Choose MP4, MOV, WEBM or M4V video up to 100 MB.' });
  }
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) return res.status(503).json({ error: 'Media storage is not configured yet. Add the Cloudinary environment variables to the API deployment.' });
  const timestamp = Math.floor(Date.now() / 1000);
  const publicId = 'cat-cpn-tv/' + randomUUID();
  const allowedFormats = resourceType === 'image' ? 'jpg,jpeg,png,webp,gif' : 'mp4,mov,webm,m4v';
  const params: Record<string, string> = {
    allowed_formats: allowedFormats,
    overwrite: 'false',
    public_id: publicId,
    timestamp: String(timestamp)
  };
  const signatureBase = Object.keys(params).sort().map(key => key + '=' + params[key]).join('&');
  const signature = createHash('sha1').update(signatureBase + apiSecret).digest('hex');
  res.json({ cloudName, apiKey, timestamp, signature, publicId, resourceType, allowedFormats });
});
app.post('/api/admin/media/complete', requireAuth, requireRoles('admin', 'editor', 'producer', 'reporter'), async (req, res) => {
  const parsed = mediaCompleteSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Uploaded media details are invalid.' });
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) return res.status(503).json({ error: 'Media storage is not configured.' });
  if (!parsed.data.publicId.startsWith('cat-cpn-tv/')) return res.status(400).json({ error: 'Media upload reference is invalid.' });
  const endpoint = 'https://api.cloudinary.com/v1_1/' + encodeURIComponent(cloudName) + '/resources/' + parsed.data.resourceType + '/upload/' + encodeURIComponent(parsed.data.publicId);
  const providerResponse = await fetch(endpoint, {
    headers: { Authorization: 'Basic ' + Buffer.from(apiKey + ':' + apiSecret).toString('base64') }
  });
  if (!providerResponse.ok) return res.status(400).json({ error: 'The storage provider could not verify the uploaded file.' });
  const remote = await providerResponse.json() as {
    public_id?: string; secure_url?: string; resource_type?: string;
    format?: string; bytes?: number; original_filename?: string
  };
  const maxBytes = parsed.data.resourceType === 'image' ? 15 * 1024 * 1024 : 100 * 1024 * 1024;
  const allowedFormats = parsed.data.resourceType === 'image'
    ? ['jpg', 'jpeg', 'png', 'webp', 'gif']
    : ['mp4', 'mov', 'webm', 'm4v'];
  if (remote.public_id !== parsed.data.publicId ||
      remote.resource_type !== parsed.data.resourceType ||
      !remote.secure_url?.startsWith('https://res.cloudinary.com/') ||
      !remote.format || !allowedFormats.includes(remote.format.toLowerCase()) ||
      !remote.bytes || remote.bytes > maxBytes) {
    return res.status(400).json({ error: 'The uploaded file did not pass media validation.' });
  }
  const item = await MediaAsset.findOneAndUpdate({ publicId: remote.public_id }, {
    publicId: remote.public_id,
    secureUrl: remote.secure_url,
    resourceType: remote.resource_type,
    format: remote.format,
    bytes: remote.bytes,
    originalFilename: parsed.data.originalFilename.slice(0, 180),
    createdBy: req.staff!.id
  }, { new: true, upsert: true, runValidators: true }).select('-createdBy');
  res.status(201).json({ item });
});

app.get('/api/admin/tasks', requireAuth, requireRoles('admin', 'editor', 'producer', 'presenter'), async (_req, res) => {
  const items = await StaffTask.find({}).sort({ status: 1, dueAt: 1, createdAt: -1 }).lean();
  res.json({ items });
});
app.post('/api/admin/tasks', requireAuth, requireRoles('admin', 'editor', 'producer'), async (req, res) => {
  const parsed = staffTaskCreateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Task details are invalid.', details: parsed.error.flatten() });
  const item = await StaffTask.create({ ...parsed.data, dueAt: parsed.data.dueAt ? new Date(parsed.data.dueAt) : null, createdByEmail: req.staff!.email });
  res.status(201).json({ item });
});
app.patch('/api/admin/tasks/:id', requireAuth, requireRoles('admin', 'editor', 'producer', 'presenter'), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid task ID.' });
  const parsed = staffTaskUpdateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Task update is invalid.' });
  const existing = await StaffTask.findById(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Task not found.' });
  const canManage = ['admin', 'editor', 'producer'].includes(req.staff!.role);
  if (!canManage && existing.assignedToEmail !== req.staff!.email.toLowerCase()) return res.status(403).json({ error: 'You can update only tasks assigned to your staff account.' });
  if (!canManage && Object.keys(parsed.data).some(key => key !== 'status')) return res.status(403).json({ error: 'Assigned staff can update task status only.' });
  const patch = { ...parsed.data, ...(parsed.data.dueAt !== undefined ? { dueAt: parsed.data.dueAt ? new Date(parsed.data.dueAt) : null } : {}) };
  const item = await StaffTask.findByIdAndUpdate(req.params.id, patch, { new: true, runValidators: true });
  res.json({ item });
});
app.delete('/api/admin/tasks/:id', requireAuth, requireRoles('admin', 'editor', 'producer'), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid task ID.' });
  const item = await StaffTask.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ error: 'Task not found.' });
  res.status(204).end();
});

app.get('/api/admin/announcements', requireAuth, requireRoles('admin', 'editor', 'producer', 'presenter'), async (req, res) => {
  const now = new Date();
  const items = await StaffAnnouncement.find({ archived: false, $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }], $and: [{ $or: [{ audience: 'all' }, { audience: req.staff!.role }] }] })
    .sort({ pinned: -1, createdAt: -1 }).select('-createdBy').lean();
  res.json({ items });
});
app.post('/api/admin/announcements', requireAuth, requireRoles('admin', 'editor', 'producer'), async (req, res) => {
  const parsed = staffAnnouncementInputSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Announcement details are invalid.', details: parsed.error.flatten() });
  const item = await StaffAnnouncement.create({ ...parsed.data, expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null, createdBy: req.staff!.id });
  res.status(201).json({ item: { ...item.toObject(), createdBy: undefined } });
});
app.patch('/api/admin/announcements/:id', requireAuth, requireRoles('admin', 'editor', 'producer'), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid announcement ID.' });
  const parsed = staffAnnouncementUpdateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Announcement update is invalid.' });
  const item = await StaffAnnouncement.findByIdAndUpdate(req.params.id, parsed.data, { new: true, runValidators: true }).select('-createdBy');
  if (!item) return res.status(404).json({ error: 'Announcement not found.' });
  res.json({ item });
});
app.delete('/api/admin/announcements/:id', requireAuth, requireRoles('admin'), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid announcement ID.' });
  const item = await StaffAnnouncement.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ error: 'Announcement not found.' });
  res.status(204).end();
});


const submissionInputSchema = z.object({
  title: z.string().trim().min(4).max(150),
  category: z.enum(['News', 'Business', 'Technology', 'Sports', 'Culture', 'Entertainment', 'Community', 'Other']).default('News'),
  summary: z.string().trim().max(280).default(''),
  draftContent: z.string().trim().max(12000).default(''),
  locationLabel: z.string().trim().max(160).default(''),
  eventDate: z.string().datetime().nullable().optional(),
  sourceNotes: z.string().trim().max(3000).default(''),
  sourceLinks: z.array(z.string().url().refine(value => new URL(value).protocol === 'https:')).max(12).default([]),
  attachments: z.array(z.object({
    publicId: z.string().min(5).max(220),
    caption: z.string().trim().max(240).default(''),
    credit: z.string().trim().max(160).default('')
  })).max(12).default([]),
  submit: z.boolean().default(false)
});
const submissionReviewSchema = z.object({
  status: z.enum(['in_review', 'changes_requested', 'approved', 'rejected']),
  note: z.string().trim().max(1200).default('')
});

// Reporters can read and edit only their own private submissions.
app.get('/api/reporter/submissions', requireAuth, requireRoles('reporter'), async (req, res) => {
  const items = await NewsSubmission.find({ reporterId: req.staff!.id }).sort({ updatedAt: -1 }).lean();
  res.json({ items });
});
app.post('/api/reporter/submissions', requireAuth, requireRoles('reporter'), async (req, res) => {
  const parsed = submissionInputSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Submission details are invalid.', details: parsed.error.flatten() });
  if (parsed.data.submit && parsed.data.draftContent.trim().length < 20) return res.status(400).json({ error: 'Add at least 20 characters of story draft before submitting.' });
  const assets = parsed.data.attachments.length
    ? await MediaAsset.find({ publicId: { $in: parsed.data.attachments.map(item => item.publicId) }, createdBy: req.staff!.id }).lean()
    : [];
  if (assets.length !== parsed.data.attachments.length) return res.status(400).json({ error: 'One or more attachments are not verified uploads belonging to this reporter.' });
  const byId = new Map(assets.map(asset => [asset.publicId, asset]));
  const attachments = parsed.data.attachments.map(item => {
    const asset = byId.get(item.publicId)!;
    return { publicId: asset.publicId, secureUrl: asset.secureUrl, resourceType: asset.resourceType, caption: item.caption, credit: item.credit };
  });
  const item = await NewsSubmission.create({
    title: parsed.data.title, category: parsed.data.category, summary: parsed.data.summary,
    draftContent: parsed.data.draftContent, locationLabel: parsed.data.locationLabel,
    eventDate: parsed.data.eventDate ? new Date(parsed.data.eventDate) : null,
    sourceNotes: parsed.data.sourceNotes, sourceLinks: parsed.data.sourceLinks,
    attachments, reporterId: req.staff!.id, status: parsed.data.submit ? 'submitted' : 'draft'
  });
  res.status(201).json({ item });
});
app.patch('/api/reporter/submissions/:id', requireAuth, requireRoles('reporter'), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid submission ID.' });
  const parsed = submissionInputSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Submission details are invalid.', details: parsed.error.flatten() });
  if (parsed.data.submit && parsed.data.draftContent.trim().length < 20) return res.status(400).json({ error: 'Add at least 20 characters of story draft before submitting.' });
  const existing = await NewsSubmission.findOne({ _id: req.params.id, reporterId: req.staff!.id });
  if (!existing) return res.status(404).json({ error: 'Submission not found.' });
  if (!['draft', 'changes_requested'].includes(existing.status)) return res.status(409).json({ error: 'This submission is locked while it is under review or after an editorial decision.' });
  const assets = parsed.data.attachments.length
    ? await MediaAsset.find({ publicId: { $in: parsed.data.attachments.map(item => item.publicId) }, createdBy: req.staff!.id }).lean()
    : [];
  if (assets.length !== parsed.data.attachments.length) return res.status(400).json({ error: 'One or more attachments are not verified uploads belonging to this reporter.' });
  const byId = new Map(assets.map(asset => [asset.publicId, asset]));
  existing.set({
    title: parsed.data.title, category: parsed.data.category, summary: parsed.data.summary,
    draftContent: parsed.data.draftContent, locationLabel: parsed.data.locationLabel,
    eventDate: parsed.data.eventDate ? new Date(parsed.data.eventDate) : null,
    sourceNotes: parsed.data.sourceNotes, sourceLinks: parsed.data.sourceLinks,
    attachments: parsed.data.attachments.map(item => {
      const asset = byId.get(item.publicId)!;
      return { publicId: asset.publicId, secureUrl: asset.secureUrl, resourceType: asset.resourceType, caption: item.caption, credit: item.credit };
    }),
    status: parsed.data.submit ? 'submitted' : 'draft'
  });
  await existing.save();
  res.json({ item: existing });
});
app.get('/api/admin/submissions', requireAuth, requireRoles('admin', 'editor', 'producer'), async (req, res) => {
  const status = typeof req.query.status === 'string' ? req.query.status : '';
  const allowed = ['draft', 'submitted', 'in_review', 'changes_requested', 'approved', 'rejected'];
  if (status && !allowed.includes(status)) return res.status(400).json({ error: 'Invalid submission status filter.' });
  const items = await NewsSubmission.find(status ? { status } : {}).sort({ updatedAt: -1 }).populate('reporterId', 'email').lean();
  res.json({ items });
});
const submissionAssignmentSchema = z.object({
  reporterId: z.string().regex(/^[a-f0-9]{24}$/i).nullable(),
  note: z.string().trim().max(600).default(''),
  dueAt: z.string().datetime().nullable().optional()
});
app.get('/api/admin/reporters', requireAuth, requireRoles('admin', 'editor', 'producer'), async (_req, res) => {
  const items = await User.find({ role: 'reporter', active: true }).select('email').sort({ email: 1 }).lean();
  res.json({ items });
});
app.patch('/api/admin/submissions/:id/assignment', requireAuth, requireRoles('admin', 'editor', 'producer'), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid submission ID.' });
  const parsed = submissionAssignmentSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Assignment details are invalid.' });
  const submission = await NewsSubmission.findById(req.params.id);
  if (!submission) return res.status(404).json({ error: 'Submission not found.' });
  if (!['submitted', 'in_review', 'changes_requested', 'approved'].includes(submission.status)) return res.status(409).json({ error: 'Only submitted stories can be assigned.' });
  if (parsed.data.reporterId) {
    const reporter = await User.findOne({ _id: parsed.data.reporterId, role: 'reporter', active: true }).select('_id');
    if (!reporter) return res.status(400).json({ error: 'Choose an active reporter account.' });
    submission.assignedTo = reporter._id as any;
  } else submission.assignedTo = null as any;
  submission.assignmentNote = parsed.data.note;
  submission.dueAt = parsed.data.dueAt ? new Date(parsed.data.dueAt) : null;
  await submission.save();
  res.json({ item: submission });
});

app.patch('/api/admin/submissions/:id/review', requireAuth, requireRoles('admin', 'editor', 'producer'), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid submission ID.' });
  const parsed = submissionReviewSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Editorial decision is invalid.', details: parsed.error.flatten() });
  const item = await NewsSubmission.findById(req.params.id);
  if (!item) return res.status(404).json({ error: 'Submission not found.' });
  if (!['submitted', 'in_review', 'changes_requested'].includes(item.status)) return res.status(409).json({ error: 'This submission is no longer awaiting editorial review.' });
  item.status = parsed.data.status;
  item.editorNotes = parsed.data.note;
  item.reviewedBy = req.staff!.id as any;
  item.reviewedAt = new Date();
  item.decisionHistory.push({ status: parsed.data.status, note: parsed.data.note, decidedBy: req.staff!.id as any, decidedAt: new Date() } as any);
  await item.save();
  res.json({ item });
});


app.post('/api/admin/submissions/:id/create-news-draft', requireAuth, requireRoles('admin', 'editor', 'producer'), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid submission ID.' });
  const submission = await NewsSubmission.findById(req.params.id);
  if (!submission) return res.status(404).json({ error: 'Submission not found.' });
  if (submission.status !== 'approved') return res.status(409).json({ error: 'Only editor-approved submissions can become newsroom drafts.' });
  if (submission.articleId) {
    const existing = await NewsArticle.findById(submission.articleId).select('-createdBy');
    if (existing) return res.json({ item: existing, alreadyCreated: true });
  }
  if (submission.draftContent.trim().length < 20) return res.status(400).json({ error: 'The approved story needs at least 20 characters of article text.' });
  const leadImage = submission.attachments.find((file: { resourceType: string; secureUrl: string }) => file.resourceType === 'image' && file.secureUrl.startsWith('https://'));
  const article = await NewsArticle.create({
    title: submission.title,
    category: submission.category,
    summary: submission.summary,
    content: submission.draftContent,
    imageUrl: leadImage?.secureUrl || '',
    status: 'draft',
    publishedAt: null,
    createdBy: req.staff!.id
  });
  submission.articleId = article._id as any;
  await submission.save();
  res.status(201).json({ item: article, alreadyCreated: false });
});

app.get('/api/admin/news', requireAuth, requireRoles('admin', 'editor', 'producer', 'presenter'), async (_req, res) => {
  const items = await NewsArticle.find().sort({ updatedAt: -1 }).select('-createdBy');
  res.json({ items });
});
app.post('/api/admin/news', requireAuth, requireRoles('admin', 'editor', 'producer'), async (req, res) => {
  const parsed = newsSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'News article details are invalid.', details: parsed.error.flatten() });
  const item = await NewsArticle.create({ ...parsed.data, publishedAt: parsed.data.status === 'published' ? new Date() : null, createdBy: req.staff!.id });
  res.status(201).json({ item });
});
app.patch('/api/admin/news/:id', requireAuth, requireRoles('admin', 'editor', 'producer'), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid news article ID.' });
  const parsed = newsSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'News article update is invalid.', details: parsed.error.flatten() });
  const update = { ...parsed.data, ...(parsed.data.status === 'published' ? { publishedAt: new Date() } : parsed.data.status === 'draft' ? { publishedAt: null } : {}) };
  const item = await NewsArticle.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true }).select('-createdBy');
  if (!item) return res.status(404).json({ error: 'News article not found.' });
  res.json({ item });
});
app.delete('/api/admin/news/:id', requireAuth, requireRoles('admin'), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid news article ID.' });
  const item = await NewsArticle.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ error: 'News article not found.' });
  res.status(204).end();
});

app.get('/api/admin/staff', requireAuth, requireRoles('admin'), async (_req, res) => {
  const staff = await User.find().select('email role active createdAt').sort({ createdAt: 1 });
  res.json({ items: staff });
});
app.post('/api/admin/staff', requireAuth, requireRoles('admin'), async (req, res) => {
  const parsed = staffSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Staff details are invalid.', details: parsed.error.flatten() });
  const email = parsed.data.email.toLowerCase();
  if (await User.exists({ email })) return res.status(409).json({ error: 'A staff account with this email already exists.' });
  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const user = await User.create({ email, passwordHash, role: parsed.data.role, active: true });
  res.status(201).json({ user: { id: user.id, email: user.email, role: user.role, active: user.active } });
});
app.patch('/api/admin/staff/:id', requireAuth, requireRoles('admin'), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid staff ID.' });
  if (req.params.id === req.staff!.id && req.body?.active === false) return res.status(400).json({ error: 'You cannot deactivate your own account.' });
  const parsed = staffUpdateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Staff update is invalid.' });
  if (req.params.id === req.staff!.id && parsed.data.role && parsed.data.role !== 'admin') {
    return res.status(400).json({ error: 'You cannot remove your own administrator role.' });
  }
  const existing = await User.findById(req.params.id).select('role active');
  if (!existing) return res.status(404).json({ error: 'Staff account not found.' });
  const removingLastAdmin = existing.role === 'admin' && (
    parsed.data.role !== undefined && parsed.data.role !== 'admin' ||
    parsed.data.active === false && existing.active
  );
  if (removingLastAdmin && await User.countDocuments({ role: 'admin', active: true }) <= 1) {
    return res.status(400).json({ error: 'At least one active administrator must remain on the station.' });
  }
  const user = await User.findByIdAndUpdate(req.params.id, parsed.data, { new: true, runValidators: true }).select('email role active');
  if (!user) return res.status(404).json({ error: 'Staff account not found.' });
  res.json({ user });
});

app.get('/api/admin/programmes', requireAuth, requireRoles('admin', 'editor', 'producer', 'presenter'), async (_req, res) => {
  const items = await Programme.find().sort({ updatedAt: -1 }).select('-createdBy');
  res.json({ items });
});
app.post('/api/admin/programmes', requireAuth, requireRoles('admin', 'editor'), async (req, res) => {
  const parsed = programmeSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Programme details are invalid.', details: parsed.error.flatten() });
  const item = await Programme.create({ ...parsed.data, scheduledAt: parsed.data.scheduledAt ? new Date(parsed.data.scheduledAt) : null, createdBy: req.staff!.id });
  res.status(201).json({ item });
});
app.patch('/api/admin/programmes/:id', requireAuth, requireRoles('admin', 'editor'), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid programme ID.' });
  const parsed = programmeSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Programme details are invalid.', details: parsed.error.flatten() });
  const update = { ...parsed.data, ...(parsed.data.scheduledAt !== undefined ? { scheduledAt: parsed.data.scheduledAt ? new Date(parsed.data.scheduledAt) : null } : {}) };
  const item = await Programme.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true }).select('-createdBy');
  if (!item) return res.status(404).json({ error: 'Programme not found.' });
  res.json({ item });
});
app.delete('/api/admin/programmes/:id', requireAuth, requireRoles('admin'), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid programme ID.' });
  const item = await Programme.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ error: 'Programme not found.' });
  res.status(204).end();
});

app.get('/api/admin/newsroom/overview', requireAuth, requireRoles('admin', 'editor', 'producer'), async (_req, res) => {
  const [submissionCounts, articleCounts, recentSubmissions, recentArticles, dueAssignments] = await Promise.all([
    NewsSubmission.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    NewsArticle.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    NewsSubmission.find({ status: { $in: ['submitted', 'in_review', 'changes_requested', 'approved'] } })
      .sort({ updatedAt: -1 }).limit(8).populate('reporterId', 'email').populate('assignedTo', 'email')
      .select('title category status reporterId assignedTo dueAt updatedAt articleId').lean(),
    NewsArticle.find().sort({ updatedAt: -1 }).limit(6).select('title category status publishedAt updatedAt').lean(),
    NewsSubmission.find({ assignedTo: { $ne: null }, dueAt: { $ne: null }, status: { $nin: ['rejected'] } })
      .sort({ dueAt: 1 }).limit(8).populate('assignedTo', 'email')
      .select('title status assignedTo dueAt').lean()
  ]);
  const countMap = (rows: Array<{_id: string; count: number}>) => Object.fromEntries(rows.map(row => [row._id, row.count]));
  res.json({
    submissions: countMap(submissionCounts),
    articles: countMap(articleCounts),
    recentSubmissions,
    recentArticles,
    dueAssignments,
    generatedAt: new Date().toISOString()
  });
});

app.use((_req, res) => res.status(404).json({ error: 'Route not found.' }));
app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('API error:', error instanceof Error ? error.message : 'Unknown error');
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

// Vercel serves this Express app through backend/api/[...all].ts. Local development
// uses the separate dev entry point so the server can listen on PORT.
