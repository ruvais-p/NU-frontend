export type Car = {id:string;make:string;model:string;variant:string;year:number;price:number;km:number;fuel:string;bodyType:string;gear:string;color:string;rto:string;seats:number;city:string;owner:number;status:string;waitlist:boolean;family:string;equipment:string[];imageUrl:string;biddingAmount?:number;originalPrice?:number;hub?:string;token?:number;reasons?:string[][];assured?:boolean};
export type Filters = {groups:Record<string,[string,string[]]>;topBrands:string[];otherBrands:string[];years:number[];distances:number[];transmissions:Record<string,string[]>;guides:Record<string,string>;models:Record<string,string[]>;maxPrice:number};
export type Results={items:Car[];total:number;page:number;limit:number};
export const slug=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
export const money=(n:number)=>'₹'+n.toLocaleString('en-IN');
export class ApiError extends Error {constructor(public status:number,message:string){super(message);}}
export async function api<T>(path:string,options:RequestInit={}):Promise<T>{
 const origin=typeof window==='undefined'?(process.env.API_ORIGIN||'http://127.0.0.1:4000'):'';
 const res=await fetch(origin+'/api/v1'+path,{...options,credentials:'same-origin',headers:{...options.headers,...(options.body?{'Content-Type':'application/json'}:{})}});
 if(!res.ok)throw new ApiError(res.status,(await res.json().catch(()=>({}))).message||'Service unavailable.');
 return res.json();
}
