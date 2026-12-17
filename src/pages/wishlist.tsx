import Link from "next/link";
import {ArrowRight} from 'lucide-react';
import Head from 'next/head';
import Image from 'next/image';
import {useState} from 'react';
import wishlistIllustration from '../../public/assets/images/Thoughtful Wishlist Shopping Illustration.webp';
import {Cards} from '../components/Cards';
import {PhoneVerification} from '../components/PhoneVerification';
import {SiteFooter} from '../components/SiteFooter';
import {SiteHeader} from '../components/SiteHeader';
import {useWishlist} from '../components/Wishlist';
import {wishlistPageProps} from '../catalogue/wishlist';

export const getServerSideProps = wishlistPageProps('wishlist');

export default function Wishlist() {
  const {cars, status, message, refresh} = useWishlist();
  const [dismissed, setDismissed] = useState(false);
  const guest = status === 'guest';

  return (
    <div className="public-layout">
      <Head><title>Your wishlist | NU by Nippon</title></Head>
      <SiteHeader/>
      {cars.length > 0 ? (
        <main className="catalogue-page">
          <h1>Your wishlist</h1>
          <Cards cars={cars}/>
        </main>
      ) : (
        <main className="flex flex-1 flex-col items-center justify-center px-5 pt-6 pb-12 text-center md:pb-14">
          <Image
            src={wishlistIllustration}
            alt=""
            sizes="(max-width: 480px) 80vw, 384px"
            className="h-auto w-[80vw] max-w-sm"
            loading="eager"
          />
          <h1 className="text-headline-lg-mobile md:text-headline-lg">
            {guest || message ? 'Your wishlist' : 'Your wishlist is empty'}
          </h1>
          <p className="mt-2 max-w-md text-pretty text-body-lg text-light-on-surface-variant">
            {guest ? 'Sign in to see the cars you’ve saved.' : message || 'Tap the heart on any car to save it here for later.'}
          </p>
          {guest && (
            <button type="button" aria-haspopup="dialog" onClick={() => setDismissed(false)}
              className="mt-4 font-semibold text-light-primary underline underline-offset-4">
              Sign in
            </button>
          )}
          <Link
            href="/used-cars"
            className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-light-primary px-6 py-3 text-label-lg text-white transition-colors hover:bg-light-on-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-light-primary"
          >
            Explore more cars
            <ArrowRight size={18} aria-hidden="true"/>
          </Link>
        </main>
      )}
      <SiteFooter/>
      {guest && !dismissed && (
        <PhoneVerification purpose="wishlist" onCancel={() => setDismissed(true)} onVerified={() => refresh()}/>
      )}
    </div>
  );
}
