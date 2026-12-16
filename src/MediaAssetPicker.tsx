import { useEffect, useState } from 'react';
import { Image as ImageIcon, Film } from 'lucide-react';

type Asset = { _id: string; secureUrl: string; resourceType: 'image' | 'video'; format: string; originalFilename: string };
const API = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || '';

export default function MediaAssetPicker({ kind, onSelect }: { kind: 'image' | 'video'; onSelect: (url: string) => void }) {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    fetch(API + '/api/admin/media', { credentials: 'include' })
      .then(async response => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || 'Could not load uploaded media.');
        if (active) setAssets((data.items || []).filter((item: Asset) => item.resourceType === kind && /^https:\/\//.test(item.secureUrl)));
      })
      .catch(reason => { if (active) setError(reason instanceof Error ? reason.message : 'Could not load media.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [kind]);
  const Icon = kind === 'image' ? ImageIcon : Film;
  return <div className="media-asset-picker">
    <label><Icon size={14}/> Choose uploaded {kind === 'image' ? 'image' : 'video'}
      <select aria-label={'Choose uploaded ' + kind} defaultValue="" disabled={loading || assets.length === 0} onChange={event => { if (event.target.value) onSelect(event.target.value); }}>
        <option value="">{loading ? 'Loading uploaded assets…' : assets.length ? 'Select from Media Library' : 'No uploaded assets available'}</option>
        {assets.map(asset => <option key={asset._id} value={asset.secureUrl}>{asset.originalFilename} · {asset.format.toUpperCase()}</option>)}
      </select>
    </label>
    {error && <span className="media-asset-picker-error">{error}</span>}
  </div>;
}
