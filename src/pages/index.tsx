import {SiteFooter} from "../components/SiteFooter";
import {SiteHeader} from "../components/SiteHeader";
import Head from "next/head";
import Script from "next/script";
import {SaveButton} from "../components/Wishlist";


export default function Home(){return <><Head>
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
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Source+Code+Pro:wght@500&amp;display=swap"/>
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=block" rel="stylesheet"/>
  <link rel="stylesheet" href="/landing.css"/>
</Head><div className="bg-light-surface text-light-on-surface font-body antialiased">
  <div className="min-h-screen flex flex-col bg-light-surface" data-stitch-vh="min-h-[1024px]===min-h-screen">

    <SiteHeader/>
    <main className="flex-1">
      <section className="landing-hero" aria-label="NU by Nippon">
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
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
          </a>
        </div>
      </section>

      {/* Featured Nippon Verified Cars */}
      <section id="featured-cars" className="bg-light-surface">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-8 md:py-section">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-8">
            <div>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface" data-design-text-token="headline-lg">Featured Nippon Verified cars</h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1" data-design-text-token="body-md">Handpicked, inspection-certified cars in Bengaluru with fixed no-haggle pricing.</p>
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
            {/* Car 1 */}
            <article data-component-id="card-action" data-component-type="card" data-component-variant="action" data-model="Hyundai Creta" data-year="2022" data-price="Above ₹10 lakh" data-distance="20,000–40,000 km" data-body="SUV" data-gear="Automatic" data-fuel="Petrol" data-city="Bengaluru" className="car-card flex flex-col h-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden transition-shadow duration-state-change ease-state-change hover:shadow-md">
              <div className="relative aspect-[4/3] bg-light-surface-container-low overflow-hidden">
                <img loading="lazy" decoding="async" src="/assets/images/test_car.avif" alt="2022 Hyundai Creta SX" className="w-full h-full object-contain p-[5px]"/>
                <span className="absolute top-3 left-3 inline-flex items-center px-2.5 py-1 rounded-full bg-light-surface border border-light-primary text-light-primary font-label text-label-sm" data-design-text-token="label-sm">Festive Offer</span>
                <SaveButton id="nu-demo-1" label="2022 Hyundai Creta SX"/>
              </div>
              <div className="flex flex-col flex-1 justify-between p-4 gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-xs">
                    <h3 className="font-headline text-title-md text-light-on-surface" data-design-text-token="title-md">2022 Creta</h3>
                    <div className="flex items-baseline gap-gutter-xs shrink-0">
                      <span className="font-label text-label-sm text-light-on-surface-variant line-through tabular-nums" data-design-text-token="label-sm">₹13.80L</span>
                      <span className="font-title text-title-md text-light-on-surface tabular-nums" data-design-text-token="title-md">₹13.45 L</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-gutter-xs">
                    <span className="font-body text-body-md text-light-on-surface-variant" data-design-text-token="body-md">SX (O)</span>
                    <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums" data-design-text-token="label-sm">EMI ₹22,490/m*</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-gutter-xs">
                  <span className="px-2 py-1 rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm tabular-nums" data-design-text-token="label-sm">24.8K km</span>
                  <span className="px-2 py-1 rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm" data-design-text-token="label-sm">Petrol</span>
                  <span className="px-2 py-1 rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm" data-design-text-token="label-sm">Auto</span>
                  <span className="px-2 py-1 rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm" data-design-text-token="label-sm">KA01</span>
                </div>

                <div className="flex items-center justify-between gap-gutter-xs">
                  <div className="flex items-center gap-gutter-xs text-light-on-surface-variant min-w-0">
                    <span className="material-symbols-outlined text-body-md text-light-on-surface-variant shrink-0" aria-hidden="true">location_on</span>
                    <span className="font-label text-label-sm truncate" data-design-text-token="label-sm">Indiranagar</span>
                  </div>
                  <span className="inline-flex items-center gap-gutter-xs px-2 py-0.5 rounded bg-light-secondary text-light-on-secondary font-label text-label-sm shrink-0" data-design-text-token="label-sm">
                    <span className="material-symbols-outlined text-label-sm text-nu-red" style={{fontVariationSettings:"'FILL' 1"}} aria-hidden="true">verified</span>
                    <span>Nippon Assured</span>
                  </span>
                </div>

                <footer className="pt-2.5 border-t border-light-outline-variant flex items-center gap-gutter-xs text-light-on-surface">
                  <span className="material-symbols-outlined text-body-md text-light-primary shrink-0" aria-hidden="true">auto_awesome</span>
                  <span className="font-label text-label-sm" data-design-text-token="label-sm">Pre-fitted upgrades · 200-Pt Check</span>
                </footer>
              </div>
            </article>

            {/* Car 2 */}
            <article data-component-id="card-action" data-component-type="card" data-component-variant="action" data-model="Honda City" data-year="2021" data-price="Above ₹10 lakh" data-distance="20,000–40,000 km" data-body="Sedan" data-gear="Automatic" data-fuel="Petrol" data-city="Bengaluru" className="car-card flex flex-col h-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden transition-shadow duration-state-change ease-state-change hover:shadow-md">
              <div className="relative aspect-[4/3] bg-light-surface-container-low overflow-hidden">
                <img loading="lazy" decoding="async" src="/assets/images/test_car.avif" alt="2021 Honda City ZX" className="w-full h-full object-contain p-[5px]"/>
                <span className="absolute top-3 left-3 inline-flex items-center px-2.5 py-1 rounded-full bg-light-surface border border-light-primary text-light-primary font-label text-label-sm" data-design-text-token="label-sm">Festive Offer</span>
                <SaveButton id="nu-demo-2" label="2021 Honda City ZX"/>
              </div>
              <div className="flex flex-col flex-1 justify-between p-4 gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-xs">
                    <h3 className="font-headline text-title-md text-light-on-surface" data-design-text-token="title-md">2021 City</h3>
                    <div className="flex items-baseline gap-gutter-xs shrink-0">
                      <span className="font-label text-label-sm text-light-on-surface-variant line-through tabular-nums" data-design-text-token="label-sm">₹11.55L</span>
                      <span className="font-title text-title-md text-light-on-surface tabular-nums" data-design-text-token="title-md">₹11.20 L</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-gutter-xs">
                    <span className="font-body text-body-md text-light-on-surface-variant" data-design-text-token="body-md">ZX CVT</span>
                    <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums" data-design-text-token="label-sm">EMI ₹18,740/m*</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-gutter-xs">
                  <span className="px-2 py-1 rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm tabular-nums" data-design-text-token="label-sm">31.2K km</span>
                  <span className="px-2 py-1 rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm" data-design-text-token="label-sm">Petrol</span>
                  <span className="px-2 py-1 rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm" data-design-text-token="label-sm">Auto</span>
                  <span className="px-2 py-1 rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm" data-design-text-token="label-sm">KA03</span>
                </div>

                <div className="flex items-center justify-between gap-gutter-xs">
                  <div className="flex items-center gap-gutter-xs text-light-on-surface-variant min-w-0">
                    <span className="material-symbols-outlined text-body-md text-light-on-surface-variant shrink-0" aria-hidden="true">location_on</span>
                    <span className="font-label text-label-sm truncate" data-design-text-token="label-sm">Whitefield</span>
                  </div>
                  <span className="inline-flex items-center gap-gutter-xs px-2 py-0.5 rounded bg-light-secondary text-light-on-secondary font-label text-label-sm shrink-0" data-design-text-token="label-sm">
                    <span className="material-symbols-outlined text-label-sm text-nu-red" style={{fontVariationSettings:"'FILL' 1"}} aria-hidden="true">verified</span>
                    <span>Nippon Assured</span>
                  </span>
                </div>

                <footer className="pt-2.5 border-t border-light-outline-variant flex items-center gap-gutter-xs text-light-on-surface">
                  <span className="material-symbols-outlined text-body-md text-light-primary shrink-0" aria-hidden="true">verified_user</span>
                  <span className="font-label text-label-sm" data-design-text-token="label-sm">1-Year Warranty · Free RC</span>
                </footer>
              </div>
            </article>

            {/* Car 3 */}
            <article data-component-id="card-action" data-component-type="card" data-component-variant="action" data-model="Maruti Suzuki Baleno" data-year="2023" data-price="₹8–10 lakh" data-distance="Under 20,000 km" data-body="Hatchback" data-gear="Manual" data-fuel="Petrol" data-city="Bengaluru" className="car-card flex flex-col h-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden transition-shadow duration-state-change ease-state-change hover:shadow-md">
              <div className="relative aspect-[4/3] bg-light-surface-container-low overflow-hidden">
                <img loading="lazy" decoding="async" src="/assets/images/test_car.avif" alt="2023 Maruti Baleno Alpha" className="w-full h-full object-contain p-[5px]"/>
                <span className="absolute top-3 left-3 inline-flex items-center px-2.5 py-1 rounded-full bg-light-surface border border-light-primary text-light-primary font-label text-label-sm" data-design-text-token="label-sm">Ends today</span>
                <SaveButton id="nu-demo-3" label="2023 Maruti Baleno Alpha"/>
              </div>
              <div className="flex flex-col flex-1 justify-between p-4 gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-xs">
                    <h3 className="font-headline text-title-md text-light-on-surface" data-design-text-token="title-md">2023 Baleno</h3>
                    <div className="flex items-baseline gap-gutter-xs shrink-0">
                      <span className="font-label text-label-sm text-light-on-surface-variant line-through tabular-nums" data-design-text-token="label-sm">₹8.40L</span>
                      <span className="font-title text-title-md text-light-on-surface tabular-nums" data-design-text-token="title-md">₹8.15 L</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-gutter-xs">
                    <span className="font-body text-body-md text-light-on-surface-variant" data-design-text-token="body-md">Alpha</span>
                    <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums" data-design-text-token="label-sm">EMI ₹13,620/m*</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-gutter-xs">
                  <span className="px-2 py-1 rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm tabular-nums" data-design-text-token="label-sm">14.5K km</span>
                  <span className="px-2 py-1 rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm" data-design-text-token="label-sm">Petrol</span>
                  <span className="px-2 py-1 rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm" data-design-text-token="label-sm">Manual</span>
                  <span className="px-2 py-1 rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm" data-design-text-token="label-sm">KA05</span>
                </div>

                <div className="flex items-center justify-between gap-gutter-xs">
                  <div className="flex items-center gap-gutter-xs text-light-on-surface-variant min-w-0">
                    <span className="material-symbols-outlined text-body-md text-light-on-surface-variant shrink-0" aria-hidden="true">location_on</span>
                    <span className="font-label text-label-sm truncate" data-design-text-token="label-sm">HSR Layout</span>
                  </div>
                  <span className="inline-flex items-center gap-gutter-xs px-2 py-0.5 rounded bg-light-primary-container text-light-on-primary-container font-label text-label-sm shrink-0" data-design-text-token="label-sm">
                    <span className="material-symbols-outlined text-label-sm text-light-primary" aria-hidden="true">sell</span>
                    <span>Budget</span>
                  </span>
                </div>

                <footer className="pt-2.5 border-t border-light-outline-variant flex items-center gap-gutter-xs text-light-on-surface">
                  <span className="material-symbols-outlined text-body-md text-light-primary shrink-0" aria-hidden="true">auto_awesome</span>
                  <span className="font-label text-label-sm" data-design-text-token="label-sm">Pre-fitted upgrades · Nippon Checked</span>
                </footer>
              </div>
            </article>

            {/* Car 4 */}
            <article data-component-id="card-action" data-component-type="card" data-component-variant="action" data-model="Tata Nexon" data-year="2022" data-price="Above ₹10 lakh" data-distance="20,000–40,000 km" data-body="SUV" data-gear="Manual" data-fuel="Petrol" data-city="Bengaluru" className="car-card flex flex-col h-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden transition-shadow duration-state-change ease-state-change hover:shadow-md">
              <div className="relative aspect-[4/3] bg-light-surface-container-low overflow-hidden">
                <img loading="lazy" decoding="async" src="/assets/images/test_car.avif" alt="2022 Tata Nexon XZ+" className="w-full h-full object-contain p-[5px]"/>
                <span className="absolute top-3 left-3 inline-flex items-center px-2.5 py-1 rounded-full bg-light-surface border border-light-primary text-light-primary font-label text-label-sm" data-design-text-token="label-sm">Festive Offer</span>
                <SaveButton id="nu-demo-4" label="2022 Tata Nexon XZ+"/>
              </div>
              <div className="flex flex-col flex-1 justify-between p-4 gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-xs">
                    <h3 className="font-headline text-title-md text-light-on-surface" data-design-text-token="title-md">2022 Nexon</h3>
                    <div className="flex items-baseline gap-gutter-xs shrink-0">
                      <span className="font-label text-label-sm text-light-on-surface-variant line-through tabular-nums" data-design-text-token="label-sm">₹10.95L</span>
                      <span className="font-title text-title-md text-light-on-surface tabular-nums" data-design-text-token="title-md">₹10.65 L</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-gutter-xs">
                    <span className="font-body text-body-md text-light-on-surface-variant" data-design-text-token="body-md">XZ+</span>
                    <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums" data-design-text-token="label-sm">EMI ₹17,810/m*</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-gutter-xs">
                  <span className="px-2 py-1 rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm tabular-nums" data-design-text-token="label-sm">28.1K km</span>
                  <span className="px-2 py-1 rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm" data-design-text-token="label-sm">Petrol</span>
                  <span className="px-2 py-1 rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm" data-design-text-token="label-sm">Manual</span>
                  <span className="px-2 py-1 rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm" data-design-text-token="label-sm">KA04</span>
                </div>

                <div className="flex items-center justify-between gap-gutter-xs">
                  <div className="flex items-center gap-gutter-xs text-light-on-surface-variant min-w-0">
                    <span className="material-symbols-outlined text-body-md text-light-on-surface-variant shrink-0" aria-hidden="true">location_on</span>
                    <span className="font-label text-label-sm truncate" data-design-text-token="label-sm">Koramangala</span>
                  </div>
                  <span className="inline-flex items-center gap-gutter-xs px-2 py-0.5 rounded bg-light-secondary text-light-on-secondary font-label text-label-sm shrink-0" data-design-text-token="label-sm">
                    <span className="material-symbols-outlined text-label-sm text-nu-red" style={{fontVariationSettings:"'FILL' 1"}} aria-hidden="true">verified</span>
                    <span>Nippon Assured</span>
                  </span>
                </div>

                <footer className="pt-2.5 border-t border-light-outline-variant flex items-center gap-gutter-xs text-light-on-surface">
                  <span className="material-symbols-outlined text-body-md text-light-primary shrink-0" aria-hidden="true">verified_user</span>
                  <span className="font-label text-label-sm" data-design-text-token="label-sm">200-Pt Report · 5-Day Return</span>
                </footer>
              </div>
            </article>
          </div>
          <p id="car-results" role="status" className="mt-3"></p>
          <button id="clear-filters" type="button" hidden className="underline">Clear filters</button>
          <div className="my-10 text-center">
            <h3 className="font-headline text-headline-sm text-light-on-surface">A car for every kind of journey</h3>
            <p className="mt-2 font-body text-body-md text-light-on-surface-variant">Explore trusted options by body style, then find the right fit for you.</p>
          </div>
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-xl mx-auto" role="group" aria-label="Browse by body style">
              {[
                ["sedan", "Sedan", 1],
                ["hatchback", "Hatchback", 1],
                ["suv", "SUV", 2],
                ["muv", "MUV", 0],
              ].map(([style, label, count]) => (
                <button key={style} type="button" className="body-style-option flex min-w-16 flex-col items-center gap-2 bg-transparent px-4 py-3 text-light-on-surface transition-colors" data-body-style={style} aria-pressed="false">
                  <span className="relative grid h-16 w-20 place-items-center" aria-hidden="true">
                    <img className="body-style-icon body-style-icon-black absolute inset-0 h-full w-full object-contain" src={`/assets/icons/car_type/${style}_black.png`} alt=""/>
                    <img className="body-style-icon body-style-icon-red absolute inset-0 hidden h-full w-full object-contain" src={`/assets/icons/car_type/${style}_red.png`} alt=""/>
                  </span>
                  <span className="font-label text-label-md">{label}</span>
                  <span className="font-body text-body-md text-light-on-surface-variant">{count} featured {count === 1 ? "car" : "cars"}</span>
                </button>
              ))}
            </div>
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 rounded-2xl bg-[#f4f4f4] p-4 md:p-5">
            {[
              ["2022 Creta", "₹13.45 L", "1.2k"],
              ["2021 City", "₹11.20 L", "980"],
              ["2023 Baleno", "₹8.15 L", "1.6k"],
              ["2022 Nexon", "₹10.65 L", "870"],
            ].map(([model, price, impressions]) => (
              <article key={model} className="relative flex min-h-52 flex-col overflow-hidden rounded-2xl bg-white p-4">
                <img src="/assets/images/test_car.avif" alt={model} className="h-28 w-full object-contain p-[5px]"/>
                <div className="mt-auto pt-3">
                  <h3 className="font-headline text-title-md text-light-on-surface">{model}</h3>
                  <p className="mt-1 font-title text-title-md text-light-on-surface">{price} <span className="font-body text-body-md text-light-on-surface-variant">landed price</span></p>
                  <p className="mt-1 inline-flex items-center gap-1 font-body text-body-md text-light-on-surface-variant"><span className="material-symbols-outlined text-body-md" aria-hidden="true">visibility</span>{impressions} impressions</p>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-8 text-center">
            <p className="font-body text-body-md text-light-on-surface-variant">Explore Nippon-verified cars trusted by thousands of families over the past two decades.</p>
            <a id="body-style-cta" href="/used-cars?bodyType=sedan" className="mt-4 inline-flex items-center justify-center rounded-full bg-light-primary px-6 py-3 font-label text-label-lg text-white transition-colors hover:bg-light-primary/90">Explore Sedan</a>
          </div>
        </div>
      </section>

      {/* NU Benefits */}
      <section id="nu-benefits" className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-8 md:py-section">
          <div className="flex flex-wrap items-center gap-gutter-md mb-8">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface" data-design-text-token="headline-lg">NU Benefits</h2>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-primary/10 text-light-primary border border-light-primary/20 font-label text-label-md" data-design-text-token="label-md">
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">verified</span>
              <span>Nippon Assured</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-md" data-design-text-token="label-md">
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">savings</span>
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
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">verified</span>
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
            <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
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

          <div className="testimonial-viewport mb-12"><div role="region" aria-label="Customer stories" tabIndex={0} className="testimonial-track grid grid-cols-3 gap-gutter-lg">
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
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-label text-label-lg text-light-on-surface">What does the Nippon inspection cover?<span className="material-symbols-outlined transition-transform group-open:rotate-180" aria-hidden="true">expand_more</span></summary>
                <p className="mt-3 font-body text-body-md text-light-on-surface-variant">Each car is checked across 200+ points, including mechanical and structural condition, flood damage, and odometer history.</p>
              </details>
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-label text-label-lg text-light-on-surface">Can I test drive a car before buying?<span className="material-symbols-outlined transition-transform group-open:rotate-180" aria-hidden="true">expand_more</span></summary>
                <p className="mt-3 font-body text-body-md text-light-on-surface-variant">Yes. Book a doorstep test drive and try the car on your own roads, or visit a NU Hub.</p>
              </details>
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-label text-label-lg text-light-on-surface">What warranty and return cover comes with a car?<span className="material-symbols-outlined transition-transform group-open:rotate-180" aria-hidden="true">expand_more</span></summary>
                <p className="mt-3 font-body text-body-md text-light-on-surface-variant">NU listings include a 1-year warranty and a 5-day money-back return, as described in the vehicle listing.</p>
              </details>
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-label text-label-lg text-light-on-surface">Are the listed prices fixed?<span className="material-symbols-outlined transition-transform group-open:rotate-180" aria-hidden="true">expand_more</span></summary>
                <p className="mt-3 font-body text-body-md text-light-on-surface-variant">The page describes NU pricing as fixed and transparent, with no haggling or hidden fees. Free RC transfer is included.</p>
              </details>
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-label text-label-lg text-light-on-surface">Can I see the inspection report before I decide?<span className="material-symbols-outlined transition-transform group-open:rotate-180" aria-hidden="true">expand_more</span></summary>
                <p className="mt-3 font-body text-body-md text-light-on-surface-variant">Yes. Each featured listing includes Nippon inspection information, and you can review the car’s report while comparing verified cars.</p>
              </details>
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-label text-label-lg text-light-on-surface">Is RC transfer included with the car?<span className="material-symbols-outlined transition-transform group-open:rotate-180" aria-hidden="true">expand_more</span></summary>
                <p className="mt-3 font-body text-body-md text-light-on-surface-variant">Free RC transfer is included, with NU handling the transfer process.</p>
              </details>
              <details className="group py-4">
                <summary id="car-finance" className="scroll-mt-36 flex cursor-pointer list-none items-center justify-between gap-4 font-label text-label-lg text-light-on-surface">Can I get help with a car loan?<span className="material-symbols-outlined transition-transform group-open:rotate-180" aria-hidden="true">expand_more</span></summary>
                <p className="mt-3 font-body text-body-md text-light-on-surface-variant">The buying process includes loan support with instant approval, subject to eligibility and lender terms.</p>
              </details>
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-label text-label-lg text-light-on-surface">Where can I test drive a NU car?<span className="material-symbols-outlined transition-transform group-open:rotate-180" aria-hidden="true">expand_more</span></summary>
                <p className="mt-3 font-body text-body-md text-light-on-surface-variant">Book a doorstep test drive or visit a NU Hub in your city.</p>
              </details>
            </div>
          </div>
        </div>
      </section>
    </main>


  </div>

  </div><Script src="/landing.js" strategy="afterInteractive"/><SiteFooter/></>;}