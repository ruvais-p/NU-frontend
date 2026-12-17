import Link from "next/link";
import {useRouter} from 'next/router';
import {useEffect,useRef,useState, type MouseEvent as ReactMouseEvent} from 'react';
import {UserRound} from 'lucide-react';
import {slug} from '../catalogue/api';
import {PhoneVerification} from './PhoneVerification';
import {useWishlist} from './Wishlist';

const contactDigits = '918606086065';
const contactNumber = '+91 ' + contactDigits.slice(2);
const navigation = {
  "Sell car": [],
  More: [
    ["Browse all cars", "/used-cars"],
    ["How buying works", "/#how-it-works"],
    ["NU Benefits", "/#nu-benefits"],
    ["Nippon verification", "/#nippon-verification"],
  ],
};
const years=[2024,2022,2020,2018,2016,2014,2012,2010], distances=[30000,50000,75000,100000,125000,150000];
const models={Hyundai:['Creta','Grand i10'],Honda:['City'],'Maruti Suzuki':['Baleno','Ertiga'],Tata:['Nexon','Nexon EV'],Renault:['Kwid'],Toyota:['Innova Hycross'],Kia:['Sonet'],Volkswagen:['Virtus']};
const explore = {
  "Price Range": ["Under ₹3 lakh", "₹3–4 lakh", "₹4–5 lakh", "₹5–6 lakh", "₹6–8 lakh", "₹8–10 lakh", "Above ₹10 lakh"],
  "Make and Model": [],
  Year: years.map(y => y+" & above"),
  Fuel: ["Petrol","Diesel","CNG","Electric","Hybrid"],
  "KM Driven": distances.map(k => k.toLocaleString("en-IN")+" km or less"),
  "Body Type": ["SUV","Sedan","Hatchback","MUV"],
  Transmission: ["Automatic","Manual"]
};
function catalogueLink(label:string, value:string) {
  const p=new URLSearchParams();
  if(label==="Price Range"){
    const ns=value.match(/\d+/g)!.map(n=>Number(n)*100000);
    if(value.startsWith("Under"))p.set("maxPrice",String(ns[0]-1));
    else if(value.startsWith("Above"))p.set("minPrice",String(ns[0]+1));
    else {p.set("minPrice",String(ns[0]));p.set("maxPrice",String(ns[1]));}
  } else if(label==="Year")p.set("year",value.slice(0,4));
  else if(label==="KM Driven")p.set("maxKm",value.split(" ")[0].replaceAll(",",""));
  else {const keys:Record<string,string>={"Make and Model":"model","Body Type":"bodyType",Fuel:"fuel",Transmission:"gear"};p.set(keys[label],slug(value));}
  return "/used-cars?"+p;
}

const filterIds:Record<string,string> = {'Price Range':'filter-price','Make and Model':'filter-brands',Year:'filter-year',Fuel:'filter-fuel','KM Driven':'filter-km','Body Type':'filter-bodyType',Transmission:'filter-gear'};
function HeaderIcon({name}:{name:'search'|'menu'|'favorite'}){
 const paths={search:'M21 21l-5-5 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',menu:'M3 6h18 M3 12h18 M3 18h18',favorite:'M12 21 3.8 13C-2 6 6 .1 12 7c6-6.9 14-.9 8.2 6Z'};
 return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>;
}
export function SiteHeader({focusFilter}:{focusFilter?:(id:string)=>void}){
 const router=useRouter();
 const root=useRef<HTMLElement>(null),input=useRef<HTMLInputElement>(null);
 const {status} = useWishlist();
 const [signIn, setSignIn] = useState(false);
 function handleCustomerLink(event: ReactMouseEvent<HTMLAnchorElement>) {
   if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
   const {pathname} = event.currentTarget;
   if (status === 'guest' && pathname === '/account') {
     event.preventDefault();
     setSignIn(true);
   } else if (status === 'signedIn' && pathname === window.location.pathname) {
     event.preventDefault();
   }
 }
 const contactDialog = useRef<HTMLDialogElement>(null);
 function contactButton(className:string, text=contactNumber) {
   return <button type="button" className={className} aria-haspopup="dialog" aria-controls="nu-contact" onClick={()=>contactDialog.current?.showModal()}>{text}</button>;
 }
 function menuLinks(label:string, links:string[][]) {
   return label === 'Sell car' ? contactButton('text-left', 'Contact NU about selling your car') : links.map(([text, href]) => <Link key={text} href={href}>{text}</Link>);
 }
 const [searchOpen,setSearchOpen]=useState(false);
 useEffect(()=>{if(searchOpen)input.current?.focus()},[searchOpen]);
 useEffect(()=>{
   const header=root.current!;
   function position(){
     const menu=header.querySelector('.explore-menu[open]');
     const panel=menu?.querySelector<HTMLElement>('.explore-panel');
     if(!menu||!panel)return;
     const top=header.getBoundingClientRect().bottom;
     panel.style.top=top+'px';
     panel.style.left=Math.max(12,Math.min(menu.getBoundingClientRect().left-12,document.documentElement.clientWidth-panel.offsetWidth-12))+'px';
     panel.style.maxHeight=Math.max(80,window.innerHeight-top-12)+'px';
   }
   function close(event:MouseEvent){
     if(event.target instanceof Element&&(!event.target.closest('.nu-header details')||event.target.closest('a')))
       header.querySelectorAll<HTMLDetailsElement>('details[open]').forEach(menu=>menu.open=false);
   }
   function escape(event:KeyboardEvent){
     if(event.key!=='Escape'||!(event.target instanceof Element))return;
     const menu=event.target.closest<HTMLDetailsElement>('details[open]');
     if(menu){menu.open=false;menu.querySelector('summary')?.focus()}
   }
   header.addEventListener('toggle',position,true);
   header.addEventListener('scroll',position,true);
   window.addEventListener('resize',position);
   document.addEventListener('click',close);
   header.addEventListener('keydown',escape);
   return ()=>{
     header.removeEventListener('toggle',position,true);
     header.removeEventListener('scroll',position,true);
     window.removeEventListener('resize',position);
     document.removeEventListener('click',close);
     header.removeEventListener('keydown',escape);
   };
 },[]);
 return (    <header ref={root} className={"sticky top-0 z-40 nu-header font-body antialiased"+(searchOpen?" mobile-search-open":"")}>
      {/* Top Row */}
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-1 pb-3 nu-header-main md:h-20 md:flex md:justify-between md:gap-gutter-md md:pb-0">
        <div className="col-start-1 row-start-1 flex min-h-14 min-w-0 items-center gap-1 md:gap-gutter-md">
          <Link href="/" className="flex items-center shrink-0 rounded bg-white px-1.5 py-1" aria-label="NU by Nippon Home">
            <img src="/assets/images/nu-by-nippon.webp" width="528" height="265" alt="NU by Nippon" className="h-8 md:h-9 w-auto object-contain"/>
          </Link>

          {/* City Pill */}
          <select onChange={e=>void router.push("/used-cars?city="+slug(e.target.value))} aria-label="City" className="hidden md:block text-black rounded-full border-light-outline-variant py-2 pl-2 pr-7 text-label-md md:pl-4">
            {["Bengaluru", "Mumbai", "Delhi NCR", "Hyderabad", "Pune", "Chennai","Kochi"].map(city => <option key={city}>{city}</option>)}
          </select>


        </div>

          {/* Header Search Pill */}
          <form action="/used-cars" role="search" id="car-search" onSubmit={event=>{
            event.preventDefault();
            void router.push({pathname:'/used-cars',query:{q:input.current?.value??''}});
          }} className="mobile-search col-span-2 row-start-2 min-w-0 flex items-center flex-1 md:max-w-xs px-3.5 py-2 rounded-full bg-white border border-light-outline-variant focus-within:border-black">
            <HeaderIcon name="search"/>
            <input name="q" ref={input} type="search" aria-label="Search cars by year, make, or model" placeholder="Search by year, make or model" className="w-full border-0 bg-transparent p-0 font-body text-body-md text-black placeholder:text-black focus:ring-0"/>
          </form>
        <div className="col-start-2 row-start-1 justify-self-end flex items-center gap-gutter-sm md:gap-gutter-lg shrink-0">
          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-gutter-lg">
            {Object.entries(navigation).map(([label, links]) => (
              <details key={label} name="header-menu" className="relative">
                <summary className="cursor-pointer list-none text-label-lg">{label}<i className="header-chevron" aria-hidden="true"/></summary>
                <div className="header-panel">
                  {menuLinks(label, links)}
                </div>
              </details>
            ))}
          </nav>

          <div className="header-actions flex items-center md:gap-gutter-md">
            <button type="button" className="mobile-search-toggle flex md:hidden w-11 h-11 items-center justify-center" aria-controls="car-search" onClick={()=>setSearchOpen(!searchOpen)} aria-label={searchOpen?"Close search":"Open search"} aria-expanded={searchOpen}><HeaderIcon name="search"/></button>
            <Link href="/account" aria-label="Account" onClick={handleCustomerLink} className="flex min-h-11 flex-col items-center justify-center hover:text-nu-red">
              <UserRound size={20} strokeWidth={1.7} aria-hidden="true"/>
              <span className="hidden md:inline font-label text-label-sm">Account</span>
            </Link>
            <Link href="/wishlist" aria-label="Shortlisted cars" onClick={handleCustomerLink} className="flex min-h-11 flex-col items-center justify-center hover:text-nu-red">
              <HeaderIcon name="favorite"/>
              <span className="hidden md:inline font-label text-label-sm" data-design-text-token="label-sm">Shortlisted</span>
            </Link>


            <details name="header-menu" className="relative lg:hidden">
              <summary aria-label="Navigation menu" className="list-none cursor-pointer w-11 h-11 grid place-items-center border rounded"><HeaderIcon name="menu"/></summary>
              <nav aria-label="Mobile navigation" className="absolute right-0 z-10 w-44 grid gap-3 rounded border bg-white text-black p-4 shadow-md">
                {Object.entries(navigation).map(([label, links]) => (
                  <details key={label}>
                    <summary className="cursor-pointer">{label}</summary>
                    <div className="grid gap-2 pl-3 pt-2">{menuLinks(label, links)}</div>
                  </details>
                ))}
                {contactButton("md:hidden min-h-11 border-t pt-2 text-left font-semibold tabular-nums")}
              </nav>
            </details>

            <div className="hidden xl:flex flex-col items-start pl-gutter-sm border-l border-light-outline-variant">
              <span className="font-label text-label-sm" data-design-text-token="label-sm">Contact us</span>
              {contactButton("font-body text-title-md tabular-nums")}
            </div>
          </div>
        </div>
      </div>

      {/* Second Row: Explore By Sub-Nav */}
      <div className="nu-explore border-t border-white/15">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin h-10 md:h-11 flex items-center justify-start lg:justify-center gap-gutter-md md:gap-gutter-xl overflow-x-auto">
          <span className="font-label text-label-md shrink-0" data-design-text-token="label-md">Explore By</span>
          {Object.entries(explore).map(([label, choices]) => (
            <details key={label} name="header-menu" data-category={label} className="explore-menu shrink-0">
              <summary onClick={event=>{if(focusFilter){event.preventDefault();focusFilter(filterIds[label]);}}}><span>{label}</span><i aria-hidden="true"></i></summary>
              <div className={"header-panel explore-panel "+(label==="Make and Model"?"model-panel":"")}>
                {label === "Make and Model" ? Object.entries(models).map(([make, cars]) => (
                  <section key={make}>
                    <h3>{make}</h3>
                    {cars.map(car => <Link key={car} href={catalogueLink(label,make+" "+car)}>{car}</Link>)}
                  </section>
                )) : choices.map(choice => <Link key={choice} href={catalogueLink(label,choice)}>{choice}</Link>)}
              </div>
            </details>
          ))}
        </div>
      </div>
      {signIn && <PhoneVerification purpose="account" onCancel={() => setSignIn(false)}
        onVerified={async () => {await router.push('/account');setSignIn(false);}}/>}
      <dialog id="nu-contact" ref={contactDialog} className="nu-contact-dialog" aria-labelledby="nu-contact-title">
        <img className="nu-contact-image" src="/assets/images/nu-contact.webp" width="1536" height="1024" loading="lazy" alt=""/>
        <div className="nu-contact-content">
        <h2 id="nu-contact-title">Contact NU by Nippon</h2>
        <p>Call or message our team at <strong className="whitespace-nowrap">{contactNumber}</strong>.</p>
        <a href={'tel:+' + contactDigits} onClick={()=>contactDialog.current?.close()}>Call directly</a>
        <a href={'https://wa.me/' + contactDigits} target="_blank" rel="noopener noreferrer" onClick={()=>contactDialog.current?.close()}>Chat on WhatsApp</a>
        <form method="dialog"><button>Cancel</button></form>
        </div>
      </dialog>
    </header>);
}
