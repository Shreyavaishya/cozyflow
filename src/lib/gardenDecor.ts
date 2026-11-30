import type { FocusSession } from '@/store/useStore';
import { PLANT_SECONDS } from './garden';
export const POTS = [
 {id:'terracotta',name:'Terracotta',color:'#bd8065',pro:false}, {id:'ivory',name:'Ivory Ceramic',color:'#ded6c5',pro:false}, {id:'sage',name:'Sage Green',color:'#8da48a',pro:false}, {id:'midnight',name:'Midnight',color:'#454b59',pro:true}, {id:'rose',name:'Rose Ceramic',color:'#d4a2a5',pro:true}, {id:'sand',name:'Golden Sand',color:'#c7ab77',pro:true},
] as const;
export const ENVIRONMENTS = [
 {id:'shelf',name:'Cozy Shelf',pro:false,background:'linear-gradient(180deg,#eee3d4,#c8a88b)'}, {id:'window',name:'Morning Window',pro:false,background:'linear-gradient(135deg,#e6f2ef,#f8e7b8)'}, {id:'greenhouse',name:'Secret Greenhouse',pro:true,background:'linear-gradient(135deg,#b5d1b1,#547c65)'}, {id:'moon',name:'Moonlit Garden',pro:true,background:'linear-gradient(135deg,#28334d,#777c9c)'},
] as const;
export type GardenDecor = Record<string,{value:string; updatedAt:number}>;
export function mergeGardenDecor(a:GardenDecor={},b:GardenDecor={}):GardenDecor {
 const result={...a};
 for(const [key,next] of Object.entries(b)) { const old=result[key]; if(!old || next.updatedAt>old.updatedAt || (next.updatedAt===old.updatedAt && next.value>old.value)) result[key]=next; }
 return result;
}
export function maturityDates(history:readonly FocusSession[],limit:number):number[] {
 const seen=new Set<string>(); const dates:number[]=[]; let total=0;
 for(const s of [...history].sort((a,b)=>a.endedAt-b.endedAt || a.id.localeCompare(b.id))) {
  if(s.status!=='completed'||!Number.isFinite(s.seconds)||s.seconds<=0||seen.has(s.id)) continue;
  seen.add(s.id); total+=s.seconds;
  while(dates.length<limit && dates.length<Math.floor(total/PLANT_SECONDS)) dates.push(s.endedAt);
  if(dates.length>=limit) break;
 }
 return dates;
}
