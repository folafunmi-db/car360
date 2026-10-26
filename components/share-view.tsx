'use client';

import {Text,useI18n} from '@/components/i18n';

import { useState } from 'react';
import { Share2, X } from 'lucide-react';
export default function ShareView({onCapture,disabled}:{onCapture:()=>string;disabled:boolean}){
 const {t}=useI18n();
 const [url,setUrl]=useState(''),[copied,setCopied]=useState(false);
 async function share(){const link=onCapture();setUrl(link);setCopied(false);try{await navigator.clipboard.writeText(link);setCopied(true);}catch{/* The selectable URL remains available when clipboard permission is unavailable. */}}
 return <div className="share-view"><button className="icon-btn" disabled={disabled} onClick={()=>void share()} aria-label={t("Share current view")} title={t("Share current view")}><Share2 size={16}/></button>{url?<div className="share-popover"><div><strong><Text value={copied?'Link copied':'Share this view'}/></strong><button aria-label={t("Close share link")} onClick={()=>setUrl('')}><X size={13}/></button></div><p><Text value={"Includes this part, selection, camera, explosion and cross-section."}/></p><input readOnly aria-label={t("Shareable view link")} value={url} onFocus={e=>e.currentTarget.select()}/><span role="status"><Text value={copied?'Ready to paste.':'Select and copy the link.'}/></span></div>:null}</div>;
}
