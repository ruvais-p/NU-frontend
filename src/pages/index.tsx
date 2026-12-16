import {CertifiedBadge} from '../components/CertifiedBadge';
import {useState} from "react";
import {ArrowRight, BadgeCheck, ChevronDown, Eye, MapPin, PiggyBank, ShieldCheck, Sparkles, Tag} from "lucide-react";
import {SiteFooter} from "../components/SiteFooter";
import {SiteHeader} from "../components/SiteHeader";
import Head from "next/head";
import Script from "next/script";
import styles from "../styles/landing.module.css";
import {SaveButton} from "../components/Wishlist";
import {api, money, type Car} from "../catalogue/api";
import type {GetServerSideProps} from "next";


type FeaturedCar = Pick<Car, "id"|"year"|"make"|"model"|"variant"|"price"|"km"|"fuel"|"gear"|"rto"|"city"|"status"|"biddingAmount"> & {imageUrl?:string};
type BodyType = {type:string;count:number;cars:{id:string;year:number;make:string;model:string;variant:string;price:number;km:number;imageUrl:string|null}[]};
type HomeProps = {featured: FeaturedCar[];bodyTypes:BodyType[]};
export const getServerSideProps:GetServerSideProps<HomeProps>=async()=>{
  try {
    const [result,types]=await Promise.all([
      api<{items:HomeProps["featured"]}>("/featured-vehicles"),
      api<{items:BodyType[]}>("/vehicle-types"),
    ]);
    return {props:{featured:result.items,bodyTypes:types.items}};
  } catch {
    return {props:{featured:[],bodyTypes:[]}};
  }
};
export default function Home({featured = [],bodyTypes=[]}:HomeProps){
  const [selectedType,setSelectedType]=useState("Sedan");
  const selected=bodyTypes.find(item=>item.type===selectedType);
  return <><Head>
  <meta charSet="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>NU by Nippon — Buy Nippon Verified Used Cars | nubynippon</title>
  <meta name="description" content="Explore Nippon-verified used cars with 200+ point inspections, transparent fixed pricing, doorstep test drives, a 1-year warranty, and free RC transfer."/>
  <meta name="theme-color" content="#c41219"/>
  <link rel="canonical" href="https://nubynippon.com/"/>
  <link rel="preload" as="image" href="/assets/images/hero-landing.webp" fetchPriority="high"/>
  <meta property="og:type" content="website"/>
  <meta property="og:title" content="NU by Nippon — Nippon-verified used cars"/>
  <meta property="og:description" content="Find your next car with Nippon’s 200+ point inspection, transparent pricing, and warranty support."/>
  <meta property="og:url" content="https://nubynippon.com/"/>
</Head><div className={`${styles.page} bg-light-surface text-light-on-surface font-body antialiased`}>
  <div className="min-h-screen flex flex-col bg-light-surface" data-stitch-vh="min-h-[1024px]===min-h-screen">

    <SiteHeader/>
    <main className="flex-1">
      <section className={styles.hero} aria-label="NU by Nippon">
        <h1 data-hero-message>New smiles<br />start with NU</h1>
        <img className="landing-hero-image is-active" src="/assets/images/hero-landing.webp" fetchPriority="high" decoding="async" alt="Two smiling people reflected in a car’s rearview mirror" width="2172" height="724"/>
        <img className="landing-hero-image" src="/assets/images/hero2.webp" loading="eager" decoding="async" alt="Four friends sharing a happy moment through a car window" width="1920" height="640"/>
      </section>

      {/* The NU Process: 3 Steps with Custom Illustrations */}
      <section id="how-it-works" className="text-center bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-8 md:py-14">
          <div className="flex flex-col items-center gap-gutter-md mb-10">
            <div className="max-w-2xl">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface" data-design-text-token="headline-lg">How NU makes used feel brand new</h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1" data-design-text-token="body-md">Three transparent steps from rigorous Nippon inspection to your driveway—with zero hidden surprises.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {/* Step 1: 200+ Checkpoints */}
            <figure>
              <img src="/assets/images/nippon_certification.png" alt="Nippon technician inspecting a car beside a certification checklist" loading="lazy" decoding="async" className="w-full aspect-[3/2] object-contain"/>
              <figcaption className="mt-4 flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md text-light-primary" data-design-text-token="label-md">200+ Checkpoints</span>
                <h3 className="font-headline text-headline-sm text-light-on-surface" data-design-text-token="headline-sm">Nippon-certified inspection</h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty" data-design-text-token="body-md">Every car passes 200+ mechanical, structural, flood, and odometer checks before it ever earns the NU seal.</p>
              </figcaption>
            </figure>

            {/* Step 2: Test Drive */}
            <figure>
              <img src="/assets/images/test-drive.png" alt="Driver preparing for a test drive with a NU representative" loading="lazy" decoding="async" className="w-full aspect-[3/2] object-contain"/>
              <figcaption className="mt-4 flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md text-light-primary" data-design-text-token="label-md">Test Drive</span>
                <h3 className="font-headline text-headline-sm text-light-on-surface" data-design-text-token="headline-sm">Drive on your own roads</h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty" data-design-text-token="body-md">Book a free doorstep test drive or visit a NU Hub—take your time with zero dealer pressure or pushy sales talk.</p>
              </figcaption>
            </figure>

            {/* Step 3: Make Your New Car */}
            <figure>
              <img src="/assets/images/deliver.png" alt="Family driving home in a Nippon-certified car" loading="lazy" decoding="async" className="w-full aspect-[3/2] object-contain"/>
              <figcaption className="mt-4 flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md text-light-primary" data-design-text-token="label-md">Make Your New Car</span>
                <h3 className="font-headline text-headline-sm text-light-on-surface" data-design-text-token="headline-sm">Drive home worry-free</h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty" data-design-text-token="body-md">Lock in fixed transparent pricing with instant loan approval, free RC transfer, 1-year warranty, and 5-day money back.</p>
              </figcaption>
            </figure>
          </div>
          <a href="#featured-cars" className="mt-8 inline-flex items-center gap-gutter-xs rounded-full bg-light-primary px-6 py-3 font-label text-label-lg text-white transition-colors hover:bg-light-primary/90" data-design-text-token="label-lg">
            <span>Find your Nippon-verified car</span>
            <ArrowRight size="1em" className="text-title-md" aria-hidden="true"/>
          </a>
        </div>
      </section>

      {/* Featured Nippon Verified Cars */}
      <section id="featured-cars" className="bg-light-surface">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-8 md:py-section">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-8">
            <div>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface" data-design-text-token="headline-lg">Featured Nippon Verified cars</h2>
            </div>
            <a href="/used-cars" className="inline-flex items-center gap-2 text-light-primary font-label">
              Browse all cars <ArrowRight size="1em" aria-hidden="true"/>
            </a>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
            {featured.map(car => {
              const title = `${car.year} ${car.make} ${car.model} ${car.variant}`;
              return <article key={car.id} className="flex flex-col h-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
                <a href={"/cars/"+car.id} aria-label={"View "+title} className="group">
                  <div className="relative aspect-[4/3] bg-light-surface-container-low overflow-hidden">
                    {car.imageUrl && <img loading="lazy" decoding="async" src={car.imageUrl} alt="" onError={event => { event.currentTarget.style.visibility = "hidden"; }} className="w-full h-full object-contain p-1"/>}
                    <CertifiedBadge/>
                    <span className="absolute top-3 left-3 inline-flex items-center px-2.5 py-1 rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface-variant font-label text-label-sm">{car.status}</span>
                  </div>
                </a>
                <div className="flex flex-col flex-1 gap-3 p-4">
                  <div className="grid min-w-0 gap-1 text-left">
                    <h3 className="truncate text-left font-headline text-title-md text-light-on-surface">{car.year} {car.make} {car.model}</h3>
                    <strong className="shrink-0 font-body text-title-md text-light-on-surface tabular-nums">{money(car.price)}</strong>
                  </div>
                  <div className="flex justify-between gap-2 text-body-sm text-light-on-surface-variant">
                    <span>{car.variant}</span><span>{car.rto}</span>
                  </div>
                  <div className="flex flex-wrap gap-2 text-label-sm text-light-on-surface-variant">
                    {[Math.round(car.km/1000)+"K km",car.fuel,car.gear].map(value=><span key={value} className="rounded-full bg-light-surface-container px-2 py-1">{value}</span>)}
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-2 border-t border-light-outline-variant pt-3">
                    <span className="flex min-w-0 items-center gap-1 text-label-sm text-light-on-surface-variant"><MapPin size="1em" aria-hidden="true"/><span className="truncate">{car.city}</span></span>
                    <SaveButton id={car.id} label={title}/>
                  </div>
                </div>
              </article>;
            })}
          </div>
        </div>
      </section>

      {/* Browse by body style */}
      <section className="bg-light-surface-container-low border-y border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-8 md:py-section">
          <p id="car-results" role="status" className="mt-3" />
          <button id="clear-filters" type="button" hidden className="underline">Clear filters</button>
          <div className="my-8 text-center">
            <h3 className="font-headline text-headline-sm text-light-on-surface">A car for every kind of journey</h3>
            <p className="mt-2 font-body text-body-md text-light-on-surface-variant">Explore trusted options by body style, then find the right fit for you.</p>
          </div>
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-xl mx-auto" role="group" aria-label="Browse by body style">
            {bodyTypes.map(({type,count}) => <button key={type} type="button" className="body-style-option flex min-w-16 flex-col items-center gap-2 bg-transparent px-4 py-3 text-light-on-surface transition-colors" data-body-style={type.toLowerCase()} aria-pressed={selectedType===type} onClick={()=>setSelectedType(type)}>
              <span className="relative grid h-16 w-20 place-items-center" aria-hidden="true">
                <img className="body-style-icon body-style-icon-black absolute inset-0 h-full w-full object-contain" src={`/assets/icons/car_type/${type.toLowerCase()}_black.png`} alt=""/>
                <img className="body-style-icon body-style-icon-red absolute inset-0 hidden h-full w-full object-contain" src={`/assets/icons/car_type/${type.toLowerCase()}_red.png`} alt=""/>
              </span>
              <span className="font-label text-label-md">{type}</span>
              <span className="font-body text-body-md text-light-on-surface-variant">{count} available {count===1?"car":"cars"}</span>
            </button>)}
          </div>
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 rounded-2xl bg-[#f4f4f4] p-4 md:p-5">
            {selected?.count===0 && <p role="status">No {selected.type} cars currently in stock.</p>}
            {(selected?.cars ?? []).map(car=><a key={car.id} href={"/cars/"+car.id} className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-light-outline-variant bg-white">
              <div className="relative aspect-[16/9] bg-light-surface-container-low">
                {car.imageUrl && <img src={car.imageUrl} alt="" onError={event => { event.currentTarget.style.visibility = "hidden"; }} className="h-full w-full object-contain" loading="lazy"/>}
                <CertifiedBadge/>
              </div>
              <div className="min-w-0 p-4 text-left"><h3 className="truncate text-left font-headline text-title-md text-light-on-surface">{car.year} {car.make} {car.model}</h3><p className="mt-1 text-body-sm text-light-on-surface-variant">{car.variant} · {Math.round(car.km/1000)}K km</p><p className="mt-1 font-body text-title-md text-light-on-surface">{money(car.price)}</p></div>
            </a>)}
          </div>
          <div className="mt-8 text-center">
            <a id="body-style-cta" href={selected ? "/used-cars?availability=in-stock&bodyType="+selected.type.toLowerCase() : "/used-cars"} className="inline-flex items-center justify-center rounded-full bg-light-primary px-6 py-3 font-label text-label-lg text-white transition-colors hover:bg-light-primary/90">Explore {selected?.type ?? "cars"}</a>
          </div>
        </div>
      </section>

      {/* NU Benefits */}
      <section id="nu-benefits" className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-8 md:py-section">
          <div className="flex flex-wrap items-center gap-gutter-md mb-8">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface" data-design-text-token="headline-lg">NU Benefits</h2>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-primary/10 text-light-primary border border-light-primary/20 font-label text-label-md" data-design-text-token="label-md">
              <BadgeCheck size="1em" className="text-body-md" aria-hidden="true"/>
              <span>Nippon Assured</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-md" data-design-text-token="label-md">
              <PiggyBank size="1em" className="text-body-md" aria-hidden="true"/>
              <span>Budget</span>
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 md:gap-gutter-md">
            {/* Benefit 1: 1-Year Warranty */}
            <article className="flex flex-col items-center justify-between text-center p-5 rounded-lg bg-light-surface-container-low border border-light-outline-variant min-h-[200px] md:min-h-[232px]">
              <div className="flex flex-col gap-1.5">
                <h3 className="font-headline text-title-md text-light-on-surface leading-snug" data-design-text-token="title-md">1-year<br/>warranty</h3>
                <p className="font-label text-label-md text-light-on-surface-variant" data-design-text-token="label-md">Nippon promise</p>
              </div>
              <div className="mt-4 w-16 h-16 flex items-center justify-center" aria-hidden="true">
                <img src="/assets/icons/warranty.svg" alt="" className="w-16 h-16" loading="lazy"/>
              </div>
            </article>

            {/* Benefit 2: 5-Day Money Back */}
            <article className="flex flex-col items-center justify-between text-center p-5 rounded-lg bg-light-surface-container-low border border-light-outline-variant min-h-[200px] md:min-h-[232px]">
              <div className="flex flex-col gap-1.5">
                <h3 className="font-headline text-title-md text-light-on-surface leading-snug" data-design-text-token="title-md">5-day<br/>money back</h3>
                <p className="font-label text-label-md text-light-on-surface-variant" data-design-text-token="label-md">Love it or return it!</p>
              </div>
              <div className="mt-4 w-16 h-16 flex items-center justify-center" aria-hidden="true">
                <img src="/assets/icons/money-back.svg" alt="" className="w-16 h-16" loading="lazy"/>
              </div>
            </article>

            {/* Benefit 3: 30-Day Exchange */}
            <article className="flex flex-col items-center justify-between text-center p-5 rounded-lg bg-light-surface-container-low border border-light-outline-variant min-h-[200px] md:min-h-[232px]">
              <div className="flex flex-col gap-1.5">
                <h3 className="font-headline text-title-md text-light-on-surface leading-snug" data-design-text-token="title-md">30-day<br/>exchange</h3>
                <p className="font-label text-label-md text-light-on-surface-variant" data-design-text-token="label-md">Swap it anytime</p>
              </div>
              <div className="mt-4 w-16 h-16 flex items-center justify-center" aria-hidden="true">
                <img src="/assets/icons/exchange.svg" alt="" className="w-16 h-16" loading="lazy"/>
              </div>
            </article>

            {/* Benefit 4: 1 in 10 Make It */}
            <article className="flex flex-col items-center justify-between text-center p-5 rounded-lg bg-light-surface-container-low border border-light-outline-variant min-h-[200px] md:min-h-[232px]">
              <div className="flex flex-col gap-1.5">
                <h3 className="font-headline text-title-md text-light-on-surface leading-snug" data-design-text-token="title-md">1 in 10<br/>make the cut</h3>
                <p className="font-label text-label-md text-light-on-surface-variant" data-design-text-token="label-md">Cherry-picked cars</p>
              </div>
              <div className="mt-4 w-16 h-16 flex items-center justify-center" aria-hidden="true">
                <img src="/assets/icons/cherry-picked.svg" alt="" className="w-16 h-16" loading="lazy"/>
              </div>
            </article>

            {/* Benefit 5: Quality Assured */}
            <article className="flex flex-col items-center justify-between text-center p-5 rounded-lg bg-light-surface-container-low border border-light-outline-variant min-h-[200px] md:min-h-[232px]">
              <div className="flex flex-col gap-1.5">
                <h3 className="font-headline text-title-md text-light-on-surface leading-snug" data-design-text-token="title-md">Quality<br/>assured</h3>
                <p className="font-label text-label-md text-light-on-surface-variant" data-design-text-token="label-md">200-pt refurbished</p>
              </div>
              <div className="mt-4 w-16 h-16 flex items-center justify-center" aria-hidden="true">
                <img src="/assets/icons/quality-assured.svg" alt="" className="w-16 h-16" loading="lazy"/>
              </div>
            </article>

            {/* Benefit 6: Buyback Guarantee (Budget: Not included) */}
            <article className="relative flex flex-col items-center justify-between text-center p-5 rounded-lg bg-light-surface-container border border-light-outline-variant min-h-[200px] md:min-h-[232px]">
              <div className="flex flex-col gap-1.5">
                <h3 className="font-headline text-title-md text-light-on-surface-variant leading-snug" data-design-text-token="title-md">Buyback<br/>guarantee</h3>
                <p className="font-label text-label-md text-light-on-surface-variant" data-design-text-token="label-md">Assured resale value</p>
              </div>
              <div className="mt-3 w-14 h-14 flex items-center justify-center opacity-60" aria-hidden="true">
                <img src="/assets/icons/buyback.svg" alt="" className="w-14 h-14" loading="lazy"/>
              </div>
              <span className="mt-2 inline-flex items-center px-2.5 py-0.5 rounded bg-light-outline-variant text-light-on-surface-variant font-label text-label-sm" data-design-text-token="label-sm">Not on Budget</span>
            </article>
          </div>
        </div>
      </section>

      {/* Nippon Verification Spotlight (3 Pillars) */}
      <section id="nippon-verification" className="bg-light-surface text-light-on-surface">
        <div className="max-w-5xl mx-auto px-gutter-md md:px-page-margin py-8 md:py-section flex flex-col items-center text-center gap-gutter-lg">
          <div className="flex max-w-3xl flex-col items-center gap-gutter-sm">
            <span className="inline-flex items-center gap-gutter-xs rounded-full bg-light-primary px-3 py-1 text-light-on-primary">
              <BadgeCheck size="1em" className="text-body-md" aria-hidden="true"/>
              <span className="font-label text-label-md">The Nippon Standard</span>
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">Before you buy, check your car’s Nippon certification</h2>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">Watch our standardisation process, then browse Nippon-certified cars and check the inspection standards behind your next choice.</p>
          </div>
          <div className="w-full max-w-4xl overflow-hidden rounded-xl border border-light-outline-variant bg-black shadow-md">
            <iframe className="block aspect-video w-full" src="https://www.youtube-nocookie.com/embed/PAxh4gqwHbY" title="NU by Nippon vehicle standardisation process" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen></iframe>
          </div>
          <a href="#featured-cars" className="inline-flex items-center justify-center gap-gutter-sm rounded bg-light-primary px-6 py-3 font-label text-label-lg text-light-on-primary transition-colors hover:bg-light-on-primary-container">
            <span>Check Nippon-certified cars</span>
            <ArrowRight size="1em" aria-hidden="true"/>
          </a>
        </div>
      </section>

      {/* How Buying Works */}


      {/* Verified Buyer Stories & Sell CTA */}
      <section className="bg-light-surface">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-8 md:py-section">
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface" data-design-text-token="headline-lg">Trusted by 18,000+ car buyers</h2>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1" data-design-text-token="body-md">Real ownership stories from drivers across Bengaluru, Mumbai, and Delhi NCR.</p>
          </div>

          <div className={`${styles.testimonials} mb-12`}><div role="region" aria-label="Customer stories" tabIndex={0} className="testimonial-track grid grid-cols-3 gap-gutter-lg">
            {[
              ["/assets/images/nu_smile/nu_smile1.webp", "Rohan Kulkarni", "Bengaluru · 2022 Hyundai Creta", "The honest inspection made choosing my Creta easy."],
              ["/assets/images/nu_smile/nu-smile2.avif", "Meera Nair", "Mumbai · 2021 Honda City", "Fixed pricing and doorstep delivery made the whole experience stress-free."],
              ["/assets/images/nu_smile/nu_smile3.jpeg", "Siddharth Verma", "Gurugram · 2022 Tata Nexon", "The warranty and money-back promise gave my family confidence."],
            ].map(([image, name, details, quote]) => (
              <article key={name} className="relative flex aspect-[9/16] flex-col justify-end overflow-hidden rounded-2xl bg-light-surface-container-low text-white shadow-md">
                <img src={image} alt={`Happy NU customer, ${name}`} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover"/>
                <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/80"></div>
                <div className="relative z-10 flex flex-col gap-2 p-5 md:p-6">
                  <h3 className="font-headline text-title-lg">{name}</h3>
                  <p className="font-label text-label-sm text-white/80">{details}</p>
                  <p className="font-body text-body-md text-pretty">“{quote}”</p>
                </div>
              </article>
            ))}
          </div></div>

          <div className="mt-12 border-t border-light-outline-variant pt-8">
            <div className="mx-auto mb-6 max-w-2xl text-center">
              <h3 className="font-headline text-headline-md text-light-on-surface">Frequently asked questions</h3>
              <p className="mt-2 font-body text-body-md text-light-on-surface-variant">What to know before choosing a Nippon-certified car.</p>
            </div>
            <div className="mx-auto max-w-3xl divide-y divide-light-outline-variant">
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-label text-label-lg text-light-on-surface">What does the Nippon inspection cover?<ChevronDown size="1em" className="transition-transform group-open:rotate-180" aria-hidden="true"/></summary>
                <p className="mt-3 font-body text-body-md text-light-on-surface-variant">Each car is checked across 200+ points, including mechanical and structural condition, flood damage, and odometer history.</p>
              </details>
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-label text-label-lg text-light-on-surface">Can I test drive a car before buying?<ChevronDown size="1em" className="transition-transform group-open:rotate-180" aria-hidden="true"/></summary>
                <p className="mt-3 font-body text-body-md text-light-on-surface-variant">Yes. Book a doorstep test drive and try the car on your own roads, or visit a NU Hub.</p>
              </details>
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-label text-label-lg text-light-on-surface">What warranty and return cover comes with a car?<ChevronDown size="1em" className="transition-transform group-open:rotate-180" aria-hidden="true"/></summary>
                <p className="mt-3 font-body text-body-md text-light-on-surface-variant">NU listings include a 1-year warranty and a 5-day money-back return, as described in the vehicle listing.</p>
              </details>
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-label text-label-lg text-light-on-surface">Are the listed prices fixed?<ChevronDown size="1em" className="transition-transform group-open:rotate-180" aria-hidden="true"/></summary>
                <p className="mt-3 font-body text-body-md text-light-on-surface-variant">The page describes NU pricing as fixed and transparent, with no haggling or hidden fees. Free RC transfer is included.</p>
              </details>
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-label text-label-lg text-light-on-surface">Can I see the inspection report before I decide?<ChevronDown size="1em" className="transition-transform group-open:rotate-180" aria-hidden="true"/></summary>
                <p className="mt-3 font-body text-body-md text-light-on-surface-variant">Yes. Each featured listing includes Nippon inspection information, and you can review the car’s report while comparing verified cars.</p>
              </details>
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-label text-label-lg text-light-on-surface">Is RC transfer included with the car?<ChevronDown size="1em" className="transition-transform group-open:rotate-180" aria-hidden="true"/></summary>
                <p className="mt-3 font-body text-body-md text-light-on-surface-variant">Free RC transfer is included, with NU handling the transfer process.</p>
              </details>
              <details className="group py-4">
                <summary id="car-finance" className="scroll-mt-36 flex cursor-pointer list-none items-center justify-between gap-4 font-label text-label-lg text-light-on-surface">Can I get help with a car loan?<ChevronDown size="1em" className="transition-transform group-open:rotate-180" aria-hidden="true"/></summary>
                <p className="mt-3 font-body text-body-md text-light-on-surface-variant">The buying process includes loan support with instant approval, subject to eligibility and lender terms.</p>
              </details>
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-label text-label-lg text-light-on-surface">Where can I test drive a NU car?<ChevronDown size="1em" className="transition-transform group-open:rotate-180" aria-hidden="true"/></summary>
                <p className="mt-3 font-body text-body-md text-light-on-surface-variant">Book a doorstep test drive or visit a NU Hub in your city.</p>
              </details>
            </div>
          </div>
        </div>
      </section>
    </main>


  </div>

  </div><Script src="/landing.js" strategy="afterInteractive"/><SiteFooter/></>;}
