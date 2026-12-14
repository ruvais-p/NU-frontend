import type {AppProps} from 'next/app';
import {WishlistProvider} from '../components/Wishlist';
import '../tailwind.css';
import '../styles/common.css';
import '../styles/header.css';

export default function App({Component, pageProps}: AppProps) {
  return <WishlistProvider><Component {...pageProps}/></WishlistProvider>;
}
