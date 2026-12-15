import {
  Armchair, BatteryCharging, BatteryFull, Calendar, CalendarCheck, CalendarDays, Car as CarIcon,
  CarFront, CircleCheck, ClipboardCheck, Cog, Disc3, Fan, FileText, Fuel, Gauge, History, House,
  IndianRupee, Luggage, MapPin, MoveVertical, Palette, PanelsTopLeft, Power, Radio, RefreshCw,
  Rotate3d, Settings, Settings2, Shield, ShieldCheck, SlidersHorizontal, Smartphone, Sparkles,
  Star, User, Wind, Wrench, type LucideIcon
} from 'lucide-react';
import {SiteFooter} from "../../components/SiteFooter";
import {VehicleGallery} from "../../components/VehicleGallery";
import {SiteHeader} from '../../components/SiteHeader';
import {useState} from 'react';

import Head from 'next/head';
import type {GetServerSideProps} from 'next';
import {api,ApiError,Car,money} from '../../catalogue/api';
import {Cards,RecentTracker} from '../../components/Cards';
import {BidButton,useVehicleRequest} from '../../components/VehicleRequest';
import {SaveButton} from '../../components/Wishlist';
export const getServerSideProps:GetServerSideProps=async({params})=>{
 try{return {props:{car:await api<Car>('/vehicles/'+encodeURIComponent(String(params?.id)))}};}
 catch(e){if(e instanceof ApiError&&e.status===404)return {notFound:true};throw e;}
};
type Profile = {
 assured?:boolean;originalPrice?:number;token?:number;hub?:string;
 gallery?:{caption:string;src:string}[];reasons?:string[][];overview?:Record<string,string>;specs?:Record<string,string>;
 benefits?:string[];plans?:string[];
 report?:{score:number;date:string;integrity:string[];systems:string[][];checks:Record<string,string>};
};
type Listing=Car & {detail:Profile;similar:Car[]};
const icons: Record<string, LucideIcon> = {
  'pre-fitted upgrades': Sparkles, 'fresh michelin tyres': Disc3, 'verified service history': History,
  'make year': CalendarDays, 'km driven': Gauge, fuel: Fuel, transmission: Settings, owner: User,
  rto: MapPin, registration: CalendarCheck, insurance: Shield, validity: Calendar,
  mileage: Gauge, 'ground clearance': MoveVertical, 'boot space': Luggage, displacement: Cog,
  'body type': CarIcon, seats: Armchair, colour: Palette,
  'wireless phone charging': BatteryCharging, 'air quality filter': Wind,
  'apple carplay / android auto': Smartphone, 'parking sensors': Radio,
  '360 degree view camera': Rotate3d, 'push start': Power, 'adjustable seat height': Armchair,
  'power windows': PanelsTopLeft, 'core systems': Settings2, 'supporting systems': BatteryFull,
  'interiors & ac': Fan, 'exteriors & lights': CarFront, 'wear & tear': Disc3,
  '200-point inspection': ClipboardCheck, '5-day money-back guarantee': RefreshCw,
  '1-year warranty': ShieldCheck, 'fixed price assurance': IndianRupee,
  'free rc transfer': FileText, 'doorstep test drive': House
};

function VehicleIcon({label}: {label: string}) {
  const Icon = icons[label.toLowerCase().replace(/\s+/g, ' ').trim()] ?? CircleCheck;
  return <Icon className="vehicle-icon" aria-hidden="true"/>;
}

function Facts({values}:{values:Record<string,string|number>}){return <dl className="facts">{Object.entries(values).map(([label,value])=><div key={label}><dt><VehicleIcon label={label}/>{label}</dt><dd>{value}</dd></div>)}</dl>}
export default function Detail({car}:{car:Listing}){return <ListingPage key={car.id} car={car}/>}
function ListingPage({car:c}:{car:Listing}){
 const d=c.detail||{}, report=d.report;
 const title=[c.year,c.make,c.model,c.variant].join(' ');
 const photos=d.gallery?.length?d.gallery:[{caption:'Vehicle image',src:'/assets/images/test_car.avif'}];
 const [tab,setTab]=useState('Overview');
 const [loan,setLoan]=useState(Math.round(c.price*.8)),[months,setMonths]=useState(60),[rate,setRate]=useState(9.5);
 const monthly=rate/1200,emi=Math.round(loan*monthly/(1-Math.pow(1+monthly,-months)));
 const openRequest=useVehicleRequest();
 const [loanForm,setLoanForm]=useState(false),[phone,setPhone]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false);
 const tabs=['Overview',...(report?['Report']:[]),...(d.benefits?['Benefits']:[]),'Specs','Finance'];
 const controls=[{label:'Loan amount',value:loan,min:0,max:c.price,step:1,set:setLoan,display:money(loan)},{label:'Duration of loan',value:months,min:12,max:84,step:6,set:setMonths,display:months+' months'},{label:'Annual interest rate',value:rate,min:8.5,max:15,step:.25,set:setRate,display:rate+'%'}];
 return <><Head><title>{`${title} | NU by Nippon`}</title></Head><RecentTracker car={c}/><SiteHeader/><div className="vd">
 <div className="crumb"><div><nav><a href="/">Home</a> / <a href="/used-cars">Used cars in {c.city}</a> / {c.make} / <b>{title}</b></nav><small>Stock ID · {c.id}</small></div></div>
 <main><div className="vd-layout"><VehicleGallery photos={photos} title={title} assured={d.assured}/>
 <aside className="panel booking" id="booking"><div className="offer">{d.originalPrice?'Festive Drive Offer · '+money(d.originalPrice-c.price)+' off':'Vehicle availability'} <span>{c.status}</span></div><div className="booking-body"><header><h1>{title}</h1><SaveButton id={c.id} label={title}/></header><p>{c.km.toLocaleString('en-IN')} km · {c.fuel} · {c.family} · {['1st','2nd','3rd'][c.owner-1]||c.owner+'th'} owner</p><div className="hub"><small>Visit this hub</small><b>{d.hub||c.city}</b></div><div className="booking-price">{d.assured&&<b className="assured">Nippon Assured</b>}<h2 className="price">₹{(c.price/100000).toFixed(2)} Lakh</h2>{d.originalPrice&&<del>{money(d.originalPrice)}</del>}</div><div className="inset emi-row"><div><small>Estimated EMI</small><b>{money(emi)} / mo</b></div><a href="#finance">Calculate EMI</a></div>
 <BidButton car={c}/>
 {(["Booking", "Test drive"] as const).map(kind => (
   <button key={kind} type="button" aria-haspopup="dialog" disabled={busy || c.status !== "In stock"}
     className={kind === "Booking" ? "cta dark" : "cta"}
     onClick={event => {
       setLoanForm(false);
       setNotice("");
       openRequest({ kind, id: c.id, title, trigger: event.currentTarget });
     }}>
     {kind === "Booking" ? "BOOK NOW" : "FREE TEST DRIVE"}
     {kind === "Booking" && !!d.token && <small>Refundable {money(d.token)} token</small>}
   </button>
 ))}
 {loanForm && <form className="enquiry" onSubmit={async event => {
   event.preventDefault();
   setBusy(true);
   try {
     await api('/vehicles/'+c.id+'/enquiries', {method:'POST',body:JSON.stringify({kind:'Loan eligibility',phone})});
     setNotice('Loan eligibility request received.');
     setLoanForm(false);
   } catch(error) {
     setNotice(error instanceof Error ? error.message : 'Please try again.');
   } finally { setBusy(false); }
 }}>
   <label>Loan eligibility · Mobile number<input type="tel" required pattern="[0-9]{10}" placeholder="10-digit mobile number" value={phone} onChange={event=>setPhone(event.target.value)}/></label>
   <button disabled={busy}>Request callback</button>
 </form>}
 <div className="share">
  <span className="share-label">Share with a friend</span>
  <div className="share-actions">
   <button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(location.href);setNotice('Link copied.')}catch{setNotice(location.href)}}}>
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
     <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.08-7.08l-1.72 1.72M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.08 7.08l1.72-1.72"/>
    </svg>
    Copy link
   </button>
   <button type="button" onClick={()=>window.open('https://wa.me/?text='+encodeURIComponent(title+' '+location.href),'_blank','noopener')}>
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="#128C4A">
     <path fillRule="evenodd" d="M12 1a11 11 0 1 1-5.24 20.67L1 23l1.5-5.46A11 11 0 0 1 12 1Zm0 2a9 9 0 0 0-7.36 14.18l-.84 3.08 3.23-.77A9 9 0 1 0 12 3Z"/>
     <path d="M8.5 6.8c.3 0 .5.1.65.45l1.06 2.52c.12.3.06.53-.12.76l-.85 1.04c-.15.18-.13.33-.02.52a9 9 0 0 0 3.96 3.43c.23.1.4.08.56-.12l1.18-1.44c.18-.23.4-.26.68-.15l2.47 1.17c.3.15.37.26.33.62-.16 1.65-1.61 2.63-3.18 2.5-3.58-.32-8.96-5.09-8.96-8.46 0-1.2.6-2.12 1.27-2.64.2-.15.46-.2.97-.2Z"/>
    </svg>
    WhatsApp
   </button>
  </div>
 </div>{notice&&<small role="status">{notice}</small>}</div></aside>
 <div className="vd-content">{d.reasons&&<section className="panel"><h2>Reasons to buy this car</h2><div className="tiles">{d.reasons.map(([name,desc])=><article key={name}><VehicleIcon label={name}/><b>{name}</b><p>{desc}</p></article>)}</div></section>}
 <nav className="section-nav">{tabs.map(t=><a className={tab===t?'selected':''} key={t} href={'#'+t.toLowerCase()} onClick={()=>setTab(t)}>{t==='Benefits'?'NU benefits':t==='Specs'?'Features & specs':t}</a>)}</nav>
 <section className="panel" id="overview"><h2>Car Overview</h2><Facts values={{'Make year':c.year,'Km driven':c.km.toLocaleString('en-IN'),Fuel:c.fuel,Transmission:c.gear,Owner:c.owner,RTO:c.rto,...d.overview}}/></section>
 {report&&<section className="panel" id="report"><strong className="score"><Star className="vehicle-icon" aria-hidden="true"/>{report.score} / 10</strong><h2><ClipboardCheck className="vehicle-icon" aria-hidden="true"/> Quality Report</h2><p>200-point Nippon inspection · {report.date}</p><div className="chips">{report.integrity.map(x=><span key={x}><CircleCheck className="vehicle-icon" aria-hidden="true"/>{x}</span>)}</div><div className="tiles">{report.systems.map(([name,score,desc])=><article key={name}><strong className="score">{score}</strong><b><VehicleIcon label={name}/>{name}</b><p>{desc}</p></article>)}</div><details><summary><FileText className="vehicle-icon" aria-hidden="true"/> View full inspection report</summary><Facts values={report.checks}/></details></section>}
 {d.benefits&&<section className="panel" id="benefits"><h2><ShieldCheck className="vehicle-icon" aria-hidden="true"/> NU by Nippon Benefits</h2><div className="tiles benefits-grid">{d.benefits.map(x=><article key={x}><VehicleIcon label={x}/><b>{x}</b></article>)}</div><h3>Included & optional protection plans</h3><div className="plan-list">{d.plans?.map(x=><span key={x}><CircleCheck className="vehicle-icon" aria-hidden="true"/>{x}</span>)}</div><div className="offer"><Wrench className="vehicle-icon" aria-hidden="true"/> 1-Year Complete Maintenance Package</div></section>}
 <section className="panel" id="specs"><h2><SlidersHorizontal className="vehicle-icon" aria-hidden="true"/> Car Specifications & Features</h2><Facts values={{...d.specs,'Body type':c.bodyType,Seats:c.seats,Colour:c.color}}/><ul className="equipment-list">{c.equipment.map(x=><li key={x}><VehicleIcon label={x}/>{x}</li>)}</ul></section>
 <section className="panel" id="finance"><h2>EMI Calculator</h2><div className="finance"><div>{controls.map(k=><label key={k.label}>{k.label}<b>{k.display}</b><input type="range" min={k.min} max={k.max} step={k.step} value={k.value} onChange={e=>k.set(Number(e.target.value))}/></label>)}</div><div className="inset"><small>Estimated monthly EMI</small><strong>{money(emi)}</strong><Facts values={{'Down payment':money(c.price-loan),'Total interest':money(emi*months-loan),'Total payable':money(emi*months)}}/><a href="#booking" onClick={()=>{setLoanForm(true);setNotice('')}}>Check loan eligibility →</a></div></div></section>
 </div></div>
 <div className="vd-lower">
 {!!c.similar?.length&&<section className="catalogue-page vd-similar"><div className="similar-heading"><h2>Similar cars</h2><a href="/used-cars">View all cars →</a></div><Cards cars={c.similar}/></section>}
 <section><h2>NU Customer Love Stories</h2><div className="stories">{[['nu_smile1.webp','Hyundai Creta','“The 200-point report gave us peace of mind.”','Arjun & Meera'],['nu-smile2.avif','Honda City','“Zero bargaining, doorstep test drive.”','Rohan'],['nu_smile3.jpeg','Tata Nexon','“Felt like buying a brand-new car.”','Priya']].map(([img,model,quote,name])=><article key={img} style={{backgroundImage:'linear-gradient(transparent,#111e), url(/assets/images/nu_smile/'+img+')'}}><small>{model}</small><b>{quote}</b><small>{name}</small></article>)}</div></section>
 <section className="panel"><h2>Frequently Asked Questions</h2>{[['How do I book a test drive?','Select Free Test Drive, verify your mobile number if prompted, and confirm your request. Our team will call to arrange a time.'],['Can I estimate my monthly payments?','Adjust the loan amount, duration and interest rate in the EMI calculator.'],['Where can I see this car?',d.hub||c.city]].map(([q,a],i)=><details key={q} open={i===0}><summary>{q}</summary><p>{a}</p></details>)}</section></div></main></div><SiteFooter/></>;
}
