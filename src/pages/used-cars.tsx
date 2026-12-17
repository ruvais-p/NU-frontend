import Link from "next/link";
import {useRouter} from 'next/router';
import {NuBenefits} from "../components/NuBenefits";
import {SiteFooter} from "../components/SiteFooter";
import {SiteHeader} from '../components/SiteHeader';
import Head from 'next/head';
import {useEffect,useRef,useState} from 'react';
import type {GetServerSideProps} from 'next';
import {api, Filters, Results,slug,money} from '../catalogue/api';
import {Cards,CarCarousel} from '../components/Cards';
import type {CarouselCar} from '../components/Cards';

type Props={filters:Filters;results:Results;recommendations:Results|null;query:string};
function isCarouselCar(value:unknown):value is CarouselCar{
 if(!value||typeof value!=='object')return false;
 const car=value as Partial<CarouselCar>;
 return typeof car.id==='string'&&typeof car.year==='number'&&typeof car.make==='string'&&typeof car.model==='string'&&typeof car.variant==='string'&&typeof car.km==='number'&&typeof car.fuel==='string'&&typeof car.family==='string'&&typeof car.price==='number'&&typeof car.city==='string'&&typeof car.rto==='string'&&(car.imageUrl==null||typeof car.imageUrl==='string');
}
function catalogueParams(url:string){
 const source=new URL(url,'http://localhost').searchParams;
 source.delete('page');source.set('limit','100');
 source.sort();
 return source;
}
export const getServerSideProps:GetServerSideProps<Props>=async({resolvedUrl})=>{
 const query=catalogueParams(resolvedUrl).toString();
 const [filters,results,recommendations]=await Promise.all([
   api<Filters>('/vehicle-filters'),api<Results>('/vehicles?'+query),
   query==='limit=100'?null:api<Results>('/vehicles?limit=100'),
 ]);
 return {props:{filters,results,recommendations,query}};
};
export default function Catalogue({filters:f,results,recommendations,query}:Props){
 const router=useRouter();
 const params=router.isReady?catalogueParams(router.asPath):new URLSearchParams(query);
 const encoded=params.toString();
 const [filteredResults,setList]=useState(results);
 const list=encoded===query?results:filteredResults;
 const [error,setError]=useState(''),[loading,setLoading]=useState(false),[brand,setBrand]=useState(''),[open,setOpen]=useState(false);
 const [alertPhone,setAlertPhone]=useState(''),[alertMessage,setAlertMessage]=useState('');
 const [recentCars,setRecentCars]=useState<CarouselCar[]>([]);
 const panel=useRef<HTMLElement>(null),openButton=useRef<HTMLButtonElement>(null);
 const searchQuery=params.get('q')||'';
 const [search,setSearch]=useState(searchQuery);
 useEffect(()=>{setSearch(searchQuery);},[searchQuery]);
 useEffect(()=>{try{const recent=JSON.parse(localStorage.getItem('nu-recent-cars')||'[]');if(Array.isArray(recent))setRecentCars(recent.filter(isCarouselCar));}catch{setRecentCars([]);}},[]);
 const offerStrip=useRef<HTMLDivElement>(null);
 useEffect(()=>{
   const strip=offerStrip.current;
   if(!strip)return;
   const autoplay=window.matchMedia('(max-width: 1024px) and (prefers-reduced-motion: no-preference)');
   let timer:number;
   let touching=false;
   function schedule(){
     window.clearTimeout(timer);
     if(!strip||!autoplay.matches||document.hidden||touching||strip.matches(':focus-visible'))return;
     timer=window.setTimeout(()=>{
       const max=strip.scrollWidth-strip.clientWidth;
       if(max<=1)return;
       const start=strip.firstElementChild!.getBoundingClientRect().left;
       const stops=Array.from(strip.children,card=>Math.min(max,card.getBoundingClientRect().left-start));
       const next=stops.find(left=>left>strip.scrollLeft+2)??0;
       strip.scrollTo({left:next,behavior:'smooth'});
       schedule();
     },3000);
   }
   function hold(){touching=true;window.clearTimeout(timer);}
   function release(){if(touching){touching=false;schedule();}}
   strip.addEventListener('pointerdown',hold);
   window.addEventListener('pointerup',release);
   window.addEventListener('pointercancel',release);
   for(const event of ['scroll','focus','blur'])strip.addEventListener(event,schedule);
   document.addEventListener('visibilitychange',schedule);
   autoplay.addEventListener('change',schedule);
   const resize=new ResizeObserver(schedule);
   resize.observe(strip);
   schedule();
   return ()=>{
     window.clearTimeout(timer);
     resize.disconnect();
     strip.removeEventListener('pointerdown',hold);
     window.removeEventListener('pointerup',release);
     window.removeEventListener('pointercancel',release);
     for(const event of ['scroll','focus','blur'])strip.removeEventListener(event,schedule);
     document.removeEventListener('visibilitychange',schedule);
     autoplay.removeEventListener('change',schedule);
   };
 },[]);
 useEffect(()=>{
   if(query===encoded){setError('');setLoading(false);return;}
   const controller=new AbortController();setLoading(true);setError('');
   api<Results>('/vehicles?'+encoded,{signal:controller.signal}).then(r=>{if(!controller.signal.aborted)setList(r);})
    .catch(e=>{if(!controller.signal.aborted)setError(e.message);})
    .finally(()=>{if(!controller.signal.aborted)setLoading(false);});
   return ()=>controller.abort();
 },[encoded,query]);
 useEffect(()=>{
   if(!open)return;
   document.body.classList.add('filtering');panel.current?.querySelector('button')?.focus();
   const onSize=()=>{if(innerWidth>760)setOpen(false);};window.addEventListener('resize',onSize);
   return ()=>{document.body.classList.remove('filtering');window.removeEventListener('resize',onSize);openButton.current?.focus();};
 },[open]);
 function update(p:URLSearchParams){p.delete('page');p.sort();void router.push('/used-cars'+(p.size?'?'+p:''),undefined,{shallow:true,scroll:false});}
 function single(k:string,v:string){const p=new URLSearchParams(params);if(v)p.set(k,v);else p.delete(k);update(p);}
 function toggle(k:string,v:string){const p=new URLSearchParams(params);if(p.getAll(k).includes(v))p.delete(k,v);else p.append(k,v);update(p);}
 const labels=new Map<string,string>();
 function option(k:string,label:string,v=slug(label),radio=false){
   labels.set(k+':'+v,label);
   return <label key={k+v}><input type={radio?'radio':'checkbox'} name={k} value={v} checked={params.getAll(k).includes(v)} onChange={()=>radio?single(k,v):toggle(k,v)}/>{label}</label>;
 }
 const price=(key:string)=>Number(params.get(key)??(key==='maxPrice'?f.maxPrice:0));
 const [low,setLow]=useState(String(price('minPrice'))),[high,setHigh]=useState(String(price('maxPrice')));
 useEffect(()=>{setLow(String(price('minPrice')));setHigh(String(price('maxPrice')));},[encoded,f.maxPrice]);
 function applyPrice(key:string,v:string){const min=key==='minPrice'?0:price('minPrice'), max=key==='maxPrice'?f.maxPrice:price('maxPrice');
   const n=Math.min(max,Math.max(min,Math.round(Number(v||(key==='maxPrice'?f.maxPrice:0)))));
   if(key==='minPrice')setLow(String(n));else setHigh(String(n));
   if(n!==price(key))single(key,(key==='minPrice'?n===0:n===f.maxPrice)?'':String(n));
 }
 const chips=Array.from(params).filter(([k])=>k!=='sort'&&k!=='page'&&k!=='limit');
 const suggestionPool=(recommendations??results).items;
 const recentListings=recentCars.map(car=>{
   const listing=suggestionPool.find(item=>item.id===car.id);
   return {...car,imageUrl:listing?.imageUrl??car.imageUrl,biddingAmount:listing?.biddingAmount};
 });
 const suggested=suggestionPool.filter(car=>!list.items.some(current=>current.id===car.id)).slice(0,8);
 const focusFilter=(id:string)=>{
   if(window.matchMedia('(max-width:760px)').matches)setOpen(true);
   requestAnimationFrame(()=>{
     const el=document.getElementById(id);
     el?.setAttribute('open','');
     el?.scrollIntoView({behavior:'smooth',block:'center'});
   });
 };
 return <><Head><title>Browse used cars | NU by Nippon</title></Head><SiteHeader focusFilter={focusFilter}/><main className="catalogue-page"><nav aria-label="Breadcrumb"><Link href="/">Home</Link> / Used cars</nav><h1>Browse used cars</h1>
 <div className="layout"><aside ref={panel} className={open?'open':''} role={open?'dialog':undefined} aria-modal={open||undefined} aria-label="Vehicle filters" onKeyDown={e=>{if(!open)return;if(e.key==='Escape')setOpen(false);
 const buttons=panel.current!.querySelectorAll('button');if(e.key==='Tab'&&e.shiftKey&&document.activeElement===buttons[0]){e.preventDefault();buttons[buttons.length-1].focus();}else if(e.key==='Tab'&&!e.shiftKey&&document.activeElement===buttons[buttons.length-1]){e.preventDefault();buttons[0].focus();}}}>
 <div className="filter-title"><h2>Filters</h2><button onClick={()=>{setSearch('');const p=new URLSearchParams();if(params.has('sort'))p.set('sort',params.get('sort')!);update(p);}}>Reset</button><button className="mobile" onClick={()=>setOpen(false)}>Close</button></div>
 <details id="filter-price" open><summary>Price range</summary><div className="pair">{['minPrice','maxPrice'].map((key,i)=><label key={key}>{i?'Maximum':'Minimum'} (₹)<input type="number" min={0} max={f.maxPrice} value={i?high:low} onChange={e=>(i?setHigh:setLow)(e.target.value)} onBlur={e=>applyPrice(key,e.target.value)} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur();}}/></label>)}</div>
 <div className="slider">{['minPrice','maxPrice'].map((key,i)=><input key={key} aria-label={key} type="range" min={0} max={f.maxPrice} step={1} value={i?high:low} onChange={e=>(i?setHigh:setLow)(e.target.value)} onPointerUp={e=>applyPrice(key,e.currentTarget.value)} onKeyUp={e=>applyPrice(key,e.currentTarget.value)}/>)}</div></details>
 <details id="filter-brands" open><summary>Brands + models</summary><input type="search" aria-label="Find brand or model" placeholder="Find brand or model" value={brand} onChange={e=>setBrand(e.target.value)}/><div className="brands">{[f.topBrands,f.otherBrands].map((brands,i)=><section key={i}><h3>{i?'Other brands':'Top brands'}</h3>{brands.map(make=><div key={make} hidden={![make,...f.models[make]].join(' ').toLowerCase().includes(brand.toLowerCase())}>{option('make',make)}<div className="nested">{f.models[make].map(model=>option('model',model,slug(make+' '+model)))}</div></div>)}</section>)}</div></details>
 <details id="filter-year"><summary>Year</summary>{f.years.map(v=>option('year',v+' & above',String(v),true))}</details><details id="filter-km"><summary>Kilometres driven</summary>{f.distances.map(v=>option('maxKm',v.toLocaleString('en-IN')+' km or less',String(v),true))}</details>
 {Object.entries(f.groups).map(([k,[title,values]])=><details id={'filter-'+k} key={k}><summary>{title}</summary>{values.map(v=>option(k,v))}</details>)}
 <details id="filter-gear"><summary>Transmission</summary>{Object.entries(f.transmissions).map(([family,types])=><section key={family}>{option('gear',family)}<div className="nested">{types.map(v=>option('gear',v))}</div></section>)}<details><summary>Transmission guide</summary>{Object.entries(f.guides).map(([k,v])=><p key={k}>{k} · {v}</p>)}</details></details>
 <button className="mobile apply" onClick={()=>setOpen(false)}>Show matching cars</button></aside>
 <section className="catalogue-results" aria-label="Catalogue results"><div ref={offerStrip} className="offer-strip" role="region" aria-label="Vehicle offers" tabIndex={0}><article><small>Festive Drive Offer</small><strong>Up to ₹35,000 off</strong><span>On Nippon Assured cars</span></article><article><small>Zero downpayment</small><strong>ROI from 10.99%*</strong><span>Instant digital loan approval</span></article><article><small>Home test drive</small><strong>5-day money back</strong><span>1-year warranty included</span></article></div><div className="tools"><form onSubmit={e=>{e.preventDefault();single('q',search.trim());}}><input type="search" aria-label="Search year, make or model" placeholder="Search year, make or model" value={search} onChange={e=>setSearch(e.target.value)}/></form><button className="mobile" ref={openButton} onClick={()=>setOpen(true)}>Filters</button><select aria-label="Sort cars" value={params.get('sort')||''} onChange={e=>single('sort',e.target.value)}><option value="">Featured</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="km">Lowest kilometres</option><option value="year">Newest model year</option></select></div>
 <div className="chips">{chips.map(([k,v])=><button key={k+v} onClick={()=>{if(k==='q')setSearch('');toggle(k,v);}}>{labels.get(k+':'+v)||(k==='minPrice'?'From '+money(+v):k==='maxPrice'?'Up to '+money(+v):v)} ×</button>)}{!!chips.length&&<button onClick={()=>{setSearch('');const p=new URLSearchParams();if(params.has('sort'))p.set('sort',params.get('sort')!);update(p);}}>Clear all</button>}</div>
 <p id="count" role="status">{error|| (loading?'Updating results…':list.total?list.total+' matching demo '+(list.total===1?'car':'cars'):'No matching cars. Remove a filter to broaden your search.')}</p>
 {!error&&<Cards cars={list.items}/>}
 <section className="car-alert" aria-labelledby="car-alert-title"><div className="alert-intro"><img className="alert-illustration" src="/assets/images/car-alert-illustration.webp" alt=""/><h2 id="car-alert-title">Do you wish to set up an alert?</h2></div><div className="alert-form-area"><form className="alert-form" onSubmit={e=>{e.preventDefault();setAlertMessage('Alert sign-up is coming soon.');}}><label className="visually-hidden" htmlFor="alert-phone">Enter your mobile number</label><input id="alert-phone" type="tel" autoComplete="tel" inputMode="tel" pattern="[0-9+() -]{8,16}" required placeholder="Enter your mobile number" value={alertPhone} onChange={e=>{setAlertPhone(e.target.value);setAlertMessage('');}}/><button type="submit">Notify me</button></form><p className="alert-description">We’ll notify you when similar cars are added to our inventory.</p><p className="alert-consent">By continuing, you agree to NU by Nippon’s <Link href="/#terms">Terms</Link> and <Link href="/#privacy">Privacy Policy</Link>.</p>{alertMessage&&<p className="alert-feedback" role="status">{alertMessage}</p>}</div></section>
 </section></div>
 <NuBenefits/>
 <CarCarousel title="You Might Like" cars={suggested.length?suggested:suggestionPool.slice(0,8)}/>{recentCars.length>0&&<CarCarousel title="Recently Viewed Cars" cars={recentListings}/>}
 <section className="catalogue-stories" aria-labelledby="catalogue-stories-title">
  <div className="catalogue-section-intro"><h2 id="catalogue-stories-title">Trusted by 18,000+ car buyers</h2><p>Real ownership stories from drivers across Bengaluru, Mumbai, and Delhi NCR.</p></div>
  <div className="catalogue-story-grid" role="region" aria-label="Customer stories" tabIndex={0}>
   {[
    ['/assets/images/nu_smile/nu_smile1.webp','Rohan Kulkarni','Bengaluru · 2022 Hyundai Creta','The honest inspection made choosing my Creta easy.'],
    ['/assets/images/nu_smile/nu-smile2.webp','Meera Nair','Mumbai · 2021 Honda City','Fixed pricing and doorstep delivery made the whole experience stress-free.'],
    ['/assets/images/nu_smile/nu_smile3.webp','Siddharth Verma','Gurugram · 2022 Tata Nexon','The warranty and money-back promise gave my family confidence.'],
   ].map(([image,name,details,quote])=><article className="catalogue-story" key={name}><img src={image} alt={`Happy NU customer, ${name}`} loading="lazy" decoding="async"/><div><h3>{name}</h3><small>{details}</small><p>“{quote}”</p></div></article>)}
  </div>
  <div className="catalogue-faq" aria-labelledby="catalogue-faq-title"><div className="catalogue-section-intro"><h2 id="catalogue-faq-title">Frequently asked questions</h2><p>What to know before choosing a Nippon-certified car.</p></div><div className="catalogue-faq-list">
   {[
    ['What does the Nippon inspection cover?','Each car is checked across 200+ points, including mechanical and structural condition, flood damage, and odometer history.'],
    ['Can I test drive a car before buying?','Yes. Book a doorstep test drive and try the car on your own roads, or visit a NU Hub.'],
    ['What warranty and return cover comes with a car?','NU listings include a 1-year warranty and a 5-day money-back return, as described in the vehicle listing.'],
    ['Are the listed prices fixed?','The page describes NU pricing as fixed and transparent, with no haggling or hidden fees. Free RC transfer is included.'],
    ['Can I see the inspection report before I decide?','Yes. Each listing includes Nippon inspection information, and you can review the car’s report while comparing verified cars.'],
    ['Is RC transfer included with the car?','Free RC transfer is included, with NU handling the transfer process.'],
    ['Can I get help with a car loan?','The buying process includes loan support with instant approval, subject to eligibility and lender terms.'],
    ['Where can I test drive a NU car?','Book a doorstep test drive or visit a NU Hub in your city.'],
   ].map(([question,answer])=><details key={question}><summary>{question}<span aria-hidden="true">⌄</span></summary><p>{answer}</p></details>)}
  </div></div>
 </section></main><SiteFooter/></>;
}
