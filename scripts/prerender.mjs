import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

const template = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
const site = 'https://tv.catcpn.cc.cd';

const pages = {
  '/': ['CAT CPN TV | Live TV, News, Sport & Entertainment', 'Watch CAT CPN TV for news, sport, culture, education and entertainment from Uganda for a worldwide audience. Explore live broadcasts, programmes and on-demand videos.'],
  '/education': ['Education News & Programmes | CAT CPN TV', 'Discover education stories, learning features and educational programmes from CAT CPN TV.'],
  '/world-news': ['World News | CAT CPN TV', 'Read international news and global stories covered by the CAT CPN TV newsroom.'],
  '/entertainment': ['Entertainment News & Programmes | CAT CPN TV', 'Discover entertainment news, music, culture and programme highlights from CAT CPN TV.'],
  '/vod': ['Watch On Demand | CAT CPN TV', 'Browse recorded programmes and catch-up videos from CAT CPN TV and watch when it suits you.'],
  '/privacy': ['Privacy Policy | CAT CPN TV', 'Read how CAT CPN TV handles information when visitors use its website and services.'],
  '/terms': ['Terms of Use | CAT CPN TV', 'Read the terms that apply when using the CAT CPN TV website, programmes and services.'],
  '/copyright': ['Copyright & Media Policy | CAT CPN TV', 'Learn about CAT CPN TV copyright, media permissions, attribution and content submission policies.'],
  '/editorial': ['Editorial Policy | CAT CPN TV', 'Read the CAT CPN TV editorial standards for accuracy, fairness, sourcing and corrections.'],
  '/contact-policy': ['Contact Policy | CAT CPN TV', 'Find information about contacting CAT CPN TV and sending appropriate enquiries.']
};

const seoFallbacks = {
  '/': {
    heading: 'CAT CPN TV — Live television, news and programmes',
    text: 'CAT CPN TV is an online television station based in Uganda, bringing together live broadcasts, news, education, culture, sport, entertainment and recorded programmes for viewers in Uganda and around the world.',
    links: [['World News', '/world-news'], ['Education', '/education'], ['Entertainment', '/entertainment'], ['Watch On Demand', '/vod']]
  },
  '/education': {
    heading: 'Education news and programmes',
    text: 'Explore education coverage and learning-related programmes from CAT CPN TV. This section brings together education stories and features for viewers in Uganda and beyond.',
    links: [['CAT CPN TV home', '/'], ['World News', '/world-news'], ['Watch On Demand', '/vod']]
  },
  '/world-news': {
    heading: 'World news and global stories',
    text: 'Follow international developments and global stories covered by the CAT CPN TV newsroom. News coverage is presented with source attribution and updates as newsroom material becomes available.',
    links: [['CAT CPN TV home', '/'], ['Education', '/education'], ['Entertainment', '/entertainment']]
  },
  '/entertainment': {
    heading: 'Entertainment, music and culture',
    text: 'Discover entertainment coverage, music, culture and programme highlights from CAT CPN TV, with a focus on stories and creative work from Uganda and the wider world.',
    links: [['CAT CPN TV home', '/'], ['World News', '/world-news'], ['Watch On Demand', '/vod']]
  },
  '/vod': {
    heading: 'Watch CAT CPN TV on demand',
    text: 'Browse recorded programmes and catch-up videos from CAT CPN TV. On-demand availability depends on the programmes published to the station library.',
    links: [['CAT CPN TV home', '/'], ['Entertainment', '/entertainment'], ['Education', '/education']]
  }
};

const privateRoutes = ['/admin', '/reporter', '/newsroom', '/graphics', '/control-room', '/collaboration', '/editorial-desk', '/embed'];
const escapeHtml = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

async function writeRoute(route, title, description, noindex = false) {
  const canonical = site + (route === '/' ? '/' : route);
  let html = template;
  html = html.replace('<title>CAT CPN TV | Your World. Your Stories. Your TV.</title>', '<title>' + escapeHtml(title) + '</title>');
  html = html.replace(/<meta name="description" content="[^"]*" \/>/, '<meta name="description" content="' + escapeHtml(description) + '" />');
  html = html.replace(/<meta name="robots" content="[^"]*" \/>/, '<meta name="robots" content="' + (noindex ? 'noindex,nofollow' : 'index,follow,max-image-preview:large') + '" />');
  html = html.replace(/<link rel="canonical" href="[^"]*" \/>/, '<link rel="canonical" href="' + canonical + '" />');
  html = html.replace(/<meta property="og:title" content="[^"]*" \/>/, '<meta property="og:title" content="' + escapeHtml(title) + '" />');
  html = html.replace(/<meta property="og:description" content="[^"]*" \/>/, '<meta property="og:description" content="' + escapeHtml(description) + '" />');
  html = html.replace(/<meta property="og:url" content="[^"]*" \/>/, '<meta property="og:url" content="' + canonical + '" />');
  html = html.replace(/<meta name="twitter:card" content="[^"]*" \/>/, '<meta name="twitter:card" content="summary_large_image" />\n    <meta name="twitter:title" content="' + escapeHtml(title) + '" />\n    <meta name="twitter:description" content="' + escapeHtml(description) + '" />');
  const fallback = seoFallbacks[route];
  const fallbackHtml = fallback
    ? '<main class="seo-fallback" aria-label="CAT CPN TV page information"><h1>' + escapeHtml(fallback.heading) + '</h1><p>' + escapeHtml(fallback.text) + '</p><nav aria-label="CAT CPN TV sections"><ul>' + fallback.links.map(([label, href]) => '<li><a href="' + href + '">' + escapeHtml(label) + '</a></li>').join('') + '</ul></nav></main>'
    : '<main class="seo-fallback"><h1>' + escapeHtml(title) + '</h1><p>' + escapeHtml(description) + '</p></main>';
  html = html.replace('<div id="root"></div>', '<div id="root">' + fallbackHtml + '</div>');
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
