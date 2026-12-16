import { useState } from 'react';
import { CheckCircle2, ClipboardCheck, Megaphone, Newspaper, PlayCircle, RadioTower, CalendarClock, Handshake } from 'lucide-react';

const readinessItems = [
  'Confirm the programme title, presenter and running order.',
  'Check camera framing, lighting, microphone and internet connection.',
  'Confirm the public YouTube watch link works on a second device.',
  'Check that the programme has permission-cleared music, images and clips.',
  'Confirm the producer knows how to switch the channel to standby.',
];

const proposedLineup = [
  ['07:00', 'Morning Brief', 'News & current affairs'],
  ['09:00', 'Learning Hour', 'Education & skills'],
  ['12:00', 'The Midday Update', 'News'],
  ['14:00', 'Culture Window', 'Culture & entertainment'],
  ['17:00', 'The Sports Desk', 'Sports'],
  ['19:00', 'World in Focus', 'News & analysis'],
  ['20:00', 'The CAT CPN Show', 'Interviews & features'],
  ['22:00', 'Film & Documentary', 'Recorded features'],
];

export function PartnershipSection() {
  return <section className="section partnership-section" id="partners">
    <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> WORK WITH OUR NETWORK</div><h2>Brands. Stories. <em>Partnerships.</em></h2><p className="programme-source-note">CAT CPN TV is preparing partnership opportunities for organisations that want to reach audiences in Uganda and beyond.</p></div></div>
    <div className="partnership-grid">
      <article className="partnership-card"><span className="partnership-icon"><Handshake size={23}/></span><h3>Programme sponsorship</h3><p>Support a named programme or a themed series, with clear sponsor acknowledgement.</p><small>Availability and terms to be agreed before publication.</small></article>
      <article className="partnership-card"><span className="partnership-icon"><Megaphone size={23}/></span><h3>Advertising placements</h3><p>Plan approved promotional placements around recorded programmes and scheduled content.</p><small>Ad length, frequency and placement require confirmation.</small></article>
      <article className="partnership-card"><span className="partnership-icon"><Newspaper size={23}/></span><h3>Community & editorial partners</h3><p>Collaborate on education, culture, public-interest features and community storytelling.</p><small>Editorial independence and accurate attribution are required.</small></article>
    </div>
    <div className="partnership-note"><b>Interested in partnering?</b><span>Follow the official CAT CPN TV channel for launch announcements and verified contact details.</span><a className="text-link" href="https://www.youtube.com/@cat-cpntv" target="_blank" rel="noreferrer">Visit CAT CPN TV on YouTube</a></div>
  </section>;
}

export default function StationOperations() {
  const [checked, setChecked] = useState<boolean[]>(readinessItems.map(() => false));
  const complete = checked.filter(Boolean).length;
  return <section className="admin-panel station-operations" id="operations">
    <div className="admin-panel-heading"><div><span className="muted-label">PRODUCTION WORKSPACE</span><h2>Station operations</h2><p className="programme-source-note">Planning tools and pre-broadcast checks. This panel does not start a stream or confirm that a broadcast is live.</p></div><span className="admin-status draft">PREPARATION</span></div>
    <div className="station-ops-grid">
      <article className="station-ops-card"><span className="station-ops-icon"><Newspaper size={20}/></span><h3>Newsroom workflow</h3><ol><li>Save a story as a draft.</li><li>Verify names, dates, claims and original sources.</li><li>Use an image you own or are licensed to publish.</li><li>Have an editor review it before publishing.</li></ol><p>Use the Newsroom panel above to create, edit and publish articles.</p></article>
      <article className="station-ops-card"><span className="station-ops-icon"><PlayCircle size={20}/></span><h3>Catch-up & recorded TV</h3><ol><li>Add each recorded episode as a programme.</li><li>Attach its public playback URL and thumbnail.</li><li>Add a clear description and category.</li><li>Publish only after playback and rights checks.</li></ol><p>Published recordings appear in the public programme library.</p></article>
      <article className="station-ops-card"><span className="station-ops-icon"><CalendarClock size={20}/></span><h3>Draft daily lineup</h3><p className="station-ops-callout">PROPOSED TEMPLATE · NOT A CONFIRMED SCHEDULE</p><div className="lineup-list">{proposedLineup.map(([time, title, category]) => <div key={time + title}><time>{time} EAT</time><span><b>{title}</b><small>{category}</small></span></div>)}</div><p>Enter confirmed programme times in the Schedule panel. Only published programmes appear on the public guide.</p></article>
      <article className="station-ops-card"><span className="station-ops-icon"><Megaphone size={20}/></span><h3>Advertising & sponsorship</h3><ul><li>Programme title sponsorship.</li><li>Approved short promotional spots.</li><li>Community and event partnerships.</li><li>Sponsored educational features.</li></ul><p>No prices or inventory are promised yet. Confirm audience, placements, duration, approvals and terms before accepting an advert.</p></article>
    </div>
    <div className="station-readiness">
      <div className="station-readiness-head"><div><span className="muted-label">BROADCAST PRE-FLIGHT</span><h3><ClipboardCheck size={18}/> Before going on air</h3></div><strong>{complete}/{readinessItems.length} checked</strong></div>
      <div className="station-progress"><span style={{width: (complete / readinessItems.length * 100) + '%'}}/></div>
      <div className="station-checklist">{readinessItems.map((item, index) => <label key={item}><input type="checkbox" checked={checked[index]} onChange={event => setChecked(current => current.map((value, i) => i === index ? event.target.checked : value))}/><span>{item}</span></label>)}</div>
      <p className="station-ops-footnote"><CheckCircle2 size={15}/> Checklist is a local preparation aid and resets when this page is refreshed. Keep the public channel OFFLINE until an authorised operator confirms the real broadcast is working.</p>
    </div>
    <div className="station-standby"><RadioTower size={20}/><div><b>Standby and incident procedure</b><p>If a stream fails, stop announcing it as live, return the public channel to OFFLINE in Live broadcast settings, and publish an update only after the producer verifies the replacement stream.</p></div></div>
  </section>;
}


const socialDestinations = [
  { name: 'WhatsApp', icon: 'https://cdn.simpleicons.org/whatsapp/25D366', href: 'https://wa.me/256750713834' },
  { name: 'TikTok', icon: 'https://cdn.simpleicons.org/tiktok/FFFFFF', href: 'https://www.tiktok.com/@catphoenix3' },
  { name: 'YouTube', icon: 'https://cdn.simpleicons.org/youtube/FF0033', href: 'https://www.youtube.com/@cat-cpntv' },
  { name: 'Facebook', icon: 'https://cdn.simpleicons.org/facebook/0866FF', href: 'https://www.fb.com/l/6lp1kJRRR' },
  { name: 'Instagram', icon: 'https://cdn.simpleicons.org/instagram/E4405F', href: 'https://instagram.com/catphoenix3' },
  { name: 'X', icon: 'https://cdn.simpleicons.org/x/FFFFFF', href: 'https://x.com/CatPhoenix256' },
  { name: 'Telegram', icon: 'https://cdn.simpleicons.org/telegram/26A5E4', href: 'https://t.me/Catcpn' },
];

export function SocialChannels() {
  return <section className="section social-channels-section" id="social" aria-label="CAT CPN TV social and contact links">
    <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> CONNECT WITH THE NETWORK</div><h2>CAT CPN TV <em>online.</em></h2></div></div>
    <div className="social-channel-grid">
      {socialDestinations.map(channel => <a className="social-channel-card is-linked" key={channel.name} href={channel.href} target="_blank" rel="noreferrer" aria-label={'Open CAT CPN TV on ' + channel.name} title={channel.name}>
        <img className="social-brand-icon" src={channel.icon} alt={channel.name} loading="eager" decoding="async" />
      </a>)}
    </div>
  </section>;
}
