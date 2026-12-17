import Link from "next/link";
export function SiteFooter() {
  return (
    <footer className="bg-light-primary text-white font-body antialiased">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-8 md:py-12 grid grid-cols-2 md:grid-cols-4 gap-gutter-xl">
        <div className="col-span-2 md:col-span-1 flex flex-col gap-gutter-md">
          <img loading="lazy" decoding="async" src="/assets/images/nu-by-nippon.webp" alt="NU by Nippon" className="h-9 rounded bg-white px-2 py-1 w-auto object-contain self-start"/>
          <p className="font-body text-body-md text-white/85" data-design-text-token="body-md">Nippon-verified pre-owned cars with 200-point inspection, fixed pricing, and 1-year warranty.</p>
          <p className="font-body text-label-sm text-white/75" data-design-text-token="label-sm">nubynippon.com</p>
          <div className="flex items-center gap-3" role="group" aria-label="Social media">
            <span aria-label="Instagram" title="Instagram" className="grid h-10 w-10 place-items-center rounded-full border border-white/35 text-white"><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/></svg></span>
            <span aria-label="Facebook" title="Facebook" className="grid h-10 w-10 place-items-center rounded-full border border-white/35 text-white"><svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true"><path d="M13.4 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.2v2.3H7.5V13h2.7v8z"/></svg></span>
            <span aria-label="YouTube" title="YouTube" className="grid h-10 w-10 place-items-center rounded-full border border-white/35 text-white"><svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.7 15.2V8.8l5.6 3.2z"/></svg></span>
          </div>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          <h4 className="font-headline text-title-md text-white" data-design-text-token="title-md">Buy Cars</h4>
          <Link href="/used-cars?bodyType=suv" className="font-body text-body-md text-white/80 hover:text-white" data-design-text-token="body-md">Used SUVs</Link>
          <Link href="/used-cars?bodyType=sedan" className="font-body text-body-md text-white/80 hover:text-white" data-design-text-token="body-md">Used Sedans</Link>
          <Link href="/used-cars?bodyType=hatchback" className="font-body text-body-md text-white/80 hover:text-white" data-design-text-token="body-md">Used Hatchbacks</Link>
          <Link href="/#car-finance" className="font-body text-body-md text-white/80 hover:text-white" data-design-text-token="body-md">Used Car Finance</Link>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          <h4 className="font-headline text-title-md text-white" data-design-text-token="title-md">Nippon Assurance</h4>
          <Link href="/#nippon-verification" className="font-body text-body-md text-white/80 hover:text-white" data-design-text-token="body-md">200-Point Inspection</Link>
          <Link href="/#nippon-verification" className="font-body text-body-md text-white/80 hover:text-white" data-design-text-token="body-md">1-Year Warranty</Link>
          <Link href="/#nippon-verification" className="font-body text-body-md text-white/80 hover:text-white" data-design-text-token="body-md">5-Day Money Back</Link>
          <Link href="/#nippon-verification" className="font-body text-body-md text-white/80 hover:text-white" data-design-text-token="body-md">Free RC Transfer</Link>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          <h4 className="font-headline text-title-md text-white" data-design-text-token="title-md">Cities</h4>
          <span className="font-body text-body-md text-white/80" data-design-text-token="body-md">Bengaluru · Mumbai · Delhi NCR</span>
          <span className="font-body text-body-md text-white/80" data-design-text-token="body-md">Hyderabad · Pune · Chennai</span>
        </div>
      </div>
      <div className="border-t border-white/25">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-5 flex flex-wrap items-center justify-between gap-gutter-md">
          <p className="font-label text-label-sm text-white/80" data-design-text-token="label-sm">© 2026 NU by Nippon. All rights reserved.</p>
          <p className="hidden md:block font-label text-label-sm text-white/80" data-design-text-token="label-sm">Privacy Policy · Terms of Service</p>
        </div>
      </div>
    </footer>
  );
}
