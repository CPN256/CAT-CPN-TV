import { ArrowLeft, Mail, ShieldCheck, FileText, Copyright, Newspaper, MessageCircle } from 'lucide-react';

const email = 'catphoenix6@gmail.com';
const updated = '16 December 2026';

const pages = {
  '/privacy': {
    icon: ShieldCheck, title: 'Privacy Policy', intro: 'This page explains the information CAT CPN TV handles when you visit the website or when authorised station staff use its administration tools.',
    sections: [
      ['Information handled', 'Public visitors can browse published programmes, news and broadcast information without creating an account. When a visitor opens a published story or programme, the website may send its content ID and title to the station API so daily viewing totals can be counted. The analytics database stores aggregate daily counts, not a named viewer profile or an individual viewing history.'],
      ['Staff administration', 'Authorised staff accounts use an email address and a password hash. After sign-in, the API issues an HTTP-only session cookie to keep the staff session active. The session is designed to expire after eight hours. Do not share staff login details.'],
      ['Media storage and service providers', 'Images and videos uploaded by authorised staff are stored using Cloudinary. Live and recorded video may be embedded or linked from YouTube or another provider selected by the station. Those providers may process information under their own privacy policies when their content or services are used.'],
      ['How information is used', 'Information is used to operate station administration, publish programmes and news, manage media, protect staff access and understand overall content viewing. The station does not intentionally request sensitive personal information from public viewers through this website.'],
      ['Security and retention', 'The service uses access controls and server-side password hashing for staff accounts. No online service can promise perfect security. Operational records may be retained as needed to run, secure and maintain the service; specific retention periods should be confirmed as the service develops.'],
      ['Your choices and questions', 'You can browse public pages without signing in. For privacy questions or requests relating to information you have supplied to the station, contact ' + email + '. Please do not send passwords or other secret login information by email.']
    ]
  },
  '/terms': {
    icon: FileText, title: 'Terms of Use', intro: 'By using CAT CPN TV, you agree to use the website lawfully and respectfully.',
    sections: [
      ['Using the service', 'The website provides access to station news, programmes, schedules and broadcast information. Features and availability may change, and streams may be unavailable because of maintenance or third-party service interruptions.'],
      ['Respectful conduct', 'Do not attempt to disrupt the website, bypass staff-only access, upload malicious files, impersonate another person or use the service to publish unlawful, misleading, abusive or infringing material.'],
      ['Content and availability', 'Content is provided for general information and entertainment. News and programme material should not be treated as professional legal, medical or financial advice. We aim for accuracy but cannot guarantee that every item is complete or error-free.'],
      ['Third-party services', 'Links, embedded players and media may be supplied by third parties. Their services are governed by their own terms and policies. CAT CPN TV does not control their availability.'],
      ['Changes and contact', 'These terms may be updated as the station develops. Questions can be sent to ' + email + '.']
    ]
  },
  '/copyright': {
    icon: Copyright, title: 'Copyright & Media Policy', intro: 'CAT CPN TV respects creators and expects all contributors to respect copyright and other content rights.',
    sections: [
      ['Permission to publish', 'Only upload or publish photographs, video, music, graphics, articles and other material that CAT CPN TV owns, has permission to use, or is otherwise legally entitled to publish. Keep a record of licences and permissions.'],
      ['Credit and attribution', 'Where a licence or creator requires attribution, include clear and accurate credit in the programme, article or accompanying description. A credit alone does not replace permission where permission is required.'],
      ['Viewer submissions', 'Do not submit material that infringes another person’s rights or contains private information without appropriate permission. The station may decline or remove material where rights or permissions are unclear.'],
      ['Copyright concerns', 'If you believe material on this website infringes your copyright, email ' + email + ' with the page or programme link, a description of the work, your contact details and an explanation of your rights. Do not include passwords or sensitive identity documents in an initial report.']
    ]
  },
  '/editorial': {
    icon: Newspaper, title: 'Editorial Policy', intro: 'Our aim is to publish useful, fair and responsible reporting for audiences in Uganda and around the world.',
    sections: [
      ['Accuracy and verification', 'Editors should check important claims against reliable sources, distinguish confirmed facts from allegations and correct significant errors promptly.'],
      ['Fairness and independence', 'Coverage should be fair and avoid presenting opinion as fact. Where practical, people or organisations facing significant criticism should be given a reasonable opportunity to respond.'],
      ['Sources and images', 'Identify sources clearly where appropriate. Do not present illustrative, archival or AI-generated imagery as documentary evidence of a real event. Respect privacy, safety and copyright.'],
      ['Sponsored material', 'Advertising, sponsorship and paid placements should be clearly labelled so audiences can distinguish them from independent editorial coverage.'],
      ['Corrections and complaints', 'Send correction requests or editorial complaints to ' + email + '. Include the relevant link, the issue and any supporting information.']
    ]
  },
  '/contact-policy': {
    icon: MessageCircle, title: 'Contact & Complaints', intro: 'Contact the CAT CPN TV team about general enquiries, programme suggestions, advertising, corrections, privacy or copyright concerns.',
    sections: [
      ['Email', email],
      ['What to include', 'Please include the relevant page or programme link and a clear description of your enquiry. For corrections, explain which detail you believe is inaccurate and provide a reliable source where possible.'],
      ['Personal information', 'Only share information needed to handle your enquiry. Do not email passwords, payment-card details, private stream keys or other account secrets.']
    ]
  }
};

export default function LegalPages() {
  const page = pages[window.location.pathname as keyof typeof pages];
  if (!page) return null;
  const Icon = page.icon;
  return <main style={{ minHeight: '100vh', background: '#f5f5f5', color: '#171717', padding: '28px 18px 64px', fontFamily: 'inherit' }}>
    <div style={{ maxWidth: 850, margin: '0 auto' }}>
      <a href="/" style={{ display: 'inline-flex', gap: 8, alignItems: 'center', color: '#171717', textDecoration: 'none', fontWeight: 700, marginBottom: 30 }}><ArrowLeft size={17}/> CAT CPN TV home</a>
      <div style={{ background: '#fff', border: '1px solid #e4e4e4', borderRadius: 18, padding: 'clamp(22px,5vw,46px)', boxShadow: '0 12px 35px rgba(0,0,0,.05)' }}>
        <div style={{ width: 48, height: 48, borderRadius: 14, background: '#171717', color: '#fff', display: 'grid', placeItems: 'center', marginBottom: 20 }}><Icon size={23}/></div>
        <div style={{ color: '#666', fontSize: 12, fontWeight: 800, letterSpacing: 1.5 }}>CAT CPN TV · STATION INFORMATION</div>
        <h1 style={{ fontSize: 'clamp(32px,6vw,48px)', lineHeight: 1.1, margin: '12px 0' }}>{page.title}</h1>
        <p style={{ color: '#555', lineHeight: 1.7, fontSize: 17 }}>{page.intro}</p>
        <p style={{ color: '#777', fontSize: 12, margin: '18px 0 30px' }}>Last updated: {updated} · Contact: <a href={'mailto:' + email} style={{ color: '#111' }}>{email}</a></p>
        {page.sections.map(([heading, body]) => <section key={heading} style={{ borderTop: '1px solid #e8e8e8', padding: '20px 0 8px' }}><h2 style={{ fontSize: 19, margin: '0 0 8px' }}>{heading}</h2><p style={{ color: '#444', lineHeight: 1.75, margin: 0 }}>{body}</p></section>)}
        <p style={{ borderTop: '1px solid #e8e8e8', paddingTop: 20, color: '#777', fontSize: 13, lineHeight: 1.6 }}>These are initial website policies, not legal advice. They should be reviewed by a responsible adult and a qualified adviser before the station’s full public launch, especially if the service begins collecting viewer submissions, payments or additional personal information.</p>
      </div>
      <nav aria-label="Station policies" style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 22, fontSize: 14 }}>
        <a href="/privacy" style={{ color: '#222' }}>Privacy</a><a href="/terms" style={{ color: '#222' }}>Terms</a><a href="/copyright" style={{ color: '#222' }}>Copyright</a><a href="/editorial" style={{ color: '#222' }}>Editorial</a><a href="/contact-policy" style={{ color: '#222' }}>Contact & complaints</a>
      </nav>
    </div>
  </main>;
}
