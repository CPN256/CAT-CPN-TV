import { NewsArticle, User } from './models.js';

type FeedItem = { title: string; link: string; description: string; imageUrl: string; date?: Date; source: string };

function decode(value: string) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&').replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'").replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
    .replace(/&#(\d+);/g, (_m, n) => String.fromCodePoint(Number(n)))
    .replace(/\s+/g, ' ').trim();
}

function field(block: string, name: string) {
  const match = block.match(new RegExp('<' + name + '(?:\\s[^>]*)?>([\\s\\S]*?)<\\/' + name + '>', 'i'));
  return match ? decode(match[1]) : '';
}

function extractImage(block: string): string {
  const candidates = [
    ...[...block.matchAll(/<(?:media:thumbnail|media:content|enclosure)\\b[^>]*url=[\"']([^\"']+)[\"'][^>]*>/gi)].map(match => match[1]),
    ...[...block.matchAll(/<img\\b[^>]*src=[\"']([^\"']+)[\"'][^>]*>/gi)].map(match => match[1])
  ];
  for (const candidate of candidates) {
    try {
      const url = new URL(candidate.replace(/&amp;/g, '&'));
      if (url.protocol === 'https:') return url.toString();
    } catch { /* Ignore malformed feed image URLs. */ }
  }
  return '';
}

function parseItems(xml: string): FeedItem[] {
  const blocks = [...xml.matchAll(/<(item|entry)\b[^>]*>([\s\S]*?)<\/\1>/gi)].map(match => match[2]);
  return blocks.map(block => {
    const title = field(block, 'title');
    const description = field(block, 'content:encoded') || field(block, 'content') || field(block, 'description') || field(block, 'summary');
    const linkTag = block.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*\/?\s*>/i);
    const link = field(block, 'link') || linkTag?.[1] || '';
    const dateText = field(block, 'pubDate') || field(block, 'published') || field(block, 'updated');
    const source = field(block, 'source') || (() => { try { return new URL(link).hostname.replace(/^www\./, ''); } catch { return 'News publisher'; } })();
    const date = dateText ? new Date(dateText) : undefined;
    return { title, link, description, imageUrl: extractImage(block), source, date: date && Number.isFinite(date.getTime()) ? date : undefined };
  }).filter(item => item.title.length >= 12 && /^https:\/\//i.test(item.link));
}

const DEFAULT_FEEDS = [
  { category: 'News', url: 'https://news.google.com/rss?hl=en-UG&gl=UG&ceid=UG:en' },
  { category: 'Sports', url: 'https://news.google.com/rss/headlines/section/topic/SPORTS?hl=en-UG&gl=UG&ceid=UG:en' },
  { category: 'Technology', url: 'https://news.google.com/rss/headlines/section/topic/TECHNOLOGY?hl=en-UG&gl=UG&ceid=UG:en' },
  { category: 'News', url: 'https://www.independent.co.ug/feed/' },
  { category: 'Business', url: 'https://www.monitor.co.ug/service/rss/uganda/1448284/feed.rss' },
  { category: 'Entertainment', url: 'https://news.google.com/rss/headlines/section/topic/ENTERTAINMENT?hl=en&gl=US&ceid=US:en' },
  { category: 'News', url: 'https://news.google.com/rss?hl=en&gl=US&ceid=US:en' }
];

function feedsFromEnvironment() {
  const configured = (process.env.NEWS_RSS_FEEDS || '').split(',').map(value => value.trim()).filter(Boolean);
  if (!configured.length) return DEFAULT_FEEDS;
  return configured.map(value => {
    const [category, url] = value.split('|').map(part => part.trim());
    return { category: category || 'News', url: url || '' };
  }).filter(feed => /^https:\/\//i.test(feed.url));
}

export async function ingestNewsFeeds() {
  const editor = await User.findOne({ active: true, role: { $in: ['admin', 'editor'] } }).select('_id');
  if (!editor) return { imported: 0, skipped: 0, message: 'No active newsroom editor account exists yet.' };

  let imported = 0;
  let skipped = 0;
  const errors: string[] = [];
  for (const feed of feedsFromEnvironment()) {
    try {
      const response = await fetch(feed.url, { headers: { 'User-Agent': 'CAT-CPN-TV-NewsBot/1.0 (+https://tv.catcpn.cc.cd/editorial)' }, signal: AbortSignal.timeout(10000) });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const xml = await response.text();
      for (const item of parseItems(xml).slice(0, 12)) {
        const existing = await NewsArticle.findOne({ sourceUrl: item.link });
        if (existing) {
          if (!existing.imageUrl && item.imageUrl) await NewsArticle.updateOne({ _id: existing._id }, { $set: { imageUrl: item.imageUrl } });
          skipped++;
          continue;
        }
        const detail = item.description.slice(0, 6500);
        const summary = detail.slice(0, 275);
        const category = ['Entertainment', 'Business', 'Sports', 'Technology'].includes(feed.category) ? feed.category : 'News';
        await NewsArticle.create({
          title: item.title.slice(0, 150),
          category,
          summary: summary || 'New report collected from an external publisher.',
          content: [detail || 'A new report has been published by ' + item.source + '.', '', 'SOURCE-REPORTED UPDATE: This brief is based on the linked publisher feed. CAT CPN TV has not independently verified every claim.'].join('\\n').slice(0, 12000),
          sourceUrl: item.link,
          sourceName: item.source.slice(0, 160),
          imported: true,
          imageUrl: item.imageUrl,
          status: 'published',
          publishedAt: item.date || new Date(),
          createdBy: editor._id
        });
        imported++;
      }
    } catch (error) {
      errors.push(new URL(feed.url).hostname + ': ' + (error instanceof Error ? error.message : 'feed unavailable'));
    }
  }
  return { imported, skipped, errors };
}
