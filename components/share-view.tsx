'use client';

import {Text,useI18n} from '@/components/i18n';

import { useEffect, useId, useRef, useState } from 'react';
import { Share2, X } from 'lucide-react';

const GUTTER=12;

export default function ShareView({onCapture,disabled}:{onCapture:()=>string;disabled:boolean}){
 const {t}=useI18n();
 const [url,setUrl]=useState(''),[copied,setCopied]=useState(false);
 const button=useRef<HTMLButtonElement>(null),popover=useRef<HTMLDivElement>(null),input=useRef<HTMLInputElement>(null),id=useId();
 async function share(){const link=onCapture();setUrl(link);setCopied(false);try{await navigator.clipboard.writeText(link);setCopied(true);}catch{/* The selectable URL remains available when clipboard permission is unavailable. */}}
 // A native popover gives Escape, click-outside dismissal and top-layer stacking.
 // The top layer ignores the button's position, so place the panel under it.
 useEffect(()=>{
  const panel=popover.current;if(!url||!panel)return;
  const place=()=>{
   const anchor=button.current?.getBoundingClientRect();if(!anchor)return;
   const width=panel.offsetWidth,left=Math.min(Math.max(GUTTER,anchor.left+anchor.width/2-width/2),window.innerWidth-width-GUTTER);
   panel.style.left=`${left}px`;panel.style.top=`${anchor.bottom+8}px`;
  };
  if(!panel.matches(':popover-open'))panel.showPopover();
  place();input.current?.focus();
  const toggle=(event:Event)=>{
   if((event as ToggleEvent).newState!=='closed')return;
   const focusWasInside=panel.contains(document.activeElement)||document.activeElement===document.body;
   setUrl('');if(focusWasInside)button.current?.focus();
  };
  panel.addEventListener('toggle',toggle);window.addEventListener('resize',place);window.addEventListener('scroll',place,true);
  return()=>{panel.removeEventListener('toggle',toggle);window.removeEventListener('resize',place);window.removeEventListener('scroll',place,true);};
 },[url]);
 return <div className="share-view"><button ref={button} className="icon-btn" disabled={disabled} onClick={()=>void share()} aria-label={t("Share current view")} title={t("Share current view")} aria-expanded={!!url} aria-controls={id}><Share2 size={16}/></button><div ref={popover} id={id} popover="auto" role="dialog" aria-label={t("Share this view")} className="share-popover">{url?<><div><strong><Text value={copied?'Link copied':'Share this view'}/></strong><button type="button" aria-label={t("Close share link")} onClick={()=>popover.current?.hidePopover()}><X size={13}/></button></div><p><Text value={"Includes this part, selection, camera, explosion and cross-section."}/></p><input ref={input} readOnly aria-label={t("Shareable view link")} value={url} onFocus={e=>e.currentTarget.select()}/><span role="status"><Text value={copied?'Ready to paste.':'Select and copy the link.'}/></span></>:null}</div></div>;
}
