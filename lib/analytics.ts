'use client';
import {posthogConfig} from './posthog-config.mjs';
import {ANALYTICS_OPT_OUT,analyticsAllowed,entryChannel,sanitizeAnalyticsEvent} from './analytics-policy.mjs';
import type {PostHog} from 'posthog-js/dist/module.slim.no-external';
type Fields=Record<string,string|number|boolean|null|undefined>;
const token=process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN,host=process.env.NEXT_PUBLIC_POSTHOG_HOST||'https://us.i.posthog.com';
let optOutOverride:boolean|undefined;
let sdk:PostHog|undefined,starting:Promise<void>|undefined,scheduled=false;
let context:Fields={page_type:'home',page_path:'/',schema_version:1};
const queue:{event:string;properties:Fields;time:Date}[]=[];
export function privacySignal(){return typeof navigator!=='undefined'&&(navigator.doNotTrack==='1'||(navigator as Navigator&{globalPrivacyControl?:boolean}).globalPrivacyControl===true);}
export function analyticsOptedOut(){if(optOutOverride!==undefined)return optOutOverride;try{return localStorage.getItem(ANALYTICS_OPT_OUT)==='true';}catch{return false;}}
function allowed(){return typeof window!=='undefined'&&analyticsAllowed({key:token,hostname:window.location.hostname,production:process.env.NODE_ENV==='production',optOut:analyticsOptedOut(),privacySignal:privacySignal()});}
export function setAnalyticsOptOut(optOut:boolean){optOutOverride=optOut;try{localStorage.setItem(ANALYTICS_OPT_OUT,String(optOut));}catch{}queue.length=0;if(optOut)sdk?.opt_out_capturing();else if(!privacySignal()){sdk?.opt_in_capturing({captureEventName:false});scheduled=false;scheduleAnalytics();}}
export function analyticsId(){return typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():Math.random().toString(36).slice(2)+Date.now().toString(36);}
export function capture(event:string,properties:Fields={}){
 if(!allowed())return;
 const clean=sanitizeAnalyticsEvent(event,{...context,...properties});if(!clean)return;
 const item={event,properties:clean,time:new Date()};
 if(sdk)sdk.capture(event,clean,{timestamp:item.time});else{if(queue.length>=150)queue.shift();queue.push(item);if(!scheduled)scheduleAnalytics();}
}
export function setAnalyticsPage(page_type:'home'|'catalog'|'part'|'walkthrough',model_id?:string){
 context={...context,model_id,page_type,page_path:page_type==='part'&&model_id?`/parts/${model_id}`:page_type==='catalog'?'/parts':page_type==='walkthrough'?'/walkthrough':'/'};
 capture('$pageview');
}
export function setAnalyticsModel(model_id:string){context={...context,model_id};}
async function initialize(){
 if(!allowed()||sdk)return;
 if(starting)return starting;
 starting=(async()=>{
  const {default:posthog}=await import('posthog-js/dist/module.slim.no-external');
  if(!allowed())return;
  posthog.init(token!,posthogConfig(host,allowed));
  sdk=posthog;
  if(!allowed()){queue.length=0;posthog.opt_out_capturing();return;}
  for(const item of queue.splice(0))posthog.capture(item.event,item.properties,{timestamp:item.time});
 })().catch(()=>{queue.length=0;scheduled=false;}).finally(()=>{starting=undefined;});
 return starting;
}
export function scheduleAnalytics(){
 if(scheduled||!allowed())return;scheduled=true;
 let returning=false;
 try{const known=sessionStorage.getItem('car360-visit-returning');if(known!==null)returning=known==='true';else{returning=localStorage.getItem('car360-visited')==='true';sessionStorage.setItem('car360-visit-returning',String(returning));localStorage.setItem('car360-visited','true');}}catch{}
 context={...context,entry_channel:entryChannel(document.referrer),device_class:window.matchMedia('(pointer: coarse)').matches?'mobile_or_tablet':'desktop',returning_visitor:returning};
 // Page effects can queue events before the bootstrap effect; enrich them once.
 for(const item of queue)item.properties={...context,...item.properties};
 const start=()=>{if('requestIdleCallback' in window)window.requestIdleCallback(()=>void initialize(),{timeout:2500});else setTimeout(()=>void initialize(),0);};
 if(document.readyState==='complete')start();else window.addEventListener('load',start,{once:true});
}
