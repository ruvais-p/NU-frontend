import {ArrowRight, CalendarCheck, ChevronRight, Heart} from 'lucide-react';
import Head from 'next/head';
import {useState} from 'react';
import {type Car, money} from '../catalogue/api';
import {PhoneVerification} from '../components/PhoneVerification';
import {SiteFooter} from '../components/SiteFooter';
import {SiteHeader} from '../components/SiteHeader';
import {useWishlist} from '../components/Wishlist';
import {wishlistPageProps} from '../catalogue/wishlist';

export const getServerSideProps = wishlistPageProps('account');

const date = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata',
});

function AccountCar({car, requestedAt}: {car: Car; requestedAt?: string}) {
  const {busy, toggle} = useWishlist();
  const title = [car.year, car.make, car.model].join(' ');

  return (
    <li className="flex items-center gap-2 border-b border-light-outline-variant py-5">
      <a href={'/cars/' + car.id} className="group flex min-w-0 flex-1 items-center gap-3 sm:gap-5">
        <img src={car.imageUrl || '/assets/images/test_car.avif'} alt="" loading="lazy"
          onError={event => {
            const image = event.currentTarget;
            if (image.getAttribute('src') !== '/assets/images/test_car.avif') image.src = '/assets/images/test_car.avif';
          }}
          className="h-20 w-24 shrink-0 rounded-md bg-light-surface-container-low object-contain p-1 sm:h-24 sm:w-36"/>
        <div className="min-w-0 break-words">
          <h3 className="text-title-md group-hover:text-nu-red">{title}</h3>
          <p className="mt-1 text-body-md text-light-on-surface-variant">
            {car.km.toLocaleString('en-IN')} km · {car.fuel} · {car.city}
          </p>
          <p className="mt-1 font-semibold tabular-nums">{money(car.price)}</p>
          {requestedAt && (
            <p className="mt-1 text-label-sm text-light-on-surface-variant">
              Requested on <time dateTime={requestedAt}>{date.format(new Date(requestedAt))}</time>
            </p>
          )}
        </div>
        {requestedAt && <ChevronRight className="ml-auto shrink-0" size={20} aria-hidden="true"/>}
      </a>
      {!requestedAt && (
        <button type="button" aria-label={'Remove ' + title + ' from shortlist'} disabled={busy}
          onClick={() => toggle(car.id)}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-nu-red hover:bg-light-primary-container disabled:opacity-50">
          <Heart size={20} fill="currentColor" aria-hidden="true"/>
        </button>
      )}
    </li>
  );
}

export default function Account() {
  const {account, cars, status, refresh} = useWishlist();
  const [dismissed, setDismissed] = useState(false);

  return (
    <div className="public-layout">
      <Head>
        <title>My account | NU by Nippon</title>
        <meta name="robots" content="noindex"/>
      </Head>
      <SiteHeader/>
      <main className="mx-auto w-full max-w-7xl flex-1 px-gutter-md py-8 text-light-on-surface md:px-page-margin md:py-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-headline-lg-mobile md:text-headline-lg">My account</h1>
            {account && (
              <p className="mt-1 text-body-md text-light-on-surface-variant">
                {account.name && <>{account.name} · </>}+91 •••••• {account.phone}
              </p>
            )}
          </div>
          <a href="/used-cars" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-light-primary px-5 text-label-lg text-white hover:bg-light-on-primary-container">
            Explore cars <ArrowRight size={18} aria-hidden="true"/>
          </a>
        </div>

        {status === 'error' && (
          <div className="mt-8" role="alert">
            Could not load your account. <button className="text-nu-red underline" onClick={() => refresh()}>Try again</button>
          </div>
        )}
        {status === 'guest' && (
          <div className="mt-8">
            <p>Sign in to see your bookings and shortlisted cars.</p>
            <button className="mt-3 font-semibold text-nu-red underline" aria-haspopup="dialog" onClick={() => setDismissed(false)}>Sign in</button>
            {!dismissed && <PhoneVerification purpose="account" onCancel={() => setDismissed(true)} onVerified={() => refresh()}/>}
          </div>
        )}

        {account && (
          <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-14">
            <section aria-labelledby="booked-title">
              <h2 id="booked-title" className="flex items-center gap-3 border-b border-light-outline-variant pb-4 text-headline-sm">
                <CalendarCheck size={22} className="text-nu-red" aria-hidden="true"/>
                Booked cars ({account.bookings.length})
              </h2>
              {account.bookings.length ? (
                <ul>{account.bookings.map(({car, requestedAt}) => (
                  <AccountCar key={car.id} car={car} requestedAt={requestedAt}/>
                ))}</ul>
              ) : (
                <p className="mt-5 text-body-md text-light-on-surface-variant">You haven’t requested a booking yet. Choose “Book now” on a car to see it here.</p>
              )}
            </section>
            <section aria-labelledby="shortlisted-title">
              <h2 id="shortlisted-title" className="flex items-center gap-3 border-b border-light-outline-variant pb-4 text-headline-sm">
                <Heart size={22} className="text-nu-red" aria-hidden="true"/>
                Shortlisted cars ({cars.length})
              </h2>
              {cars.length ? (
                <ul>{cars.map(car => <AccountCar key={car.id} car={car}/>)}</ul>
              ) : (
                <p className="mt-5 text-body-md text-light-on-surface-variant">Tap the heart on any car to save it here for later.</p>
              )}
            </section>
          </div>
        )}
      </main>
      <SiteFooter/>
    </div>
  );
}
