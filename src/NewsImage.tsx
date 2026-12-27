import { useState } from 'react';

type Props = { imageUrl?: string; title: string; category?: string; className?: string };

const palettes: Record<string, [string, string, string]> = {
  sports: ['#123b2a', '#4eaa72', '#e9f4dc'],
  business: ['#142c43', '#5b91bd', '#f4d38a'],
  technology: ['#171f46', '#6574d9', '#a8e9e1'],
  entertainment: ['#45204d', '#b65c87', '#ffd58a'],
  culture: ['#51331f', '#c17b43', '#f4d8a6'],
  community: ['#17434a', '#52a4a0', '#e7e9bd'],
  news: ['#183c38', '#65a99a', '#f2d49a'],
  world: ['#183c38', '#65a99a', '#f2d49a']
};

function escapeXml(value: string) {
  return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[char] || char));
}

function artwork(title: string, category: string) {
  const key = category.toLowerCase();
  const palette = palettes[key] || palettes.news;
  const [dark, accent, light] = palette;
  const label = escapeXml(category.toUpperCase() || 'CAT CPN TV NEWS');
  const headline = escapeXml(title.length > 46 ? title.slice(0, 43) + '…' : title);
  let scene = '';
  if (key === 'sports') {
    scene = '<path d="M0 220 L600 145 L1200 220 L1200 675 L0 675Z" fill="#246b4b"/><path d="M0 300H1200M0 570H1200M180 220V675M1020 220V675" stroke="#d6f0d8" stroke-opacity=".55" stroke-width="5" fill="none"/><circle cx="850" cy="390" r="112" fill="#f8f4e8"/><path d="M850 300l55 40-20 65h-70l-20-65zM850 300l-20-80m75 120 80-20m-100 85 20 80m-90-80-75 25m90-105-65-55" fill="#173d31" stroke="#173d31" stroke-width="18" stroke-linejoin="round"/>';
  } else if (key === 'business') {
    scene = '<path d="M0 560L230 410l170 90 220-210 190 115 210-190 180 85v375H0Z" fill="#315b79"/><path d="M160 570V390h125v180m70 0V300h125v270m70 0V220h125v350m70 0V350h125v220" fill="#e8c77e" opacity=".9"/><path d="M125 600L340 480l180-115 170 40 190-150" fill="none" stroke="#fff1c9" stroke-width="12" stroke-linecap="round"/>';
  } else if (key === 'technology') {
    scene = '<rect x="410" y="170" width="380" height="360" rx="48" fill="#202c69" stroke="#a9e9e1" stroke-width="10"/><rect x="470" y="230" width="260" height="230" rx="18" fill="#91e0d4"/><path d="M510 345h65l35-60 45 120 40-60h20" stroke="#202c69" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g stroke="#a9e9e1" stroke-width="10"><path d="M600 70v100M600 530v100M340 350h70M790 350h70M420 180l-75-75m435 75 75-75m-435 450-75 75m435-75 75 75"/></g>';
  } else if (key === 'entertainment') {
    scene = '<path d="M600 140L360 610h480Z" fill="#f6cf87" opacity=".22"/><path d="M600 160L460 600h280Z" fill="#ffd58a" opacity=".42"/><circle cx="600" cy="325" r="105" fill="#f7d38b"/><path d="M510 430q90 90 180 0v150H510Z" fill="#241d45"/><path d="M280 590h640" stroke="#ffd58a" stroke-width="18" stroke-linecap="round"/>';
  } else if (key === 'culture' || key === 'community') {
    scene = '<path d="M0 550q180-170 360 0t360 0 360 0 360 0v180H0Z" fill="#8d5934"/><path d="M260 500V300l160-95 160 95v200m100 0V340l130-80 130 80v160" fill="#f0d6a8"/><path d="M320 500V360h80v140m340 0V370h80v130" fill="#51331f"/><circle cx="890" cy="190" r="75" fill="#f1c77c"/>';
  } else {
    scene = '<circle cx="820" cy="365" r="210" fill="#4d9b8e" opacity=".35"/><circle cx="820" cy="365" r="155" fill="none" stroke="#e2eee0" stroke-width="12"/><ellipse cx="820" cy="365" rx="72" ry="155" fill="none" stroke="#e2eee0" stroke-width="10"/><path d="M665 365h310M700 275q120 70 240 0M700 455q120-70 240 0" stroke="#e2eee0" stroke-width="9" fill="none"/><path d="M0 550l220-120 170 80 150-130 180 170" fill="none" stroke="#f2d49a" stroke-width="18" opacity=".6"/>';
  }
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="' + dark + '"/><stop offset="1" stop-color="' + accent + '"/></linearGradient><linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#071511" stop-opacity="0"/><stop offset="1" stop-color="#071511" stop-opacity=".9"/></linearGradient></defs><rect width="1200" height="675" fill="url(#bg)"/>' + scene + '<rect y="455" width="1200" height="220" fill="url(#shade)"/><text x="68" y="90" fill="' + light + '" font-family="Arial,sans-serif" font-size="30" font-weight="700" letter-spacing="5">' + label + '</text><text x="68" y="570" fill="#fff" font-family="Arial,sans-serif" font-size="42" font-weight="700">' + headline + '</text><text x="70" y="625" fill="#e5eee9" font-family="Arial,sans-serif" font-size="20" letter-spacing="4">CAT CPN TV  •  ILLUSTRATIVE IMAGE</text></svg>';
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

export default function NewsImage({ imageUrl, title, category = 'News', className }: Props) {
  const [failed, setFailed] = useState(false);
  const fallback = artwork(title, category);
  const src = imageUrl && !failed ? imageUrl : fallback;
  return <img className={className || 'news-image-artwork'} src={src} alt={imageUrl && !failed ? title : 'Illustrative ' + category + ' image for ' + title} loading="lazy" decoding="async" onError={() => setFailed(true)} />;
}
