import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowLeft, CloudSun, MapPin, Plane, Bus, RefreshCw, Tv2, Search } from 'lucide-react';

type DeskStory = { _id: string; title: string; category: string; summary: string; content: string; imageUrl?: string; publishedAt?: string };
type DeskProgramme = { _id?: string; contentType?: 'programme' | 'movie' | 'documentary'; title: string; category: string; description?: string; scheduledAt?: string | null; thumbnailUrl?: string; videoUrl?: string };
type Place = { name: string; country?: string; latitude: number; longitude: number; admin1?: string };
type Forecast = { current?: { temperature_2m: number; apparent_temperature: number; relative_humidity_2m: number; wind_speed_10m: number; weather_code: number }; daily?: { time: string[]; weather_code: number[]; temperature_2m_max: number[]; temperature_2m_min: number[]; precipitation_probability_max: number[] } };
const API = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL || '';
const categories = ['weather','travel','transport','traffic','aviation','road safety'];
function weatherLabel(code: number) {
  if (code === 0) return 'Clear sky';
  if ([1,2,3].includes(code)) return 'Mainly clear to cloudy';
  if ([45,48].includes(code)) return 'Fog';
  if ([51,53,55,56,57].includes(code)) return 'Drizzle';
  if ([61,63,65,66,67,80,81,82].includes(code)) return 'Rain or showers';
  if ([71,73,75,77,85,86].includes(code)) return 'Snow';
  if ([95,96,99].includes(code)) return 'Thunderstorms';
  return 'Conditions unavailable';
}
function safeImage(value?: string) {
  if (!value) return '';
  try { const url = new URL(value); return url.protocol === 'https:' ? url.toString() : ''; } catch { return ''; }
}
export default function WeatherTravelDesk() {
  const [stories,setStories] = useState<DeskStory[]>([]);
  const [programmes,setProgrammes] = useState<DeskProgramme[]>([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const [selected,setSelected] = useState<DeskStory|null>(null);
  const [city,setCity] = useState('');
  const [place,setPlace] = useState<Place|null>(null);
  const [forecast,setForecast] = useState<Forecast|null>(null);
  const [weatherLoading,setWeatherLoading] = useState(false);
  const [weatherError,setWeatherError] = useState('');
  const load = () => {
    setLoading(true); setError('');
    Promise.all([
      fetch(API + '/api/news').then(r => { if (!r.ok) throw new Error(); return r.json(); }),
      fetch(API + '/api/videos').then(r => { if (!r.ok) throw new Error(); return r.json(); })
    ]).then(([news,videos]) => {
      setStories((Array.isArray(news.items)?news.items:[]).filter((x:DeskStory)=>categories.includes(x.category?.toLowerCase())));
      setProgrammes((Array.isArray(videos.items)?videos.items:[]).filter((x:DeskProgramme)=>categories.includes(x.category?.toLowerCase())&&(!x.contentType||x.contentType==='programme')));
    }).catch(()=>setError('Weather and travel reports are temporarily unavailable. Please try again.')).finally(()=>setLoading(false));
  };
  useEffect(()=>{load();},[]);
  const sorted = useMemo(()=>[...stories].sort((a,b)=>new Date(b.publishedAt||0).getTime()-new Date(a.publishedAt||0).getTime()),[stories]);
  async function searchWeather(event: FormEvent) {
    event.preventDefault();
    const query=city.trim(); if (!query) return;
    setWeatherLoading(true); setWeatherError(''); setForecast(null); setPlace(null);
    try {
      const geo=await fetch('https://geocoding-api.open-meteo.com/v1/search?name='+encodeURIComponent(query)+'&count=1&language=en&format=json');
      if(!geo.ok) throw new Error();
      const geoData=await geo.json();
      const found=geoData.results?.[0] as Place|undefined;
      if(!found) throw new Error('No matching place found. Try a nearby city name.');
      const weather=await fetch('https://api.open-meteo.com/v1/forecast?latitude='+found.latitude+'&longitude='+found.longitude+'&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=3&timezone=auto');
      if(!weather.ok) throw new Error();
      setPlace(found); setForecast(await weather.json());
    } catch(e) { setWeatherError(e instanceof Error&&e.message.includes('No matching')?e.message:'Weather information could not be loaded. Check your connection and try again.'); }
    finally { setWeatherLoading(false); }
  }
  return <main className="section-page weather-page" style={{minHeight:'100vh',background:'#f5f5f3',color:'#111',fontFamily:'inherit'}}>
    <header style={{background:'#090a0d',color:'#fff',padding:'22px clamp(18px,5vw,64px) 48px'}}>
      <a href="/" style={{color:'#ddd',display:'inline-flex',gap:8,alignItems:'center',textDecoration:'none',fontSize:13}}><ArrowLeft size={16}/> CAT CPN TV</a>
      <div style={{display:'flex',alignItems:'center',gap:10,color:'#bdbdbd',fontSize:12,fontWeight:800,letterSpacing:2,marginTop:28}}><CloudSun size={20}/> CAT CPN TV · WEATHER & TRAVEL</div>
      <h1 style={{fontSize:'clamp(34px,6vw,58px)',lineHeight:1.05,maxWidth:800,margin:'14px 0'}}>Weather & Travel Desk</h1>
      <p style={{color:'#ddd',maxWidth:680,lineHeight:1.7}}>Weather conditions, travel reports and useful updates for people on the move.</p>
      <div style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:22}}><a href="/guide" style={{background:'#fff',color:'#111',padding:'12px 17px',borderRadius:6,fontWeight:800,textDecoration:'none'}}>TV Guide</a><a href="/reporter" style={{border:'1px solid #777',color:'#fff',padding:'12px 17px',borderRadius:6,fontWeight:700,textDecoration:'none'}}>Submit a travel report</a></div>
    </header>
    <section style={{padding:'30px clamp(18px,5vw,64px)',maxWidth:1200,margin:'auto'}}>
      <div style={{display:'flex',alignItems:'center',gap:10}}><CloudSun size={22}/><h2 style={{fontSize:25,margin:'0'}}>Weather lookup</h2></div>
      <p style={{color:'#555',lineHeight:1.6}}>Search a city or town to view current conditions and a three-day forecast. Forecasts are supplied by Open-Meteo.</p>
      <form onSubmit={searchWeather} style={{display:'flex',gap:10,flexWrap:'wrap',margin:'16px 0 22px'}}><input aria-label="City or town" value={city} onChange={e=>setCity(e.target.value)} placeholder="Enter a city or town" style={{flex:'1 1 240px',padding:13,border:'1px solid #ccc',borderRadius:7,fontSize:16}}/><button disabled={weatherLoading||!city.trim()} style={{display:'inline-flex',alignItems:'center',gap:8,padding:'12px 18px',border:0,borderRadius:7,background:'#111',color:'#fff',fontWeight:800}}><Search size={16}/>{weatherLoading?'Searching…':'Get weather'}</button></form>
      {weatherError&&<p role="status" style={{color:'#9b2525'}}>{weatherError}</p>}
      {forecast?.current&&place&&<div style={{background:'#fff',border:'1px solid #ddd',borderRadius:12,padding:20,marginBottom:30}}>
        <div style={{display:'flex',alignItems:'center',gap:7,color:'#555'}}><MapPin size={16}/>{place.name}{place.admin1?', '+place.admin1:''}{place.country?', '+place.country:''}</div>
        <div style={{display:'flex',gap:24,alignItems:'center',flexWrap:'wrap',marginTop:16}}><div><div style={{fontSize:48,fontWeight:800}}>{Math.round(forecast.current.temperature_2m)}°C</div><div style={{fontWeight:700}}>{weatherLabel(forecast.current.weather_code)}</div></div><div style={{color:'#555',lineHeight:1.9}}>Feels like {Math.round(forecast.current.apparent_temperature)}°C<br/>Humidity {forecast.current.relative_humidity_2m}%<br/>Wind {Math.round(forecast.current.wind_speed_10m)} km/h</div></div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:10,marginTop:20}}>{forecast.daily?.time.map((day,i)=><div key={day} style={{background:'#f5f5f3',padding:14,borderRadius:8}}><strong>{new Date(day+'T12:00:00').toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})}</strong><div style={{marginTop:8}}>{weatherLabel(forecast.daily!.weather_code[i])}</div><div style={{fontWeight:800,marginTop:5}}>{Math.round(forecast.daily!.temperature_2m_max[i])}° / {Math.round(forecast.daily!.temperature_2m_min[i])}°C</div><small style={{color:'#555'}}>Rain chance: {forecast.daily!.precipitation_probability_max[i]}%</small></div>)}</div>
        <small style={{display:'block',color:'#666',marginTop:14}}>Weather data: Open-Meteo. Forecasts can change; check official local alerts before travelling.</small>
      </div>}
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:12,flexWrap:'wrap'}}><div><div style={{color:'#666',fontSize:11,letterSpacing:2,fontWeight:800}}>LATEST REPORTING</div><h2 style={{fontSize:28,margin:'7px 0'}}>Weather & travel news</h2></div><button onClick={load} type="button" disabled={loading} style={{border:'1px solid #ccc',background:'#fff',borderRadius:7,padding:10,display:'inline-flex',gap:8,alignItems:'center'}}><RefreshCw size={16}/> Refresh</button></div>
      {loading?<p>Loading reports…</p>:error?<p role="status">{error}</p>:sorted.length?<div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,290px),1fr))',gap:20,marginTop:18}}>{sorted.map(story=><article key={story._id} style={{background:'#fff',border:'1px solid #e0e0e0',borderRadius:10,overflow:'hidden'}}>{safeImage(story.imageUrl)?<img src={safeImage(story.imageUrl)} alt="" style={{width:'100%',height:175,objectFit:'cover'}}/>:<div style={{height:110,background:'#e7e7e3',display:'grid',placeItems:'center'}}><Plane size={28}/></div>}<div style={{padding:18}}><div style={{color:'#666',fontSize:11,fontWeight:800,letterSpacing:1}}>{story.category}{story.publishedAt?' · '+new Date(story.publishedAt).toLocaleDateString():''}</div><h3 style={{fontSize:21,lineHeight:1.25}}>{story.title}</h3><p style={{color:'#555',lineHeight:1.6}}>{story.summary}</p><button type="button" onClick={()=>setSelected(story)} style={{border:0,background:'transparent',padding:0,fontWeight:800,cursor:'pointer'}}>Read report →</button></div></article>)}</div>:<p style={{background:'#fff',padding:24,borderRadius:8}}>Published weather and travel reports will appear here when the newsroom adds them.</p>}
      <section style={{marginTop:34,background:'#fff',border:'1px solid #ddd',borderRadius:10,padding:20}}><div style={{display:'flex',gap:10,alignItems:'center'}}><Bus size={20}/><h2 style={{margin:0,fontSize:22}}>Travel information</h2></div><p style={{color:'#555',lineHeight:1.7}}>For road closures, public transport changes and travel safety notices, follow updates from official transport authorities and local emergency services. CAT CPN TV will publish verified reports here.</p><div style={{display:'flex',gap:10,flexWrap:'wrap'}}><a href="/world-news" style={{color:'#111',fontWeight:800}}>World News</a><a href="/community" style={{color:'#111',fontWeight:800}}>Community Desk</a></div></section>
      {programmes.length>0&&<section style={{marginTop:30}}><h2>Weather & travel programmes</h2><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:14}}>{programmes.map((item,i)=><article key={item._id||i} style={{background:'#fff',padding:16,borderRadius:9}}><Tv2 size={18}/><h3>{item.title}</h3><p>{item.description}</p><a href="/vod" style={{color:'#111',fontWeight:800}}>Watch on demand →</a></article>)}</div></section>}
      <p style={{color:'#777',fontSize:12,lineHeight:1.6,marginTop:34}}>Weather information is general guidance, not an emergency warning. Follow official alerts and instructions from local authorities.</p>
    </section>
    {selected&&<div role="dialog" aria-modal="true" style={{position:'fixed',inset:0,zIndex:1000,background:'rgba(0,0,0,.72)',padding:16,display:'grid',placeItems:'center'}}><article style={{background:'#fff',color:'#111',width:'min(760px,100%)',maxHeight:'90vh',overflow:'auto',borderRadius:12,padding:24}}><button type="button" onClick={()=>setSelected(null)} style={{float:'right',padding:'8px 12px'}}>Close</button><div style={{color:'#666',fontSize:11,fontWeight:800}}>CAT CPN TV · WEATHER & TRAVEL</div><h2 style={{fontSize:30,lineHeight:1.2}}>{selected.title}</h2><p style={{color:'#666'}}>{selected.publishedAt?new Date(selected.publishedAt).toLocaleDateString():''}</p><div style={{whiteSpace:'pre-wrap',lineHeight:1.75}}>{selected.content}</div></article></div>}
  </main>;
}
