import { useEffect, useMemo, useState } from 'react';
import { Film, Image as ImageIcon, Search, ExternalLink, Upload, Copy, RefreshCw } from 'lucide-react';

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

type StoredAsset = { _id: string; publicId: string; secureUrl: string; resourceType: 'image' | 'video'; format: string; bytes: number; originalFilename: string; createdAt: string };
const API = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || '';
async function api(path: string, options: RequestInit = {}) {
  const response = await fetch(API + path, { ...options, credentials: 'include', headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Media request failed.');
  return data;
}
function readableSize(bytes: number) {
  return bytes >= 1024 * 1024 ? (bytes / (1024 * 1024)).toFixed(1) + ' MB' : Math.ceil(bytes / 1024) + ' KB';
}
export default function MediaLibrary({ programmes, staffRole }: { programmes: MediaProgramme[]; staffRole: 'admin' | 'editor' | 'producer' | 'presenter' }) {
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<'all' | 'video' | 'image' | 'missing'>('all');
  const [assets, setAssets] = useState<StoredAsset[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [assetKind, setAssetKind] = useState<'image' | 'video'>('image');
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');
  const [uploadError, setUploadError] = useState('');
  const canUpload = ['admin', 'editor', 'producer'].includes(staffRole);
  async function loadAssets() {
    const data = await api('/api/admin/media');
    setAssets(data.items || []);
  }
  useEffect(() => { loadAssets().catch(error => setUploadError(error.message)); }, []);
  async function uploadFile() {
    if (!file) return;
    setUploading(true); setUploadError(''); setUploadMessage('');
    try {
      const signed = await api('/api/admin/media/sign', {
        method: 'POST',
        body: JSON.stringify({ resourceType: assetKind, fileName: file.name, mimeType: file.type, bytes: file.size })
      });
      const form = new FormData();
      form.append('file', file);
      form.append('api_key', signed.apiKey);
      form.append('timestamp', String(signed.timestamp));
      form.append('signature', signed.signature);
      form.append('folder', signed.folder);
      form.append('public_id', signed.publicId.split('/').pop());
      form.append('overwrite', 'false');
      form.append('allowed_formats', signed.allowedFormats);
      const response = await fetch('https://api.cloudinary.com/v1_1/' + encodeURIComponent(signed.cloudName) + '/' + signed.resourceType + '/upload', { method: 'POST', body: form });
      const uploaded = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(uploaded.error?.message || 'The storage provider rejected the upload.');
      await api('/api/admin/media/complete', {
        method: 'POST',
        body: JSON.stringify({ publicId: uploaded.public_id, resourceType: signed.resourceType, originalFilename: file.name })
      });
      setFile(null);
      const picker = document.getElementById('media-file-picker') as HTMLInputElement | null;
      if (picker) picker.value = '';
      await loadAssets();
      setUploadMessage('Upload verified and saved to the shared media library.');
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Upload failed.');
    } finally { setUploading(false); }
  }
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
    {canUpload && <div className="media-upload-panel">
      <div><h3><Upload size={17}/> Upload media</h3><p>Images up to 15 MB; videos up to 100 MB. Accepted: JPG, PNG, WEBP, GIF, MP4, MOV and WEBM.</p></div>
      <div className="media-upload-controls">
        <select aria-label="Media type" value={assetKind} onChange={event => { setAssetKind(event.target.value as 'image' | 'video'); setFile(null); }}>
          <option value="image">Image / artwork</option><option value="video">Recorded video</option>
        </select>
        <input id="media-file-picker" type="file" accept={assetKind === 'image' ? 'image/jpeg,image/png,image/webp,image/gif' : 'video/mp4,video/quicktime,video/webm,video/x-m4v'} onChange={event => setFile(event.target.files?.[0] || null)}/>
        <button type="button" className="admin-add-button" disabled={!file || uploading} onClick={uploadFile}>{uploading ? 'Uploading…' : 'Upload file'}</button>
      </div>
      {file && <p className="media-upload-selected">{file.name} · {readableSize(file.size)}</p>}
      {uploadMessage && <p className="media-upload-success">{uploadMessage}</p>}
      {uploadError && <p className="media-upload-error">{uploadError}</p>}
    </div>}
    <div className="media-library-metrics"><div><span>PROGRAMMES</span><b>{programmes.length}</b></div><div><span>VIDEO LINKS</span><b>{videoCount}</b></div><div><span>IMAGE LINKS</span><b>{imageCount}</b></div></div>
    <div className="media-library-toolbar"><label><Search size={16}/><input aria-label="Search media library" placeholder="Search title, category or description" value={query} onChange={event => setQuery(event.target.value)}/></label><select aria-label="Filter media assets" value={kind} onChange={event => setKind(event.target.value as typeof kind)}><option value="all">All assets</option><option value="video">Has video</option><option value="image">Has thumbnail</option><option value="missing">Missing media</option></select></div>
    {media.length === 0 ? <p className="admin-empty">No matching media records. Add a programme and attach public HTTPS video or thumbnail links.</p> : <div className="media-library-grid">{media.map(item => <article className="media-library-card" key={item._id}>
      <div className="media-library-thumb">{item.image ? <img src={item.image} alt="" loading="lazy"/> : <div className="media-library-placeholder"><ImageIcon size={25}/><span>No thumbnail</span></div>}<span className={item.status === 'published' ? 'admin-status published' : 'admin-status draft'}>{item.status}</span></div>
      <div className="media-library-card-body"><span className="muted-label">{item.category}</span><h3>{item.title}</h3><div className="media-library-links">{item.video ? <a href={item.video} target="_blank" rel="noreferrer"><Film size={14}/> Open video <ExternalLink size={12}/></a> : <span className="media-missing">No video link</span>}{item.image ? <a href={item.image} target="_blank" rel="noreferrer"><ImageIcon size={14}/> Open artwork <ExternalLink size={12}/></a> : <span className="media-missing">No artwork link</span>}</div></div>
    </article>)}</div>}
    <div className="media-stored-assets">
      <div className="media-assets-heading"><h3>Uploaded station assets</h3><button type="button" className="admin-outline-button" onClick={() => loadAssets().catch(error => setUploadError(error.message))}><RefreshCw size={13}/> Refresh</button></div>
      {assets.length === 0 ? <p className="admin-empty">No uploaded assets yet. Uploads will appear here after storage is configured.</p> :
        <div className="media-assets-list">{assets.map(asset => <article key={asset._id}>
          <div><b>{asset.originalFilename}</b><span>{asset.resourceType.toUpperCase()} · {asset.format.toUpperCase()} · {readableSize(asset.bytes)}</span></div>
          <a href={asset.secureUrl} target="_blank" rel="noreferrer">Open file <ExternalLink size={12}/></a>
          <button type="button" onClick={() => navigator.clipboard.writeText(asset.secureUrl).then(() => setUploadMessage('Asset URL copied.')).catch(() => setUploadError('Could not copy the URL.'))}><Copy size={13}/> Copy URL</button>
        </article>)}</div>}
    </div>
    <p className="media-library-note">Uploads use signed Cloudinary requests. API secrets stay on the backend; the server verifies each uploaded asset before adding it to this shared catalogue. Copy an asset URL into a programme video/thumbnail field or a news image field. Storage must be configured on the backend before upload is available.</p>
  </section>;
}
