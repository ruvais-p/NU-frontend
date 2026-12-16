import {CertifiedBadge} from "./CertifiedBadge";
import {MapPin, Sparkles} from 'lucide-react';
import {useEffect,useRef} from 'react';
import {Car,money} from '../catalogue/api';
import {BidButton} from './VehicleRequest';
import {SaveButton} from './Wishlist';
export type CarouselCar=Pick<Car,'id'|'year'|'make'|'model'|'variant'|'km'|'fuel'|'family'|'price'|'city'|'rto'|'imageUrl'|'biddingAmount'> & {status?:string};
function CardPhoto({car}:{car:CarouselCar}) {
 return car.imageUrl ? <img key={car.imageUrl} src={car.imageUrl} alt="" onError={event=>{event.currentTarget.style.visibility='hidden';}}/> : null;
}
export function Cards({cars}:{cars:Car[]}) {
 return <div className="inventory">{cars.map(car=>{
   const discount=car.originalPrice&&car.originalPrice>car.price?car.originalPrice-car.price:0;
   const emi=Math.round(car.price*.8*(9.5/1200)/(1-Math.pow(1+9.5/1200,-60)));
   const reason=car.reasons?.[0]?.[0]||'200-point inspection';
   return <article className="car-card" key={car.id}>
     <a className="card-hit-area" href={'/cars/'+car.id} aria-label={'View '+car.year+' '+car.make+' '+car.model+' '+car.variant}/>
     <div className="photo">
       <CardPhoto car={car}/>
       <div className="photo-actions">
         <CertifiedBadge/>
         <BidButton car={car}/>
       </div>
       {["Booked","Sold"].includes(car.status)?<span className="discount-badge">{car.status}</span>:discount>0&&<span className="discount-badge">{money(discount)} <b aria-hidden="true">↓</b></span>}
       <SaveButton id={car.id} label={car.year+' '+car.make+' '+car.model}/>
     </div>
     <div className="spec">
       <div className="listing-title">
         <h2>{car.year} {car.make} {car.model}</h2>
         <div className="listing-prices">
             <strong>{(car.price/100000).toFixed(2)} Lakh</strong>
             {discount>0 && <del>{(car.originalPrice!/100000).toFixed(2)} Lakh</del>}
         </div>
       </div>
       <div className="listing-subtitle"><span>{car.variant}</span><span>EMI ₹{emi.toLocaleString('en-IN')}/m*</span></div>
       <div className="card-tags"><span>{Math.round(car.km/1000)}K km</span><span>{car.fuel}</span><span>{car.gear}</span><span>{car.rto}</span></div>
       <div className="listing-location"><span className="hub-label"><MapPin size="1em" className="inline" aria-hidden="true"/> HUB</span><span>{car.hub||car.city}</span></div>
       <footer><Sparkles size="1em" className="text-nu-red shrink-0" aria-hidden="true"/>{reason}{(car.reasons?.length||0)>1&&<span className="reason-count">+{(car.reasons?.length||1)-1} more reason{(car.reasons?.length||0)>2?'s':''} to buy</span>}</footer>
     </div>
   </article>
 })}</div>;
}
export function CarCarousel({title,cars}:{title:string;cars:CarouselCar[]}){
 const track=useRef<HTMLDivElement>(null);
 if(!cars.length)return null;
 const move=(direction:number)=>{
   const row=track.current;
   const card=row?.firstElementChild;
   if(!row||!card)return;
   const step=card.getBoundingClientRect().width+parseFloat(getComputedStyle(row).columnGap);
   row.scrollBy({left:direction*step,behavior:'smooth'});
 };
 return <section className="car-carousel" aria-label={title}><div className="carousel-heading"><h2>{title}</h2><div><button type="button" aria-label={'Previous '+title} onClick={()=>move(-1)}>‹</button><button type="button" aria-label={'Next '+title} onClick={()=>move(1)}>›</button></div></div><div className="carousel-track" ref={track}>{cars.map(c=><article className="carousel-card" key={c.id}><a className="card-hit-area" href={'/cars/'+c.id} aria-label={'View '+c.year+' '+c.make+' '+c.model+' '+c.variant}/><div className="carousel-photo"><CardPhoto car={c}/><CertifiedBadge/><div className="photo-actions"><BidButton car={c}/></div></div><SaveButton id={c.id} label={c.year+' '+c.make+' '+c.model}/><div className="carousel-info"><h3 className="carousel-name">{c.year} {c.make} {c.model} {c.variant}</h3><div className="carousel-tags"><span>{Math.round(c.km/1000)}K km</span><span>{c.fuel}</span><span>{c.family}</span></div><strong>{money(c.price)}</strong><small>{c.city} · {c.rto}{c.status&&["Sold","Booked"].includes(c.status)?" · "+c.status:""}</small></div></article>)}</div></section>;
}
export function RecentTracker({car}:{car:Car}){useEffect(()=>{try{const saved=JSON.parse(localStorage.getItem('nu-recent-cars')||'[]');const recent=Array.isArray(saved)?saved.filter((v):v is CarouselCar=>v&&typeof v==='object'&&typeof v.id==='string'):[];const imageUrl=car.imageUrl;const compact:CarouselCar={id:car.id,year:car.year,make:car.make,model:car.model,variant:car.variant,km:car.km,fuel:car.fuel,family:car.family,price:car.price,city:car.city,rto:car.rto,imageUrl};localStorage.setItem('nu-recent-cars',JSON.stringify([compact,...recent.filter(v=>v.id!==car.id)].slice(0,12)));}catch{}},[car]);return null;}
