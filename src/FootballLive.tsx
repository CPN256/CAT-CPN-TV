import { ArrowLeft, Globe2, Trophy, PlayCircle, ExternalLink } from 'lucide-react';

const sources = [
  {
    name: 'FIFA+ on DAZN',
    scope: 'African & worldwide football',
    detail: 'Selected live matches from national associations and competitions around the world. Match availability depends on your country and the event rights.',
    url: 'https://www.dazn.com/fifaplus',
    tag: 'Selected free live matches'
  },
  {
    name: 'UEFA.tv',
    scope: 'European & international football',
    detail: 'Free registration gives access to selected youth, women’s and futsal live matches, plus highlights and archive programmes. Some live events are geo-restricted.',
    url: 'https://www.uefa.tv/',
    tag: 'Selected free live matches'
  },
  {
    name: 'CAF official',
    scope: 'African competitions & news',
    detail: 'Use CAF’s official coverage and competition information to find authorised broadcasters for each match and territory.',
    url: 'https://www.cafonline.com/',
    tag: 'Official competition information'
  }
];

export default function FootballLive() {
  return <main style={{ minHeight: '100vh', background: '#f5f5f3', color: '#111', fontFamily: 'inherit' }}>
    <header style={{ background: '#090a0d', color: '#fff', padding: '22px clamp(18px,5vw,64px) 52px' }}>
      <div style={{ maxWidth: 1120, margin: '0 auto' }}>
        <a href="/" style={{ display: 'inline-flex', gap: 8, alignItems: 'center', color: '#d2d2d2', textDecoration: 'none', marginBottom: 38 }}><ArrowLeft size={17}/> CAT CPN TV</a>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#c5c5c5', fontSize: 12, fontWeight: 800, letterSpacing: 2 }}><Trophy size={18}/> CAT CPN TV · FOOTBALL LIVE</div>
        <h1 style={{ fontSize: 'clamp(42px,8vw,78px)', lineHeight: 1, letterSpacing: '-3px', margin: '18px 0' }}>Football<br/><span style={{ color: '#c5c5c5' }}>without borders.</span></h1>
        <p style={{ maxWidth: 680, color: '#c8c8c8', lineHeight: 1.7, fontSize: 16 }}>African and international football coverage, official free-to-watch match links, competition updates and viewing information.</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 24 }}>
          <a href="#africa" style={{ background: '#fff', color: '#111', padding: '12px 16px', borderRadius: 6, fontWeight: 800, textDecoration: 'none' }}>African football</a>
          <a href="#international" style={{ border: '1px solid #777', color: '#fff', padding: '12px 16px', borderRadius: 6, fontWeight: 800, textDecoration: 'none' }}>International football</a>
        </div>
      </div>
    </header>
    <div style={{ maxWidth: 1120, margin: '0 auto', padding: '34px clamp(18px,5vw,64px) 70px' }}>
      <section id="africa" style={{ marginBottom: 36 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#555', fontSize: 11, fontWeight: 800, letterSpacing: 2 }}><Globe2 size={17}/> AFRICA</div>
        <h2 style={{ fontSize: 30, margin: '8px 0' }}>African football</h2>
        <p style={{ color: '#555', lineHeight: 1.7 }}>Follow African national teams, domestic leagues and CAF competitions. Free live availability varies by fixture and country, so check the official broadcaster for each match.</p>
      </section>
      <section id="international" style={{ marginBottom: 34 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#555', fontSize: 11, fontWeight: 800, letterSpacing: 2 }}><Globe2 size={17}/> WORLDWIDE</div>
        <h2 style={{ fontSize: 30, margin: '8px 0' }}>International football</h2>
        <p style={{ color: '#555', lineHeight: 1.7 }}>Discover selected national-team, youth, women’s, futsal and club competitions from around the world.</p>
      </section>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,280px),1fr))', gap: 16 }}>
        {sources.map(source => <article key={source.name} style={{ background: '#fff', border: '1px solid #e1e1dd', borderRadius: 10, padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span style={{ alignSelf: 'flex-start', background: '#eeeeeb', borderRadius: 20, padding: '6px 10px', fontSize: 11, fontWeight: 800 }}>{source.tag}</span>
          <h3 style={{ fontSize: 22, margin: 0 }}>{source.name}</h3>
          <strong style={{ fontSize: 13, color: '#555' }}>{source.scope}</strong>
          <p style={{ color: '#555', lineHeight: 1.65, flex: 1 }}>{source.detail}</p>
          <a href={source.url} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#111', fontWeight: 800, textDecoration: 'none' }}><PlayCircle size={17}/> Visit official coverage <ExternalLink size={14}/></a>
        </article>)}
      </div>
      <aside style={{ marginTop: 28, padding: 20, background: '#ecece8', borderRadius: 10, color: '#444', lineHeight: 1.7, fontSize: 13 }}>
        <strong>Viewing and rights notice</strong><br/>
        CAT CPN TV links to official broadcasters. A free service may show only selected matches, require a free account or restrict viewing by country. We only embed a stream when its rights holder permits embedding. We do not host or rebroadcast third-party match feeds without permission.
      </aside>
      <p style={{ marginTop: 28 }}><a href="/sports" style={{ color: '#111', fontWeight: 800 }}>← Back to Sports Desk</a></p>
    </div>
  </main>;
}
