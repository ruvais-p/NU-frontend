import type {AppProps} from 'next/app';
import {VehicleRequestProvider} from '../components/VehicleRequest';
import {WishlistProvider} from '../components/Wishlist';
import '../tailwind.css';
import '../styles/common.css';
import '../styles/header.css';

export default function App({Component, pageProps, router}: AppProps) {
  return (
    <WishlistProvider
      key={router.pathname}
      includeAccount={router.pathname === '/account'}
      initialWishlist={pageProps.initialWishlist}
    >
      <VehicleRequestProvider><Component {...pageProps}/></VehicleRequestProvider>
    </WishlistProvider>
  );
}
