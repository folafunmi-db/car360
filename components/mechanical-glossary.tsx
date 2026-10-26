'use client';

import {localizedGlossarySegments,searchLocalizedGlossary} from '@/lib/localized-glossary.mjs';
import {Text,useI18n} from '@/components/i18n';

import {capture,analyticsId} from '@/lib/analytics';
import {createContext,useCallback,useContext,useEffect,useId,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import type {ReactNode} from 'react';
import {BookOpen,Search,X} from 'lucide-react';
import {glossarySegments} from '@/lib/mechanical-glossary.mjs';
type GlossaryEntry={term:string;definition:string;example:string};
type TooltipEntry={entry:GlossaryEntry;anchor:HTMLButtonElement};
const GlossaryContext=createContext<{open:(term?:string)=>void;show:(entry:GlossaryEntry,anchor:HTMLButtonElement)=>void;hide:()=>void;active:HTMLButtonElement|null;tooltipId:string}>({open:()=>{},show:()=>{},hide:()=>{},active:null,tooltipId:''});
function DefinitionTooltip({id,entry,anchor,onDismiss,onEnter,onLeave}:{id:string;entry:GlossaryEntry;anchor:HTMLButtonElement;onDismiss:()=>void;onEnter:()=>void;onLeave:()=>void}){
 const {t}=useI18n();
 useEffect(()=>{const timer=setTimeout(()=>capture('glossary_term_viewed',{term:entry.term,source:'tooltip'}),350);return()=>clearTimeout(timer);},[entry.term]);
 const ref=useRef<HTMLDivElement>(null),[position,setPosition]=useState<{left:number;top:number}|null>(null);
 useLayoutEffect(()=>{const node=ref.current;if(!node)return;const rect=anchor.getBoundingClientRect(),box=node.getBoundingClientRect(),above=rect.top-box.height-10;
  setPosition({left:Math.max(12,Math.min(window.innerWidth-box.width-12,rect.left+rect.width/2-box.width/2)),top:Math.max(12,above>=12?above:Math.min(window.innerHeight-box.height-12,rect.bottom+10))});
 },[anchor,entry]);
 useEffect(()=>{function escape(event:KeyboardEvent){if(event.key==='Escape'){event.preventDefault();event.stopPropagation();onDismiss();}}window.addEventListener('scroll',onDismiss,true);window.addEventListener('resize',onDismiss);window.addEventListener('keydown',escape,true);return()=>{window.removeEventListener('scroll',onDismiss,true);window.removeEventListener('resize',onDismiss);window.removeEventListener('keydown',escape,true);};},[onDismiss]);
 return createPortal(<div ref={ref} id={id} role="tooltip" className="glossary-tooltip" style={{left:position?.left??0,top:position?.top??0,visibility:position?'visible':'hidden'}} onPointerEnter={onEnter} onPointerLeave={onLeave}><strong><Text value={entry.term}/></strong><span><Text value={entry.definition}/></span></div>,document.body);
}
function GlossaryTerm({entry,text}:{entry:GlossaryEntry;text:string}){
 const {t}=useI18n();
 const {open,show,hide,active,tooltipId}=useContext(GlossaryContext),ref=useRef<HTMLButtonElement>(null);
 return <button ref={ref} className="glossary-term" onClick={()=>open(entry.term)} onPointerEnter={event=>{if(event.pointerType==='mouse'&&window.matchMedia('(hover: hover)').matches)show(entry,event.currentTarget);}} onPointerLeave={hide} onFocus={event=>{if(event.currentTarget.matches(':focus-visible'))show(entry,event.currentTarget);}} onBlur={hide} aria-describedby={active!==null&&active===ref.current?tooltipId:undefined} aria-label={t(`Define ${entry.term}`)}><Text value={text}/></button>;
}
export function GlossaryText({text}:{text:string}){
 const {t,locale}=useI18n();
 return <>{(locale==='en'?glossarySegments(text):localizedGlossarySegments(t(text),locale)).map((segment,index)=>segment.entry?<GlossaryTerm key={index} entry={segment.entry} text={segment.text}/>:segment.text)}</>;
}
export function GlossaryButton(){
 const {t}=useI18n();const {open}=useContext(GlossaryContext);return <button className="glossary-launch" aria-label={t("Open glossary")} title={t("Glossary")} onClick={()=>open()}><BookOpen size={13}/><span><Text value={"Glossary"}/></span></button>;}
export default function MechanicalGlossary({children}:{children:ReactNode}){
 const {t,locale}=useI18n();
 const [opened,setOpened]=useState(false),[query,setQuery]=useState('');
 const [tooltip,setTooltip]=useState<TooltipEntry|null>(null),tooltipId=useId();
 const dismissTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const keep=useCallback(()=>{if(dismissTimer.current!==null){clearTimeout(dismissTimer.current);dismissTimer.current=null;}},[]);
 const dismiss=useCallback(()=>{keep();setTooltip(null);},[keep]);
 const hide=useCallback(()=>{keep();dismissTimer.current=setTimeout(()=>setTooltip(null),120);},[keep]);
 const show=useCallback((entry:GlossaryEntry,anchor:HTMLButtonElement)=>{keep();setTooltip({entry,anchor});},[keep]);
 useEffect(()=>keep,[keep]);
 const dialog=useRef<HTMLDialogElement>(null),queryEdited=useRef(false);
 const open=useCallback((term?:string)=>{dismiss();queryEdited.current=false;capture('glossary_opened',{source:term?'inline_term':'toolbar'});if(term)capture('glossary_term_viewed',{term,source:'modal'});setQuery(term??'');setOpened(true);},[dismiss]);
 const context=useMemo(()=>({open,show,hide,active:tooltip?.anchor??null,tooltipId}),[open,show,hide,tooltip,tooltipId]);
 const entries=useMemo(()=>searchLocalizedGlossary(query,locale),[query,locale]);
 useEffect(()=>{if(!opened||!queryEdited.current||!query.trim())return;const timer=setTimeout(()=>{const length=query.trim().length;capture('glossary_search',{search_id:analyticsId(),query_length:length<=3?'1-3':length<=10?'4-10':length<=30?'11-30':'31+',result_count:entries.length,...(entries.length===1?{term:entries[0].term}:{})});},650);return()=>clearTimeout(timer);},[opened,query,entries]);
 useEffect(()=>{if(opened&&!dialog.current?.open)dialog.current?.showModal();else if(!opened)dialog.current?.close();},[opened]);
 return <GlossaryContext.Provider value={context}>{children}{tooltip?<DefinitionTooltip id={tooltipId} entry={tooltip.entry} anchor={tooltip.anchor} onDismiss={dismiss} onEnter={keep} onLeave={hide}/>:null}<dialog ref={dialog} className="glossary-dialog" aria-labelledby="glossary-title" onCancel={()=>setOpened(false)} onClose={()=>setOpened(false)} onClick={event=>{if(event.target===event.currentTarget)setOpened(false);}}><div className="glossary-sheet"><div className="glossary-heading"><h2 id="glossary-title"><Text value={"Mechanical glossary"}/><span>.</span></h2><button className="icon-btn" aria-label={t("Close glossary")} onClick={()=>setOpened(false)}><X size={18}/></button></div><p><Text value={"Understand the language of the parts."}/></p><label className="search-input"><Search size={15}/><input autoFocus type="search" aria-label={t("Search glossary")} placeholder={t("Search a term or explanation…")} value={query} onChange={event=>{queryEdited.current=true;setQuery(event.target.value);}}/>{query?<button aria-label={t("Clear glossary search")} onClick={()=>setQuery('')}><X size={14}/></button>:null}</label><div className="glossary-results"><span className="mono" role="status">{entries.length} <Text value={entries.length===1?'TERM':'TERMS'}/></span><dl>{entries.map(entry=><div key={entry.term}><dt><Text value={entry.term}/></dt><dd><Text value={entry.definition}/><p><Text value={entry.example}/></p></dd></div>)}</dl>{!entries.length?<p><Text value={"No matching terms. Try a shorter search."}/></p>:null}</div></div></dialog></GlossaryContext.Provider>;
}
