import { useEffect } from 'react';

const SITE = 'https://tv.catcpn.cc.cd';

const pages: Record<string, { title: string; description: string }> = {
  '/': { title: 'CAT CPN TV | Live TV, News, Sport & Entertainment', description: 'Watch CAT CPN TV for news, sport, culture, education and entertainment from Uganda for a worldwide audience. Explore live broadcasts, programmes and on-demand videos.' },
  '/education': { title: 'Education News, Learning & Programmes in Uganda | CAT CPN TV', description: 'Read education news and learning features from Uganda and beyond. Explore school and university developments, skills, science, technology and educational programmes from CAT CPN TV.' },
  '/world-news': { title: 'World News & International Updates | CAT CPN TV', description: 'Follow news and current affairs from Uganda, Africa and around the world. Explore regional developments, international reports and global stories selected by the CAT CPN TV newsroom.' },
  '/entertainment': { title: 'Entertainment News, Music & Culture | CAT CPN TV', description: 'Explore entertainment news, music, film, television, arts, culture and creator stories, plus available CAT CPN TV programmes.' },
  '/vod': { title: 'Watch TV Programmes On Demand | CAT CPN TV', description: 'Browse CAT CPN TV recorded programmes and available catch-up episodes. Search the video library by programme title or category and watch on demand.' },
  '/privacy': { title: 'Privacy Policy | CAT CPN TV', description: 'Read how CAT CPN TV handles information when visitors use its website and services.' },
  '/terms': { title: 'Terms of Use | CAT CPN TV', description: 'Read the terms that apply when using the CAT CPN TV website, programmes and services.' },
  '/copyright': { title: 'Copyright & Media Policy | CAT CPN TV', description: 'Learn about CAT CPN TV copyright, media permissions, attribution and content submission policies.' },
  '/editorial': { title: 'Editorial Policy | CAT CPN TV', description: 'Read the CAT CPN TV editorial standards for accuracy, fairness, sourcing and corrections.' },
  '/contact-policy': { title: 'Contact Policy | CAT CPN TV', description: 'Find information about contacting CAT CPN TV and sending appropriate enquiries.' }
};

const privatePaths = ['/admin', '/reporter', '/newsroom', '/graphics', '/control-room', '/collaboration', '/editorial-desk', '/embed'];

function setMeta(name: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.name = name;
    document.head.appendChild(element);
  }
  element.content = content;
}

function setProperty(property: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute('property', property);
    document.head.appendChild(element);
  }
  element.content = content;
}

export default function RouteSeo({ path }: { path: string }) {
  useEffect(() => {
    const normalizedPath = path === '/' ? '/' : (path.endsWith('/') ? path.slice(0, -1) : path);
    const isPrivate = privatePaths.some(route => normalizedPath === route || normalizedPath.startsWith(route + '/'));
    const page = pages[normalizedPath];
    const title = isPrivate ? 'Staff Portal | CAT CPN TV' : page?.title || 'CAT CPN TV | Your World. Your Stories. Your TV.';
    const description = isPrivate ? 'Restricted staff area for CAT CPN TV.' : page?.description || pages['/'].description;
    const canonical = SITE + (normalizedPath === '/' ? '/' : normalizedPath);

    document.title = title;
    setMeta('description', description);
    setMeta('robots', isPrivate ? 'noindex,nofollow' : 'index,follow,max-image-preview:large');
    setProperty('og:type', 'website');
    setProperty('og:site_name', 'CAT CPN TV');
    setProperty('og:title', title);
    setProperty('og:description', description);
    setProperty('og:url', canonical);

    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = canonical;
  }, [path]);

  return null;
}
