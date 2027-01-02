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


const additionalContent = {
  '/': [
    'Our newsroom covers developments that affect communities in Uganda and follows important regional and international stories. Coverage may include public affairs, education, business, science, technology, sport, arts and culture. Stories are selected for relevance and presented with clear headlines and context. When an item is based on another publisher or news provider, the station should identify that source and avoid implying that it is original reporting.',
    'The live television player displays a broadcast when the station has an active stream. When no stream is active, the page displays an off-air notice rather than suggesting that a broadcast is running. Live schedules and recorded programmes depend on the station publishing current programme information and having a working media source.',
    'Visitors can use the newsroom sections to read story summaries and available full story details, browse programme information, and return to the station homepage for new updates. Some content may be supplied by external video or media services. Playback, availability and data handling for embedded services may be subject to those providers’ own terms.',
    'CAT CPN TV values accuracy, transparency and responsible publishing. Dates, locations, source attribution and corrections should be included when relevant. The station does not claim that every developing report is final; information may change as reliable updates become available. Readers can contact the station to point out factual errors or provide additional information.',
    'For station background, visit About CAT CPN TV. For programme ideas, news tips, corrections or partnership enquiries, use the Contact page. The Editorial Policy explains our approach to verification and fairness, while the Copyright & Media Policy describes permission and attribution expectations.'
  ],
  '/about': [
    'Our programming approach is digital-first. This means viewers can access the station website on a phone, tablet, computer or compatible television browser. The site is intended to bring the live channel, newsroom information, programme schedule and catch-up viewing into one place, while recognising that individual streams and videos can depend on external providers.',
    'Our coverage priorities include stories from Uganda and the wider African region alongside relevant international developments. We aim to provide context rather than simply repeat headlines. Where an item is supplied by a news source, the source should be identified; where the station has independently gathered information, it should be represented accurately.',
    'CAT CPN TV is developing its programme library over time. A programme listing does not mean that an episode is already available to watch. The website should show recorded content only when a valid video has been published and should provide clear information when a programme is scheduled for a future time.',
    'We welcome constructive feedback from viewers, programme contributors and community organisations. Suggestions may be sent through the Contact page. Submissions are reviewed before publication, and sending material does not guarantee that it will be broadcast or published.'
  ],
  '/contact': [
    'The newsroom may need time to review messages, verify information and respond. Please use a descriptive subject line and include only the details needed to understand your enquiry. If you are reporting a developing event, explain what you personally know and separate first-hand information from details heard elsewhere.',
    'For media proposals, state whether you are offering an interview, a programme, a production service, an event partnership or an advertising opportunity. Include public links to relevant work where appropriate, but do not attach files that you do not have permission to share.',
    'CAT CPN TV cannot promise publication, a particular response time or acceptance of every submission. Editorial decisions are made with consideration for relevance, accuracy, safety, privacy and available resources. Never send passwords, verification codes, private stream keys or payment credentials in a contact message.'
  ],
  '/privacy': [
    'Cookies, local browser storage or similar technologies may be used by the website or its service providers for essential functionality, preferences, security or service measurement. The exact technologies can change as the website develops. Visitors can review their browser settings to manage cookies, although disabling some technologies may affect site features.',
    'When visitors follow an external link or use an embedded player, the external provider may receive technical information such as an IP address, browser details or information associated with the requested content. CAT CPN TV does not control the privacy practices of those independent providers. Please review the relevant provider policy when using an external service.',
    'The station aims to limit access to administrative information to authorised staff and to use reasonable technical and organisational safeguards. No internet transmission or storage system can be guaranteed completely secure. If you believe information has been sent to the station in error, contact the station and explain the issue without including further sensitive information.',
    'This policy may be updated when the website adds features or changes its service providers. The date shown on the policy page indicates the latest editorial update. Questions about privacy, access or a request concerning information you supplied can be sent to the station contact email.'
  ],
  '/terms': [
    'Visitors are responsible for ensuring that their use of the website complies with the laws that apply to them. Content may be updated, corrected, removed or temporarily unavailable. The station may suspend access to features when needed for maintenance, security, legal compliance or operational reasons.',
    'You may share links to public CAT CPN TV pages for personal and informational purposes, provided that you do not misrepresent the station or alter content in a misleading way. Reproduction, commercial reuse or redistribution of protected media may require permission from the relevant rights holder.',
    'Comments, tips, programme proposals and other submissions must be lawful and must not violate another person’s privacy, safety or intellectual property rights. The station may decline to publish submissions and may remove material where there is a reasonable concern about accuracy, rights, safety or compliance.',
    'The website may contain links to third-party websites and embedded services. Those providers operate independently and may change or discontinue their services. CAT CPN TV is not responsible for the content or availability of independent websites. These terms may be revised as the station and its services develop.'
  ],
  '/copyright': [
    'Rights clearance should be considered before material is uploaded, edited, broadcast or placed on a public page. Contributors should be able to explain where a photograph, video, sound recording, music track, graphic or written work came from and what permission allows the station to use it. Where a licence has limits on territory, duration, platform or editing, those limits should be respected.',
    'If material is supplied by a guest, contributor or partner, the station should obtain a clear statement of the permissions granted and any required credit. Do not assume that content found on social media or another website is free to reuse. Public availability does not automatically mean that the copyright owner has authorised republication.',
    'A copyright report should identify the work claimed to be protected, the CAT CPN TV page or programme in question, the rights holder or authorised representative, and a way to request follow-up. The station may ask for further information before deciding what action is appropriate. Knowingly false or incomplete claims may delay review.',
    'The station also respects the rights of people appearing in submitted material. Contributors should consider consent, privacy and safety, especially when images or recordings involve children or people in vulnerable situations. Copyright permission does not automatically resolve privacy or consent concerns.'
  ],
  '/editorial': [
    'Verification should be proportionate to the importance and potential impact of a claim. Editors should check names, dates, locations, quotations, figures and supporting documents where available. A single unverified social post should not be treated as confirmation of a major event. If information cannot be independently confirmed, that limitation should be made clear.',
    'Headlines should accurately reflect the story and should not exaggerate what the evidence establishes. Reports should distinguish fact, analysis, allegation and opinion. When a story changes materially, the update should be explained where practical so readers can understand what has been corrected or newly confirmed.',
    'Respect for privacy and safety is part of responsible reporting. Personal details should not be published without a clear editorial reason. Images and video should be checked for context, date and origin, and altered or illustrative material should be labelled honestly. Graphic or distressing imagery should not be used merely to attract attention.',
    'Corrections should be handled transparently. A correction request should include the relevant link, the specific statement in question and reliable supporting information. The station will review the material and, where an error is established, correct or clarify it as appropriate. Sponsored or paid content should be clearly distinguished from independent editorial material.'
  ]
};
for (const [route, paragraphs] of Object.entries(additionalContent)) {
  sections[route].paragraphs.push(...paragraphs);
}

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
