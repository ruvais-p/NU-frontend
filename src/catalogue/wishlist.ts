import type {GetServerSideProps} from 'next';
import {api, ApiError, type Car} from './api';

type Account = {
  name: string | null;
  phone: string;
  bookings: {car: Car; requestedAt: string}[];
};
type WishlistResponse = {signedIn: boolean; items: Car[]; account?: Account};
export type WishlistData = {
  status: 'guest' | 'signedIn' | 'error';
  cars: Car[];
  account: Account | null;
  message: string;
};

export const guestWishlist: WishlistData = {status: 'guest', cars: [], account: null, message: ''};

export async function loadWishlist(includeAccount: boolean, options: RequestInit = {}): Promise<WishlistData> {
  try {
    const path = includeAccount ? '/me/account' : '/me/wishlist';
    const {signedIn, items, account} = await api<WishlistResponse>(path, options);
    if (!signedIn) return guestWishlist;
    return {
      status: 'signedIn',
      cars: items,
      account: account ? {...account, phone: account.phone.slice(-4)} : null,
      message: '',
    };
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return guestWishlist;
    return {
      ...guestWishlist,
      status: 'error',
      message: includeAccount ? 'Could not load your account.' : 'Wishlist unavailable.',
    };
  }
}

export function wishlistPageProps(page: 'account' | 'wishlist'): GetServerSideProps<{initialWishlist: WishlistData}> {
  return async ({req, res}) => {
    res.setHeader('Cache-Control', 'private, no-store');
    const session = req.cookies.nu_session;
    const initialWishlist = session
      ? await loadWishlist(page === 'account', {
          headers: {Authorization: 'Bearer ' + session},
          cache: 'no-store',
        })
      : guestWishlist;
    return {props: {initialWishlist}};
  };
}
