import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Megaphone, Plus, Trash2, ClipboardList } from 'lucide-react';

type CampaignStatus = 'lead' | 'proposed' | 'approved' | 'completed';
type Campaign = {
  id: string;
  advertiser: string;
  campaign: string;
  placement: string;
  startDate: string;
  endDate: string;
  status: CampaignStatus;
  notes: string;
  createdAt: string;
};

const STORAGE_KEY = 'catcpntv-advertising-planner-v1';
const statusLabels: Record<CampaignStatus, string> = {
  lead: 'New enquiry',
  proposed: 'Proposal sent',
  approved: 'Approved',
  completed: 'Completed',
};

function readCampaigns(): Campaign[] {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.filter((item): item is Campaign =>
      item && typeof item === 'object' &&
      typeof item.id === 'string' &&
      typeof item.advertiser === 'string' &&
      typeof item.campaign === 'string' &&
      typeof item.placement === 'string' &&
      ['lead', 'proposed', 'approved', 'completed'].includes(item.status)
    ) : [];
  } catch {
    return [];
  }
}

export default function AdvertisingManager() {
  const [campaigns, setCampaigns] = useState<Campaign[]>(readCampaigns);
  const [advertiser, setAdvertiser] = useState('');
  const [campaign, setCampaign] = useState('');
  const [placement, setPlacement] = useState('Programme sponsorship');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [notes, setNotes] = useState('');
  const [filter, setFilter] = useState<'all' | CampaignStatus>('all');

  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(campaigns)); }
    catch { /* The planner remains usable for this session if storage is unavailable. */ }
  }, [campaigns]);

  const counts = useMemo(() => ({
    total: campaigns.length,
    active: campaigns.filter(item => item.status === 'approved').length,
    proposals: campaigns.filter(item => item.status === 'proposed').length,
  }), [campaigns]);

  const visible = campaigns.filter(item => filter === 'all' || item.status === filter);

  function addCampaign(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Campaign = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
      advertiser: advertiser.trim(),
      campaign: campaign.trim(),
      placement,
      startDate,
      endDate,
      status: 'lead',
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    };
    setCampaigns(current => [next, ...current]);
    setAdvertiser('');
    setCampaign('');
    setPlacement('Programme sponsorship');
    setStartDate('');
    setEndDate('');
    setNotes('');
  }

  function updateStatus(id: string, status: CampaignStatus) {
    setCampaigns(current => current.map(item => item.id === id ? { ...item, status } : item));
  }

  function removeCampaign(id: string) {
    setCampaigns(current => current.filter(item => item.id !== id));
  }

  return <section className="admin-panel advertising-manager" id="advertising">
    <div className="admin-panel-heading">
      <div><span className="muted-label">COMMERCIAL WORKSPACE</span><h2><Megaphone size={21}/> Advertising & sponsorship</h2><p className="advertising-intro">Track sponsor enquiries and campaign proposals before confirming any placement.</p></div>
      <span className="admin-status draft">PLANNING</span>
    </div>
    <div className="advertising-metrics">
      <div><span>CAMPAIGNS & LEADS</span><b>{counts.total}</b></div>
      <div><span>PROPOSALS SENT</span><b>{counts.proposals}</b></div>
      <div><span>APPROVED</span><b>{counts.active}</b></div>
    </div>
    <form className="advertising-form" onSubmit={addCampaign}>
      <h3><Plus size={17}/> Add sponsor enquiry or campaign</h3>
      <div className="advertising-form-grid">
        <label>Advertiser / organisation<input value={advertiser} onChange={event => setAdvertiser(event.target.value)} maxLength={100} placeholder="Organisation name" required /></label>
        <label>Campaign or programme<input value={campaign} onChange={event => setCampaign(event.target.value)} maxLength={120} placeholder="Campaign title" required /></label>
        <label>Proposed placement<select value={placement} onChange={event => setPlacement(event.target.value)}><option>Programme sponsorship</option><option>Recorded advert</option><option>Sponsored feature</option><option>Website placement</option><option>Community partnership</option></select></label>
        <label>Proposed start date<input type="date" value={startDate} onChange={event => setStartDate(event.target.value)} /></label>
        <label>Proposed end date<input type="date" min={startDate || undefined} value={endDate} onChange={event => setEndDate(event.target.value)} /></label>
        <label className="advertising-notes">Internal planning notes<textarea value={notes} onChange={event => setNotes(event.target.value)} maxLength={600} placeholder="Requirements, creative assets to request, review notes…" /></label>
      </div>
      <button className="admin-add-button" type="submit"><Plus size={15}/> Save enquiry</button>
    </form>
    <div className="advertising-list-head"><h3><ClipboardList size={17}/> Campaign pipeline</h3><label>Filter<select value={filter} onChange={event => setFilter(event.target.value as typeof filter)}><option value="all">All stages</option><option value="lead">New enquiries</option><option value="proposed">Proposal sent</option><option value="approved">Approved</option><option value="completed">Completed</option></select></label></div>
    {visible.length === 0 ? <p className="admin-empty">No campaigns in this view yet. Add an enquiry above to start the pipeline.</p> : <div className="advertising-campaign-list">{visible.map(item => <article className="advertising-campaign" key={item.id}>
      <div className="advertising-campaign-main"><div><span className="muted-label">{item.placement}</span><h4>{item.campaign}</h4><p>{item.advertiser}</p></div><label>Stage<select aria-label={'Stage for ' + item.campaign} value={item.status} onChange={event => updateStatus(item.id, event.target.value as CampaignStatus)}>{Object.entries(statusLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label></div>
      {(item.startDate || item.endDate) && <p className="advertising-dates">Proposed dates: {item.startDate || 'Not set'} – {item.endDate || 'Not set'}</p>}
      {item.notes && <p className="advertising-notes-copy">{item.notes}</p>}
      <button className="advertising-delete" type="button" onClick={() => removeCampaign(item.id)}><Trash2 size={14}/> Remove</button>
    </article>)}</div>}
    <p className="advertising-disclaimer">Planning tool only. Records are saved in this browser on this device, not in the station database. A proposal is not a confirmed booking. Confirm rights, inventory, schedule, pricing and written approval separately before publishing any advert. Do not store private payment details or personal contact information here.</p>
  </section>;
}
