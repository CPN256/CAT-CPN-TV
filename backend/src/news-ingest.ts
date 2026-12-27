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
    .replace(/https?:\/\/[^\s<>"']+/gi, '').replace(/\s+/g, ' ').trim();
}

function field(block: string, name: string) {
  const match = block.match(new RegExp('<' + name + '(?:\\s[^>]*)?>([\\s\\S]*?)<\\/' + name + '>', 'i'));
  return match ? decode(match[1]) : '';
}

function extractImage(block: string): string {
  const candidates = [
    ...[...block.matchAll(/<(?:media:thumbnail|media:content|enclosure)\b[^>]*url=[\"']([^\"']+)[\"'][^>]*>/gi)].map(match => match[1]),
    ...[...block.matchAll(/<img\b[^>]*src=[\"']([^\"']+)[\"'][^>]*>/gi)].map(match => match[1])
  ];
  for (const candidate of candidates) {
    try {
      const url = new URL(candidate.replace(/&amp;/g, '&'));
      if (url.protocol === 'https:') return url.toString();
    } catch { /* Ignore malformed feed image URLs. */ }
  }
  return '';
}


function readMeta(html: string, names: string[]): string {
  for (const tag of html.matchAll(/<meta\b[^>]*>/gi)) {
    const raw = tag[0];
    const attrs: Record<string, string> = {};
    for (const match of raw.matchAll(/([\w:-]+)\s*=\s*(["'])(.*?)\2/gi)) attrs[match[1].toLowerCase()] = match[3];
    const key = (attrs.property || attrs.name || '').toLowerCase();
    if (names.includes(key) && attrs.content) return decode(attrs.content);
  }
  return '';
}

async function fetchArticlePreview(url: string): Promise<{ imageUrl: string; description: string }> {
  try {
    const response = await fetch(url, {
      headers: { 'User-Agent': 'CAT-CPN-TV-NewsBot/1.0 (+https://tv.catcpn.cc.cd/editorial)', Accept: 'text/html' },
      signal: AbortSignal.timeout(6500),
      redirect: 'follow'
    });
    if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) return { imageUrl: '', description: '' };
    const html = (await response.text()).slice(0, 500000);
    const rawImage = readMeta(html, ['og:image', 'twitter:image']);
    let imageUrl = '';
    try { const parsed = new URL(rawImage, response.url); if (parsed.protocol === 'https:') imageUrl = parsed.toString(); } catch { /* Ignore invalid publisher artwork. */ }
    const description = readMeta(html, ['og:description', 'description', 'twitter:description']).replace(/https?:\/\/[^\s]+/gi, '').slice(0, 900);
    return { imageUrl, description };
  } catch {
    return { imageUrl: '', description: '' };
  }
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
      for (const item of parseItems(xml).slice(0, 8)) {
        const existing = await NewsArticle.findOne({ sourceUrl: item.link });
        if (existing) {
          if (!existing.imageUrl && item.imageUrl) await NewsArticle.updateOne({ _id: existing._id }, { $set: { imageUrl: item.imageUrl } });
          skipped++;
          continue;
        }
        const preview = (!item.imageUrl || item.description.length < 120) ? await fetchArticlePreview(item.link) : { imageUrl: '', description: '' };
        const imageUrl = item.imageUrl || preview.imageUrl;
        const detail = (preview.description.length > item.description.length ? preview.description : item.description).slice(0, 6500);
        const summary = detail.slice(0, 275) || 'CAT CPN TV is following this report from ' + item.source + '.';
        const category = ['Entertainment', 'Business', 'Sports', 'Technology'].includes(feed.category) ? feed.category : 'News';
        await NewsArticle.create({
          title: item.title.slice(0, 150),
          category,
          summary: summary || 'New report collected from an external publisher.',
          content: [detail || 'The publisher feed has announced this story but did not provide a detailed summary in its feed.', '', 'CAT CPN TV SOURCE-REPORTED UPDATE: This report is based on information available in the publisher feed. It may be updated as more verified information becomes available.'].join('\n').slice(0, 12000),
          sourceUrl: item.link,
          sourceName: item.source.slice(0, 160),
          imported: true,
          imageUrl,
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
