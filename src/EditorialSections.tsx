import { Film, Globe2, GraduationCap, Music2, Newspaper, Trophy } from 'lucide-react';

type Story = { category: string; title: string; summary: string; date: string; source: string; url: string; image: string; imageCredit: string; };
const stories: Story[] = [
  {
    category: 'UGANDA & WORLD NEWS',
    title: 'Uganda political developments draw renewed attention',
    summary: 'Reuters reports that opposition leader Mugisha Muntu was arrested on 15 December. The military cited alleged subversive activities; Muntu’s party rejected the allegations. The claims remain allegations.',
    date: '15 Dec 2026',
    source: 'Reuters',
    url: 'https://www.reuters.com/world/africa/uganda-arrests-former-military-chief-turned-opposition-leader-subversion-2026-12-15/',
    image: 'https://assets.citizen.digital/178532/b9d19e08-2622-403d-98f8-a21040a1d2dd_Uganda-2.png?x-image-process=image%2Fresize%2Cm_lfit%2Cw_640%2Fformat%2Cwebp%2Fquality%2Cq_80',
    imageCredit: 'Citizen Digital / Reuters — Mugisha Muntu'
  },
  {
    category: 'UGANDA SPORTS',
    title: 'KCCA fall to UPPC in Uganda Premier League',
    summary: 'ChampionSport reports UPPC earned a 2–1 away win over KCCA, with Kigozi and Bugembe scoring. The report was published on 14 December.',
    date: '14 Dec 2026',
    source: 'ChampionSport',
    url: 'https://championsport.ug/news',
    image: 'https://pub-143b4240485e479787192c4107feab96.r2.dev/media/KCCA%20FC%20vs%20UPPC%20FC.jpg',
    imageCredit: 'KCCA FC — KCCA FC vs UPPC FC'
  },
  {
    category: 'ENTERTAINMENT',
    title: 'What to stream this week: Coyote vs. Acme and new releases',
    summary: 'The Associated Press previews new films and series arriving from 14–20 December. The image is the official Coyote vs. Acme feature artwork; availability varies by platform and country.',
    date: '12 Dec 2026',
    source: 'Associated Press',
    url: 'https://apnews.com/article/612e941550e223e4f25cba8180c70cf8',
    image: 'https://www.paramountplus.com/sneak-peak/wp-content/uploads/2026/12/image-24-1640x920.jpeg',
    imageCredit: 'Coyote vs. Acme official feature image — Ketchup Entertainment / Paramount+'
  },
  {
    category: 'MOVIES & CINEMA',
    title: 'Avengers: Doomsday — official film preview',
    summary: 'Disney lists Avengers: Doomsday for a December 2026 cinema release. Check the official Disney page for current release details in your country.',
    date: 'Updated 16 Dec 2026',
    source: 'CinemaBlend release guide',
    url: 'https://www.cinemablend.com/movies/upcoming-movies-in-2026-new-movie-release-dates',
    image: 'https://lumiere-a.akamaihd.net/v1/images/pp_avengersdoomsday_marvel_banner_desktop_3c5198a2.jpeg?region=0%2C0%2C2048%2C878&width=1536',
    imageCredit: 'Marvel Studios / Disney — Avengers: Doomsday official artwork'
  },
  {
    category: 'EDUCATION & CULTURE',
    title: 'Ugandan classrooms and the importance of learning',
    summary: 'A feature area for education, skills, culture and community stories. The photo shows students participating in a Ugandan classroom; it is not connected to a breaking-news event.',
    date: 'Feature',
    source: 'Innovations for Poverty Action',
    url: 'https://poverty-action.org/ipa-uganda-hosts-cross-country-learning-exchange-ccle-workshop',
    image: 'https://poverty-action.org/sites/default/files/2024-04/Uganda_Education_2019%20%281%29_0.jpg',
    imageCredit: 'Innovations for Poverty Action — Uganda classroom'
  },
  {
    category: 'MUSIC & LIFESTYLE',
    title: 'African music festival spotlight: FEMUA',
    summary: 'Music In Africa's FEMUA guide explores one of Côte d’Ivoire’s major music celebrations, with a focus on artists and festival culture.',
    date: 'Culture feature',
    source: 'Music In Africa',
    url: 'https://www.musicinafrica.net/magazine/femua-guide-ivory-coasts-favourite-music-celebration',
    image: 'https://musicinafrica.net/wp-content/uploads/2023/05/didi-b.jpg',
    imageCredit: 'Didi B at FEMUA — Music In Africa'
  }
];

const categories = [
  { title: 'World & local news', description: 'Verified headlines, explainers and community reporting from Uganda, Africa and around the world.', icon: Newspaper },
  { title: 'Sports & events', description: 'Football, athletics, basketball, major competitions, match reports and local sporting talent.', icon: Trophy },
  { title: 'Shows & entertainment', description: 'Interviews, culture, celebrity updates, documentaries and original CAT CPN TV shows.', icon: Film },
  { title: 'Learning & culture', description: 'Education, technology, history, skills and stories celebrating communities and ideas.', icon: GraduationCap },
  { title: 'Music & lifestyle', description: 'African music, performances, creative voices, food, fashion and everyday inspiration.', icon: Music2 },
  { title: 'Movies & cinema', description: 'Film news, release guides, reviews and trailers. CAT CPN TV does not host unlicensed movie streams.', icon: Film }
];

export default function EditorialSections() {
  return <section className="editorial-hub section" id="editorial">
    <div className="section-heading">
      <div><div className="eyebrow"><span className="eyebrow-line"/> EXPLORE THE NETWORK</div><h2>Every interest. <em>One destination.</em></h2><p className="programme-source-note">A growing mix of reporting, sport, culture, learning and entertainment.</p></div>
    </div>
    <div className="editorial-category-grid">
      {categories.map(({title, description, icon: Icon}) => <article className="editorial-category" key={title}><span className="editorial-icon"><Icon size={22}/></span><h3>{title}</h3><p>{description}</p></article>)}
    </div>
    <div className="section-heading editorial-news-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> EDITOR'S PICKS</div><h2>Latest <em>stories & features.</em></h2><p className="programme-source-note">External reporting is credited and linked to its original publisher. Images are credited below each story.</p></div></div>
    <div className="editorial-story-grid">
      {stories.map(story => <article className="editorial-story" key={story.title}>
        <a className="editorial-image-link" data-category={story.category} href={story.url} target="_blank" rel="noreferrer"><img src={story.image} alt={story.imageCredit} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={event => { event.currentTarget.parentElement?.classList.add("image-fallback"); event.currentTarget.remove(); }}/><span>READ SOURCE <Globe2 size={13}/></span></a>
        <div className="editorial-story-copy"><div className="editorial-story-meta">{story.category}<time>{story.date}</time></div><h3><a href={story.url} target="_blank" rel="noreferrer">{story.title}</a></h3><p>{story.summary}</p><small>Source: {story.source} · Photo: {story.imageCredit}</small></div>
      </article>)}
    </div>
    <p className="editorial-disclaimer">Editorial note: These are links to third-party reporting and culture features, not original CAT CPN TV reporting. Dates and details should be checked with the publisher before republication. CAT CPN TV should only label a story “breaking” after independent verification.</p>
  </section>;
}
