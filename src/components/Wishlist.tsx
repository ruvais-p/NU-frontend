import {createContext, useCallback, useContext, useEffect, useState, ReactNode} from 'react';
import {PhoneVerification} from './PhoneVerification';
import {guestWishlist, loadWishlist, type WishlistData} from '../catalogue/wishlist';
import {api, ApiError} from '../catalogue/api';

type State = Omit<WishlistData, 'status'> & {
  status: WishlistData['status'] | 'loading';
  toggle: (id: string) => void;
  busy: boolean;
  refresh: () => Promise<void>;
};

const Context = createContext<State | null>(null);
export const useWishlist = () => useContext(Context)!;

type ProviderProps = {
  children: ReactNode;
  includeAccount?: boolean;
  initialWishlist?: WishlistData;
};

export function WishlistProvider({children, includeAccount = false, initialWishlist}: ProviderProps) {
  const [data, setData] = useState<WishlistData | null>(initialWishlist ?? null);
  const {cars, account, message} = data ?? guestWishlist;
  const status = data?.status ?? 'loading';
  const [pending, setPending] = useState('');
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async (signal?: AbortSignal) => {
    const result = await loadWishlist(includeAccount, {signal});
    if (!signal?.aborted) setData(result);
  }, [includeAccount]);

  useEffect(() => {
    if (initialWishlist) return;
    const controller = new AbortController();
    void refresh(controller.signal);
    return () => controller.abort();
  }, [initialWishlist, refresh]);

  async function toggle(id: string) {
    if (busy || !data) return;
    const removing = cars.some(car => car.id === id);
    setBusy(true);
    setData({...data, message: ''});
    try {
      await api('/me/wishlist/' + id, {method: removing ? 'DELETE' : 'PUT'});
      await refresh();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setData(guestWishlist);
        if (!removing) setPending(id);
      } else {
        setData({...data, message: 'Could not update your wishlist. Try again.'});
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <Context.Provider value={{cars, account, status, message, toggle, busy, refresh}}>
      {children}
      {!pending && message && !(includeAccount && status === 'error') && <p className="notice" role="status">{message}</p>}
      {pending && <PhoneVerification
        onCancel={() => setPending('')}
        onVerified={async ({token}) => {
          await api('/me/wishlist/' + pending, {method: 'PUT', headers: {Authorization: 'Bearer ' + token}});
          await refresh();
          setPending('');
        }}
      />}
    </Context.Provider>
  );
}

export function SaveButton({id, label}: {id: string; label: string}) {
  const {cars, busy, toggle, status} = useWishlist();
  const saved = cars.some(car => car.id === id);
  return <button type="button" disabled={status === 'loading' || busy} className="saveCar"
    aria-label={(saved ? 'Remove ' : 'Save ') + label} aria-pressed={saved}
    onClick={() => toggle(id)}>{saved ? '♥' : '♡'}</button>;
}
