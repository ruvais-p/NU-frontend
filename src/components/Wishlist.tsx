import {createContext,useContext,useState,useEffect,useRef,ReactNode,FormEvent} from 'react';
import {api,ApiError,Car} from '../catalogue/api';
type State={cars:Car[];ready:boolean;message:string;toggle:(id:string)=>void;busy:boolean};
const Context=createContext<State|null>(null);
export const useWishlist=()=>useContext(Context)!;
export function WishlistProvider({children}:{children:ReactNode}){
 const [cars,setCars]=useState<Car[]>([]),[ready,setReady]=useState(false),[message,setMessage]=useState('');
 const [pending,setPending]=useState(''),[phone,setPhone]=useState(''),[code,setCode]=useState(''),[sent,setSent]=useState(false),[busy,setBusy]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null);
 const reload=async()=>setCars((await api<{items:Car[]}>('/me/wishlist')).items);
 useEffect(()=>{reload().catch(e=>{if(e.status!==401)setMessage('Wishlist unavailable.');}).finally(()=>setReady(true));},[]);
 useEffect(()=>{if(pending&&!dialog.current?.open)dialog.current?.showModal();},[pending]);
 function close(){dialog.current?.close();setPending('');setCode('');setSent(false);setMessage('');}
 async function toggle(id:string){
   if(busy)return;setBusy(true);setMessage('');
   try{await api('/me/wishlist/'+id,{method:cars.some(c=>c.id===id)?'DELETE':'PUT'});await reload();}
   catch(e){if(e instanceof ApiError&&e.status===401)setPending(id);else setMessage('Could not update your wishlist. Try again.');}
   finally{setBusy(false);}
 }
 async function submit(e:FormEvent){
   e.preventDefault();if(busy)return;setBusy(true);setMessage('');
   try{
     if(!sent){await api('/auth/otp/request',{method:'POST',body:JSON.stringify({phone})});setSent(true);}
     else{const session=await api<{token:string}>('/auth/otp/verify',{method:'POST',body:JSON.stringify({phone,code})});await api('/me/wishlist/'+pending,{method:'PUT',headers:{Authorization:'Bearer '+session.token}});await reload();close();}
   }catch(err){setMessage(err instanceof Error?err.message:'Please try again.');}
   finally{setBusy(false);}
 }
 return <Context.Provider value={{cars,ready,message,toggle,busy}}>{children}
 {!pending&&message&&<p className="notice" role="status">{message}</p>}
 <dialog className="authDialog otpDialog" ref={dialog} aria-labelledby="otp-title" onCancel={e=>{e.preventDefault();if(!busy)close();}}>
 <img className="otpIllustration" src="/assets/images/otp-verification.png" width="1536" height="1024" alt="A customer securely entering a verification code on a phone"/>
 <form className="otpForm" onSubmit={submit}>
 <span className="otpEyebrow">NU BY NIPPON · SECURE SIGN IN</span>
 <h2 id="otp-title">{sent?'Verify your number':'Save your favourite car'}</h2>
 <p className="otpDescription">{sent?'Enter the 6-digit code sent to your mobile number.':'Verify your mobile number to save cars and keep your shortlist in sync.'}</p>
 {!sent?<label htmlFor="otp-phone">Mobile number<input id="otp-phone" type="tel" value={phone} onChange={e=>setPhone(e.target.value)} autoComplete="tel" inputMode="tel" placeholder="+91 98765 43210" required/></label>:<label htmlFor="otp-code">Verification code<input id="otp-code" value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,'').slice(0,6))} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} placeholder="••••••" required/></label>}
 {message&&<p className="otpMessage" role="alert">{message}</p>}
 <button className="otpPrimary" disabled={busy}>{busy?'Please wait…':sent?'Verify and save':'Send verification code'}</button>
 {sent&&<button className="otpResend" type="button" disabled={busy} onClick={()=>{setSent(false);setCode('');setMessage('');}}>Change number or resend code</button>}
 <button className="otpCancel" type="button" disabled={busy} onClick={close}>Cancel</button>
 <small className="otpPrivacy">Your number is used to secure your saved cars.</small>
 </form></dialog></Context.Provider>;
}
export function SaveButton({id,label}:{id:string;label:string}){
 const {cars,busy,toggle,ready}=useWishlist(), saved=cars.some(c=>c.id===id);
 return <button type="button" disabled={!ready||busy} className="saveCar" aria-label={(saved?'Remove ':'Save ')+label} aria-pressed={saved} onClick={()=>toggle(id)}>{saved?'♥':'♡'}</button>;
}
