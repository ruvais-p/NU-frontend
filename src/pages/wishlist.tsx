import {SiteFooter} from "../components/SiteFooter";
import {SiteHeader} from '../components/SiteHeader';
import Head from 'next/head';
import {Cards} from '../components/Cards';
import {useWishlist} from '../components/Wishlist';
export default function Wishlist(){
 const {cars,ready,message}=useWishlist();
 return <><Head><title>Your wishlist | NU by Nippon</title></Head><SiteHeader/><main className="catalogue-page"><h1>Your wishlist</h1>{!ready?<p>Loading wishlist…</p>:cars.length?<Cards cars={cars}/>:<p>{message||'Your wishlist is empty.'} <a href="/used-cars">Browse cars</a></p>}</main><SiteFooter/></>;
}
