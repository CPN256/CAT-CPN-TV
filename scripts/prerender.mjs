import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

const template = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
const site = 'https://tv.catcpn.cc.cd';

const pages = {
  '/': ['CAT CPN TV | Live TV, News, Sport & Entertainment', 'Watch CAT CPN TV for Ugandan and global news, sport, culture and entertainment, plus live broadcasts and on-demand programmes.'],
  '/education': ['Education News, Learning & Programmes in Uganda | CAT CPN TV', 'Education news and learning features from Uganda and beyond, covering schools, skills, science, technology and CAT CPN TV programmes.'],
  '/world-news': ['World News & International Updates | CAT CPN TV', 'Follow verified news from Uganda, Africa and around the world, with regional context and international reports from CAT CPN TV.'],
  '/entertainment': ['Entertainment News, Music & Culture | CAT CPN TV', 'Explore entertainment news, music, film, television, arts, culture and creator stories, plus available CAT CPN TV programmes.'],
  '/vod': ['Watch TV Programmes On Demand | CAT CPN TV', 'Browse CAT CPN TV recorded programmes and available catch-up episodes. Search the video library by programme title or category and watch on demand.'],
  '/privacy': ['Privacy Policy | CAT CPN TV', 'Read how CAT CPN TV handles visitor information, staff administration sessions, media services, analytics and privacy enquiries.'],
  '/terms': ['Terms of Use | CAT CPN TV', 'Read the terms for using CAT CPN TV news, programmes, schedules, media and online services.'],
  '/copyright': ['Copyright & Media Policy | CAT CPN TV', 'Learn how CAT CPN TV handles copyright permissions, creator attribution, viewer submissions and media complaints.'],
  '/editorial': ['Editorial Policy | CAT CPN TV', 'Read CAT CPN TV standards for accuracy, verification, fairness, sourcing, imagery, sponsored material and corrections.'],
  '/contact-policy': ['Contact & Complaints Policy | CAT CPN TV', 'Find how to contact CAT CPN TV about general enquiries, programmes, corrections, privacy, copyright and complaints.']
};

const sections = {
  '/': {
    heading: 'CAT CPN TV — television, news and programmes from Uganda',
    paragraphs: [
      'CAT CPN TV is an online television station based in Uganda, bringing together live broadcasts, newsroom coverage, educational features, entertainment, sport, culture and recorded programmes for viewers in Uganda and around the world.',
      'The station website brings its main services together: watch the live channel when a broadcast is on air, explore the latest newsroom stories, check upcoming programme times in East Africa Time, and browse available on-demand videos. Programme availability and live status are updated as station content is published.',
      'CAT CPN TV aims to present useful, clearly attributed reporting. Imported or source-reported stories should be distinguished from original station reporting, and illustrative artwork should not be mistaken for documentary photographs.'
    ],
    links: [['World News', '/world-news'], ['Education', '/education'], ['Entertainment', '/entertainment'], ['Watch On Demand', '/vod'], ['Editorial Policy', '/editorial']]
  },
  '/education': {
    heading: 'Education news and learning programmes',
    paragraphs: [
      'The CAT CPN TV education desk covers developments that matter to learners, families, teachers and education communities in Uganda, Africa and beyond.',
      'This section is intended for reporting on schools and universities, education policy, learning opportunities, skills development, science, technology and educational programmes. Coverage should identify the location and date of a development and attribute claims to reliable sources.',
      'When new education reports or programmes are published, they are presented through the CAT CPN TV newsroom and video library. Check the programme guide for scheduled broadcasts and the on-demand section for recordings that are available to watch.',
      'Education coverage can help readers understand changes to school calendars, examinations, admissions, scholarships, vocational training and digital learning. Each report should state who is affected, where a change applies and when it takes effect. Readers should confirm application deadlines and eligibility directly with the responsible school, university or public agency before making decisions.',
      'The desk also welcomes thoughtful explainers about classroom practice, teacher development, inclusive education and access to learning resources. CAT CPN TV does not promise admissions, jobs, grants or scholarships; published opportunities should link to or name the organisation responsible so readers can verify the details independently.'
    ],
    links: [['CAT CPN TV Home', '/'], ['World News', '/world-news'], ['Watch On Demand', '/vod'], ['Editorial Policy', '/editorial']]
  },
  '/world-news': {
    heading: 'World news and international coverage',
    paragraphs: [
      'The CAT CPN TV world-news desk follows significant developments in Uganda, across Africa and internationally. Coverage may include public affairs, communities, science, technology, education, business, culture and major global events.',
      'News items should be checked against reliable reporting and official statements where appropriate. Reports should distinguish confirmed information from allegations, explain relevant context and identify the source of material that was not originally produced by CAT CPN TV.',
      'This page is updated as the newsroom publishes new verified coverage. Readers can also explore education and entertainment reporting or return to the station homepage for live television and the latest programme guide.',
      'International stories are grouped by the place and subject that matter most to the report. A regional story may affect neighbouring countries, trade, travel, public services or communities beyond the country where it began. The newsroom should explain that connection rather than assume readers already know the background.',
      'For developing events, the first available information can change. Articles should show their publication or update date, identify what is confirmed, and make clear when an official statement or independent report is still awaited. Readers can use the named sources in each story to compare accounts and follow later corrections.'
    ],
    links: [['CAT CPN TV Home', '/'], ['Education', '/education'], ['Entertainment', '/entertainment'], ['Editorial Policy', '/editorial']]
  },
  '/entertainment': {
    heading: 'Entertainment, music, film and culture',
    paragraphs: [
      'CAT CPN TV entertainment coverage explores music, film, television, arts, culture, creative communities and notable stories about performers and creators in Uganda and around the world.',
      'The section may include interviews, programme highlights, event coverage, reviews and features. Dates, venues, names and other important details should be verified before publication, and images or video should be used with appropriate permission and attribution.',
      'Explore the on-demand library for recorded programmes and catch-up videos that have been published by the station. The programme guide lists upcoming broadcasts when a schedule has been added.',
      'Entertainment reporting can include artist interviews, new releases, film and television projects, cultural events, creative-business developments and profiles of people working behind the scenes. A useful feature gives readers more than a headline: it explains the work, identifies the people involved and provides relevant dates or background.',
      'Reviews and commentary should be recognisable as opinion, while factual claims about performers, productions or events should be checked. The station should not imply that a creator endorses a programme or product without permission. Music, photographs, clips and artwork must be owned, licensed or otherwise cleared for the intended use.'
    ],
    links: [['CAT CPN TV Home', '/'], ['World News', '/world-news'], ['Education', '/education'], ['Watch On Demand', '/vod']]
  },
  '/vod': {
    heading: 'Watch CAT CPN TV programmes on demand',
    paragraphs: [
      'The CAT CPN TV on-demand library brings together recorded programmes, catch-up episodes, interviews, features and other videos published by the station.',
      'Available videos may be organised by programme or category. A programme appears here when station staff have published its video and supporting information. Some scheduled broadcasts may not yet have a recording available.',
      'For live broadcasts, return to the homepage and check the live player. For future broadcasts, consult the channel guide, where published programme times are shown in East Africa Time (Uganda, UTC+3).',
      'The library is designed for programmes that have been published with a playable video and supporting details. Listings may include a title, category, series or episode information, a short description and a thumbnail. Search and category filters help viewers find material without needing to know the exact programme schedule.',
      'A programme may be removed or become temporarily unavailable if its hosting provider changes access or if the station needs to review its rights. Availability on this page does not mean that every live broadcast has a recording. CAT CPN TV aims to publish clear programme descriptions and use only video and promotional images it is authorised to share.'
    ],
    links: [['CAT CPN TV Home', '/'], ['Entertainment', '/entertainment'], ['Education', '/education'], ['World News', '/world-news']]
  },
  '/privacy': {
    heading: 'Privacy policy',
    paragraphs: [
      'CAT CPN TV aims to handle visitor and staff information responsibly. Public visitors can browse published news, programmes and broadcast information without creating an account.',
      'The website may send content identifiers and titles to the station service to calculate aggregate viewing totals. Authorised staff administration uses account credentials and session controls. Media uploaded by authorised staff may be stored by service providers such as Cloudinary, while embedded video providers may process information under their own policies.',
      'Information is used to operate the station, publish content, protect staff access and understand overall audience activity. Privacy questions or requests relating to information supplied to the station can be sent to catphoenix6@gmail.com. Do not send passwords or other secret login information by email.'
    ],
    links: [['CAT CPN TV Home', '/'], ['Terms of Use', '/terms'], ['Copyright & Media Policy', '/copyright'], ['Contact & Complaints', '/contact-policy']]
  },
  '/terms': {
    heading: 'Terms of use',
    paragraphs: [
      'The CAT CPN TV website provides access to station news, programmes, schedules, videos and broadcast information. Features and availability may change, and streams may be unavailable during maintenance or third-party service interruptions.',
      'Visitors must use the service lawfully and respectfully. Do not attempt to disrupt the website, bypass staff-only access, upload malicious files, impersonate another person or submit material that is unlawful, misleading, abusive or infringing.',
      'Content is provided for general information and entertainment and should not be treated as professional legal, medical or financial advice. Links and embedded media may be governed by the terms of their own providers. Questions can be sent to catphoenix6@gmail.com.'
    ],
    links: [['CAT CPN TV Home', '/'], ['Privacy Policy', '/privacy'], ['Copyright & Media Policy', '/copyright'], ['Contact & Complaints', '/contact-policy']]
  },
  '/copyright': {
    heading: 'Copyright and media policy',
    paragraphs: [
      'CAT CPN TV respects creators and expects contributors to respect copyright and other content rights. Only publish photographs, video, music, graphics, articles and other material that the station owns, has permission to use or is otherwise legally entitled to publish.',
      'Where a licence or creator requires attribution, include clear and accurate credit. A credit does not replace permission when permission is required. Viewer submissions should not infringe another person’s rights or disclose private information without appropriate permission.',
      'To report a possible copyright concern, email catphoenix6@gmail.com with the relevant page or programme, a description of the work and an explanation of your rights. Do not include passwords or other account secrets.'
    ],
    links: [['CAT CPN TV Home', '/'], ['Privacy Policy', '/privacy'], ['Terms of Use', '/terms'], ['Contact & Complaints', '/contact-policy']]
  },
  '/editorial': {
    heading: 'Editorial policy and reporting standards',
    paragraphs: [
      'CAT CPN TV aims to publish useful, fair and responsible reporting for audiences in Uganda and around the world. Editors and contributors should check important claims against reliable sources and distinguish confirmed facts from allegations or opinion.',
      'Coverage should be fair and provide relevant context. Where practical, people or organisations facing significant criticism should have a reasonable opportunity to respond. Sources should be identified clearly where appropriate.',
      'Images must be represented honestly: illustrative, archival or AI-generated artwork must not be presented as documentary evidence of a real event. Sponsored material should be labelled clearly. Corrections and editorial complaints can be sent to catphoenix6@gmail.com.'
    ],
    links: [['CAT CPN TV Home', '/'], ['World News', '/world-news'], ['Copyright & Media Policy', '/copyright'], ['Contact & Complaints', '/contact-policy']]
  },
  '/contact-policy': {
    heading: 'Contact CAT CPN TV',
    paragraphs: [
      'Contact CAT CPN TV about general enquiries, programme suggestions, advertising, corrections, privacy, copyright or complaints by emailing catphoenix6@gmail.com.',
      'For a correction request, include the relevant page or programme link, explain which detail you believe is inaccurate and provide a reliable source where possible. For programme suggestions, include the subject and any useful dates or background.',
      'Only share information needed to handle your enquiry. Do not email passwords, payment-card details, private stream keys or other account secrets. The station may need time to review enquiries and verify information before responding.',
      'To help the team route a message, use a clear subject such as Programme Suggestion, News Correction, Copyright Concern or General Enquiry. Include the page or programme title and the relevant date. If you are reporting an error, explain the specific wording that needs review and provide a dependable source or document where possible.',
      'Messages are reviewed according to their subject and the information supplied. Sending an enquiry does not guarantee publication, a particular response time or a change to an editorial decision. Urgent public-safety matters should be directed to the appropriate local emergency or public authority rather than relying on a website contact form or newsroom email.'
    ],
    links: [['CAT CPN TV Home', '/'], ['Privacy Policy', '/privacy'], ['Terms of Use', '/terms'], ['Editorial Policy', '/editorial'], ['Copyright & Media Policy', '/copyright']]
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
console.log('Prerendered ' + (Object.keys(pages).length + privateRoutes.length) + ' CAT CPN TV routes with substantial route-specific text, metadata and crawlable internal links.');
