import { useMemo, useState } from 'react';
import { Film, Image as ImageIcon, Search, ExternalLink } from 'lucide-react';

type MediaProgramme = {
  _id: string;
  title: string;
  category: string;
  status: 'published' | 'draft';
  videoUrl?: string;
  thumbnailUrl?: string;
  description?: string;
};

function safeHttps(value?: string) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.toString() : undefined;
  } catch { return undefined; }
}

export default function MediaLibrary({ programmes }: { programmes: MediaProgramme[] }) {
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<'all' | 'video' | 'image' | 'missing'>('all');
  const media = useMemo(() => programmes.map(item => ({
    ...item,
    video: safeHttps(item.videoUrl),
    image: safeHttps(item.thumbnailUrl),
  })).filter(item => {
    const text = (item.title + ' ' + item.category + ' ' + (item.description || '')).toLowerCase();
    const matchesQuery = text.includes(query.trim().toLowerCase());
    const matchesKind = kind === 'all' || (kind === 'video' && !!item.video) || (kind === 'image' && !!item.image) || (kind === 'missing' && !item.video && !item.image);
    return matchesQuery && matchesKind;
  }), [programmes, query, kind]);
  const videoCount = programmes.filter(item => safeHttps(item.videoUrl)).length;
  const imageCount = programmes.filter(item => safeHttps(item.thumbnailUrl)).length;

  return <section className="admin-panel media-library" id="media-library">
    <div className="admin-panel-heading"><div><span className="muted-label">CONTENT ASSETS</span><h2><Film size={21}/> Media library</h2><p className="media-library-intro">Find the video and thumbnail links already attached to station programmes.</p></div><span className="admin-status draft">LINK CATALOGUE</span></div>
    <div className="media-library-metrics"><div><span>PROGRAMMES</span><b>{programmes.length}</b></div><div><span>VIDEO LINKS</span><b>{videoCount}</b></div><div><span>IMAGE LINKS</span><b>{imageCount}</b></div></div>
    <div className="media-library-toolbar"><label><Search size={16}/><input aria-label="Search media library" placeholder="Search title, category or description" value={query} onChange={event => setQuery(event.target.value)}/></label><select aria-label="Filter media assets" value={kind} onChange={event => setKind(event.target.value as typeof kind)}><option value="all">All assets</option><option value="video">Has video</option><option value="image">Has thumbnail</option><option value="missing">Missing media</option></select></div>
    {media.length === 0 ? <p className="admin-empty">No matching media records. Add a programme and attach public HTTPS video or thumbnail links.</p> : <div className="media-library-grid">{media.map(item => <article className="media-library-card" key={item._id}>
      <div className="media-library-thumb">{item.image ? <img src={item.image} alt="" loading="lazy"/> : <div className="media-library-placeholder"><ImageIcon size={25}/><span>No thumbnail</span></div>}<span className={item.status === 'published' ? 'admin-status published' : 'admin-status draft'}>{item.status}</span></div>
      <div className="media-library-card-body"><span className="muted-label">{item.category}</span><h3>{item.title}</h3><div className="media-library-links">{item.video ? <a href={item.video} target="_blank" rel="noreferrer"><Film size={14}/> Open video <ExternalLink size={12}/></a> : <span className="media-missing">No video link</span>}{item.image ? <a href={item.image} target="_blank" rel="noreferrer"><ImageIcon size={14}/> Open artwork <ExternalLink size={12}/></a> : <span className="media-missing">No artwork link</span>}</div></div>
    </article>)}</div>}
    <p className="media-library-note">This catalogue reads existing programme records. It does not upload files or store media binaries. Use public HTTPS links from a storage or video provider; never enter private stream keys or credentials. Actual file uploads and shared asset storage require a configured storage service and backend integration.</p>
  </section>;
}
