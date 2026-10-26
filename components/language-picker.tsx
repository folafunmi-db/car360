'use client';
import {useEffect,useId,useRef,useState} from 'react';
import {Languages,Check} from 'lucide-react';
import {languages} from '@/lib/language.mjs';
import {useI18n} from './i18n';
export default function LanguagePicker(){
 const {locale,setLocale,t}=useI18n(),[open,setOpen]=useState(false),root=useRef<HTMLDivElement>(null),button=useRef<HTMLButtonElement>(null),id=useId();
 useEffect(()=>{if(!open)return;function outside(event:PointerEvent){if(!root.current?.contains(event.target as Node))setOpen(false);}function escape(event:KeyboardEvent){if(event.key==='Escape'){event.stopPropagation();setOpen(false);button.current?.focus();}}document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape);return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape);};},[open]);
 return <div className="language-picker" ref={root}><button type="button" className="language-trigger" ref={button} aria-label={t('Choose language')} title={t('Choose language')} aria-expanded={open} aria-controls={id} onClick={()=>setOpen(value=>!value)}><Languages size={17}/><span>{locale.toUpperCase()}</span></button>{open?<div className="language-menu" id={id} role="group" aria-label={t('Choose language')}>{languages.map(language=><button key={language.code} type="button" lang={language.code} aria-pressed={locale===language.code} onClick={()=>{setLocale(language.code);setOpen(false);button.current?.focus();}}><span>{language.name}</span>{locale===language.code?<Check size={14}/>:null}</button>)}</div>:null}</div>;
}
