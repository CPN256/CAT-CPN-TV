import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';

const app = express();
const port = Number(process.env.PORT || 4000);
const origin = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';

app.use(helmet());
app.use(cors({ origin, credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 120, standardHeaders: 'draft-7', legacyHeaders: false }));

const liveSchema = z.object({
  status: z.enum(['offline', 'live']).default('offline'),
  title: z.string().trim().min(1).max(120).default('CAT CPN TV Live'),
  playbackUrl: z.string().url().optional().or(z.literal(''))
});

const videos = [
  { id: 'show-001', title: 'The World in Focus', category: 'News', description: 'Stories and perspectives shaping the world.', thumbnail: '', publishedAt: null },
  { id: 'show-002', title: 'The Culture Lounge', category: 'Culture', description: 'Music, people, creativity and culture.', thumbnail: '', publishedAt: null },
  { id: 'show-003', title: 'The Matchday Review', category: 'Sports', description: 'A fresh look at sporting moments.', thumbnail: '', publishedAt: null }
];

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'CAT CPN TV API' }));

app.get('/api/live', (_req, res) => {
  const parsed = liveSchema.safeParse({
    status: process.env.LIVE_STATUS || 'offline',
    title: process.env.LIVE_TITLE || 'CAT CPN TV Live',
    playbackUrl: process.env.LIVE_PLAYBACK_URL || ''
  });
  if (!parsed.success) return res.status(500).json({ error: 'Live channel configuration is invalid.' });
  const { status, title, playbackUrl } = parsed.data;
  res.json({ status, title, playbackUrl: status === 'live' ? playbackUrl : '' });
});

app.get('/api/videos', (_req, res) => res.json({ items: videos }));
app.get('/api/news', (_req, res) => res.json({ items: [] }));
app.get('/api/schedule', (_req, res) => res.json({ items: [] }));

app.use((_req, res) => res.status(404).json({ error: 'Route not found.' }));

app.listen(port, () => {
  console.log(`CAT CPN TV API listening on port ${port}`);
});
