import { useEffect } from 'react';

const SITE = 'https://tv.catcpn.cc.cd';

const pages: Record<string, { title: string; description: string }> = {
  '/': { title: 'CAT CPN TV | Live TV, News, Sport & Entertainment', description: 'Watch CAT CPN TV for Ugandan and global news, sport, culture and entertainment, plus live broadcasts and programmes.' },
  '/about': { title: 'About CAT CPN TV | Our Station & Mission', description: 'Learn about CAT CPN TV, our Ugandan roots, our television programmes and our mission to serve viewers worldwide.' },
  '/contact': { title: 'Contact CAT CPN TV | Get in Touch', description: 'Contact CAT CPN TV about programmes, news tips, partnerships, advertising, corrections and general enquiries.' },
  '/privacy': { title: 'Privacy Policy | CAT CPN TV', description: 'Read how CAT CPN TV handles visitor information, staff administration sessions, media services and privacy enquiries.' },
  '/terms': { title: 'Terms of Use | CAT CPN TV', description: 'Read the terms for using CAT CPN TV news, programmes, schedules, media and online services.' },
  '/copyright': { title: 'Copyright & Media Policy | CAT CPN TV', description: 'Learn about CAT CPN TV copyright permissions, creator attribution, viewer submissions and media complaints.' },
  '/editorial': { title: 'Editorial Policy | CAT CPN TV', description: 'Read CAT CPN TV standards for accuracy, verification, fairness, sourcing, imagery and corrections.' }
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
