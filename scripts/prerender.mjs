import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const dist = new URL('../dist/', import.meta.url);
const template = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
const site = 'https://tv.catcpn.cc.cd';

const pages = {
  '/': ['CAT CPN TV | Live TV, News, Sport & Entertainment', 'Watch CAT CPN TV for news, sport, culture, education and entertainment from Uganda for a worldwide audience. Explore live broadcasts, programmes and on-demand videos.'],
  '/movies': ['Movies & Documentaries | CAT CPN TV', 'Explore the CAT CPN TV collection of selected movies and documentaries, with titles available to watch online.'],
  '/sports': ['Sports News & Programmes | CAT CPN TV', 'Follow sports reporting, headlines, programme highlights and stories from Uganda and across the sporting world on CAT CPN TV.'],
  '/football-live': ['Football Fixtures, Live Updates & Highlights | CAT CPN TV', 'Follow football fixtures, match updates and authorised highlights from African and international competitions with CAT CPN TV.'],
  '/education': ['Education News & Programmes | CAT CPN TV', 'Discover education stories, learning features and educational programmes from CAT CPN TV.'],
  '/business-tech': ['Business & Technology | CAT CPN TV', 'Explore business, innovation and technology reporting from Uganda and around the world on CAT CPN TV.'],
  '/world-news': ['World News | CAT CPN TV', 'Read international news and global stories covered by the CAT CPN TV newsroom.'],
  '/community': ['Community Stories | CAT CPN TV', 'Discover community news, local voices and stories that matter to people and neighbourhoods.'],
  '/weather-travel': ['Weather & Travel | CAT CPN TV', 'Explore weather, travel ideas and destination stories from CAT CPN TV.'],
  '/kids-family': ['Kids & Family Programmes | CAT CPN TV', 'Explore family-friendly programmes and stories selected by CAT CPN TV.'],
  '/entertainment': ['Entertainment News & Programmes | CAT CPN TV', 'Discover entertainment news, music, culture and programme highlights from CAT CPN TV.'],
  '/vod': ['Watch On Demand | CAT CPN TV', 'Browse recorded programmes and catch-up videos from CAT CPN TV and watch when it suits you.'],
  '/guide': ['TV Schedule & Programme Guide | CAT CPN TV', 'Check the CAT CPN TV programme guide and find upcoming broadcasts and scheduled shows.'],
  '/privacy': ['Privacy Policy | CAT CPN TV', 'Read how CAT CPN TV handles information when visitors use its website and services.'],
  '/terms': ['Terms of Use | CAT CPN TV', 'Read the terms that apply when using the CAT CPN TV website, programmes and services.'],
  '/copyright': ['Copyright & Media Policy | CAT CPN TV', 'Learn about CAT CPN TV copyright, media permissions, attribution and content submission policies.'],
  '/editorial': ['Editorial Policy | CAT CPN TV', 'Read the CAT CPN TV editorial standards for accuracy, fairness, sourcing and corrections.'],
  '/contact-policy': ['Contact Policy | CAT CPN TV', 'Find information about contacting CAT CPN TV and sending appropriate enquiries.']
};

const privateRoutes = ['/admin', '/reporter', '/newsroom', '/graphics', '/control-room', '/collaboration', '/editorial-desk', '/embed'];
const escapeHtml = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

async function writeRoute(route, title, description, noindex = false) {
  const canonical = site + (route === '/' ? '/' : route);
  let html = template;
  html = html.replace(/<title>[^<]*<\\/title>/, '<title>' + escapeHtml(title) + '</title>');
  html = html.replace(/<meta name="description" content="[^"]*" \/>/, '<meta name="description" content="' + escapeHtml(description) + '" />');
  html = html.replace(/<meta name="robots" content="[^"]*" \/>/, '<meta name="robots" content="' + (noindex ? 'noindex,nofollow' : 'index,follow,max-image-preview:large') + '" />');
  html = html.replace(/<link rel="canonical" href="[^"]*" \/>/, '<link rel="canonical" href="' + canonical + '" />');
  html = html.replace(/<meta property="og:title" content="[^"]*" \/>/, '<meta property="og:title" content="' + escapeHtml(title) + '" />');
  html = html.replace(/<meta property="og:description" content="[^"]*" \/>/, '<meta property="og:description" content="' + escapeHtml(description) + '" />');
  html = html.replace(/<meta property="og:url" content="[^"]*" \/>/, '<meta property="og:url" content="' + canonical + '" />');
  html = html.replace(/<meta name="twitter:card" content="[^"]*" \/>/, '<meta name="twitter:card" content="summary_large_image" />\n    <meta name="twitter:title" content="' + escapeHtml(title) + '" />\n    <meta name="twitter:description" content="' + escapeHtml(description) + '" />');
  const output = route === '/' ? new URL('../dist/index.html', import.meta.url) : new URL('../dist' + route + '/index.html', import.meta.url);
  await mkdir(dirname(output.pathname), { recursive: true });
  await writeFile(output, html, 'utf8');
}

for (const [route, [title, description]] of Object.entries(pages)) {
  await writeRoute(route, title, description);
}
for (const route of privateRoutes) {
  await writeRoute(route, 'Staff Portal | CAT CPN TV', 'Restricted staff area for CAT CPN TV.', true);
}
console.log('Prerendered ' + (Object.keys(pages).length + privateRoutes.length) + ' CAT CPN TV routes with route-specific metadata.');
