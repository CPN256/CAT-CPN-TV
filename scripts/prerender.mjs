import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

const template = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
const site = 'https://tv.catcpn.cc.cd';

const pages = {
  '/': ['CAT CPN TV | Live TV, News, Sport & Entertainment', 'Watch CAT CPN TV for Ugandan and global news, sport, culture and entertainment, plus live broadcasts and programmes.'],
  '/about': ['About CAT CPN TV | Our Station & Mission', 'Learn about CAT CPN TV, our Ugandan roots, our television programmes and our mission to serve viewers worldwide.'],
  '/contact': ['Contact CAT CPN TV | Get in Touch', 'Contact CAT CPN TV about programmes, news tips, partnerships, advertising, corrections and general enquiries.'],
  '/privacy': ['Privacy Policy | CAT CPN TV', 'Read how CAT CPN TV handles visitor information, staff administration sessions, media services and privacy enquiries.'],
  '/terms': ['Terms of Use | CAT CPN TV', 'Read the terms for using CAT CPN TV news, programmes, schedules, media and online services.'],
  '/copyright': ['Copyright & Media Policy | CAT CPN TV', 'Learn about CAT CPN TV copyright permissions, creator attribution, viewer submissions and media complaints.'],
  '/editorial': ['Editorial Policy | CAT CPN TV', 'Read CAT CPN TV standards for accuracy, verification, fairness, sourcing, imagery and corrections.']
};

const sections = {
  '/': {
    heading: 'CAT CPN TV — television, news and programmes from Uganda',
    paragraphs: [
      'CAT CPN TV is an online television station based in Uganda, bringing together live broadcasts, newsroom coverage, sport, culture and recorded programmes for viewers in Uganda and around the world.',
      'Watch the live channel when a broadcast is on air, explore the latest newsroom stories, check upcoming programme times in East Africa Time, and browse recorded videos when they are available.',
      'CAT CPN TV aims to present useful, clearly attributed reporting. Source-reported stories should be distinguished from original station reporting, and illustrative artwork should not be mistaken for documentary photographs.'
    ],
    links: [['About CAT CPN TV', '/about'], ['Contact the station', '/contact'], ['Editorial Policy', '/editorial']]
  },
  '/about': {
    heading: 'About CAT CPN TV',
    paragraphs: [
      'CAT CPN TV is an online television station based in Uganda, bringing programmes and stories to viewers in Uganda, across Africa and around the world. The station is built around digital broadcasting and a website that brings live television, recorded programmes and newsroom updates together.',
      'Our mission is to make television and useful information easier to access across devices and locations. We aim to provide a welcoming platform for programmes, community voices, creative work and stories that matter to viewers.',
      'The website brings together a live player when a broadcast is on air, published newsroom stories, scheduled programmes and recorded videos when available. Programme availability depends on what the station has published and the status of its streaming and media providers.',
      'We aim to identify sources, check important claims, correct significant errors and respect privacy and copyright. Source-reported material should be distinguished from original CAT CPN TV reporting. Images and video should be used with appropriate rights and attribution.',
      'CAT CPN TV is based in Uganda and welcomes viewers internationally. Broadcast times shown on the website use East Africa Time unless stated otherwise. For questions, programme suggestions or partnership enquiries, visit the Contact page.'
    ],
    links: [['Contact CAT CPN TV', '/contact'], ['Editorial Policy', '/editorial'], ['Privacy Policy', '/privacy']]
  },
  '/contact': {
    heading: 'Contact CAT CPN TV',
    paragraphs: [
      'Reach the CAT CPN TV team about programmes, news tips, partnerships, advertising, corrections, privacy, copyright or general enquiries. Email: catphoenix6@gmail.com.',
      'For a general enquiry or programme suggestion, write a clear message describing what you need and include a relevant programme or page link when possible.',
      'For a news tip, provide the location, date and reliable information or sources that can help the newsroom verify it. For a correction, identify the page or programme and explain the specific detail that needs review.',
      'For partnership or advertising enquiries, include the organisation name, the type of proposal and a way for the team to reply. Sending a proposal does not guarantee acceptance or publication.',
      'For privacy questions or copyright concerns, identify the relevant page or media item and explain your request. Do not send passwords, private stream keys, payment-card details or other account secrets.',
      'Messages are reviewed according to their subject and the information provided. A response may take time. Urgent public-safety matters should be directed to the appropriate local public authority rather than relying on newsroom email.'
    ],
    links: [['About CAT CPN TV', '/about'], ['Privacy Policy', '/privacy'], ['Copyright & Media Policy', '/copyright']]
  },
  '/privacy': {
    heading: 'Privacy policy',
    paragraphs: [
      'CAT CPN TV aims to handle visitor and staff information responsibly. Public visitors can browse published news, programmes and broadcast information without creating an account.',
      'The website may send content identifiers and titles to the station service to calculate aggregate viewing totals. Authorised staff administration uses account credentials and session controls. Media uploaded by authorised staff may be stored by service providers, while embedded video providers may process information under their own policies.',
      'Information is used to operate the station, publish content, protect staff access and understand overall audience activity. Privacy questions or requests relating to information supplied to the station can be sent to catphoenix6@gmail.com. Do not send passwords or other secret login information by email.'
    ],
    links: [['About CAT CPN TV', '/about'], ['Contact', '/contact'], ['Terms of Use', '/terms']]
  },
  '/terms': {
    heading: 'Terms of use',
    paragraphs: [
      'The CAT CPN TV website provides access to station news, programmes, schedules, videos and broadcast information. Features and availability may change, and streams may be unavailable during maintenance or third-party service interruptions.',
      'Visitors must use the service lawfully and respectfully. Do not attempt to disrupt the website, bypass staff-only access, upload malicious files, impersonate another person or submit material that is unlawful, misleading, abusive or infringing.',
      'Content is provided for general information and entertainment and should not be treated as professional legal, medical or financial advice. Links and embedded media may be governed by the terms of their own providers. Questions can be sent to catphoenix6@gmail.com.'
    ],
    links: [['About CAT CPN TV', '/about'], ['Privacy Policy', '/privacy'], ['Contact', '/contact']]
  },
  '/copyright': {
    heading: 'Copyright and media policy',
    paragraphs: [
      'CAT CPN TV respects creators and expects contributors to respect copyright and other content rights. Only publish photographs, video, music, graphics, articles and other material that the station owns, has permission to use or is otherwise legally entitled to publish.',
      'Where a licence or creator requires attribution, include clear and accurate credit. A credit does not replace permission when permission is required. Viewer submissions should not infringe another person’s rights or disclose private information without appropriate permission.',
      'To report a possible copyright concern, email catphoenix6@gmail.com with the relevant page or programme, a description of the work and an explanation of your rights. Do not include passwords or other account secrets.'
    ],
    links: [['About CAT CPN TV', '/about'], ['Contact', '/contact'], ['Privacy Policy', '/privacy']]
  },
  '/editorial': {
    heading: 'Editorial policy and reporting standards',
    paragraphs: [
      'CAT CPN TV aims to publish useful, fair and responsible reporting for audiences in Uganda and around the world. Editors and contributors should check important claims against reliable sources and distinguish confirmed facts from allegations or opinion.',
      'Coverage should be fair and provide relevant context. Where practical, people or organisations facing significant criticism should have a reasonable opportunity to respond. Sources should be identified clearly where appropriate.',
      'Images must be represented honestly: illustrative, archival or AI-generated artwork must not be presented as documentary evidence of a real event. Sponsored material should be labelled clearly. Corrections and editorial complaints can be sent to catphoenix6@gmail.com.'
    ],
    links: [['About CAT CPN TV', '/about'], ['Contact', '/contact'], ['Copyright & Media Policy', '/copyright']]
  }
};

const privateRoutes = ['/admin', '/reporter', '/newsroom', '/graphics', '/control-room', '/collaboration', '/editorial-desk', '/embed'];
const escapeHtml = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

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

  const section = sections[route];
  const fallbackHtml = section
    ? '<main class="seo-fallback" aria-label="CAT CPN TV page information"><h1>' + escapeHtml(section.heading) + '</h1>' +
      section.paragraphs.map(paragraph => '<p>' + escapeHtml(paragraph) + '</p>').join('') +
      '<nav aria-label="Related CAT CPN TV pages"><ul>' + section.links.map(([label, href]) => '<li><a href="' + href + '">' + escapeHtml(label) + '</a></li>').join('') + '</ul></nav></main>'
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
console.log('Prerendered ' + (Object.keys(pages).length + privateRoutes.length) + ' CAT CPN TV routes.');
