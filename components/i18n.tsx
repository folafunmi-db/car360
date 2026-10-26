'use client';

import {createContext,useContext,useEffect,useMemo,useState,type ReactNode} from 'react';
import {LANGUAGE_KEY,normalizeLanguage,translateText} from '@/lib/language.mjs';

type Locale='en'|'es'|'fr'|'de'|'pt';
const Context=createContext({locale:'en' as Locale,setLocale:(_value:string)=>{},t:(text:string)=>text});

export function LanguageProvider({children}:{children:ReactNode}){
 const [locale,update]=useState<Locale>('en');
 useEffect(()=>{
  let saved:string|null=null;
  try{saved=localStorage.getItem(LANGUAGE_KEY);}catch{}
  update(normalizeLanguage(saved??navigator.language) as Locale);
  function sync(event:StorageEvent){
   if(event.key===LANGUAGE_KEY||event.key===null)update(normalizeLanguage(event.newValue??navigator.language) as Locale);
  }
  window.addEventListener('storage',sync);
  return()=>window.removeEventListener('storage',sync);
 },[]);
 useEffect(()=>{document.documentElement.lang=locale;},[locale]);
 const value=useMemo(()=>({
  locale,
  setLocale:(value:string)=>{
   const next=normalizeLanguage(value) as Locale;
   update(next);
   try{localStorage.setItem(LANGUAGE_KEY,next);}catch{}
  },
  t:(text:string)=>translateText(text,locale) as string,
 }),[locale]);
 // Keep the provider stable: changing language must not remount WebGL viewers
 // or restart shared downloads and walkthrough playback.
 return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useI18n(){return useContext(Context);}
export function Text({value}:{value:ReactNode}){
 const {t}=useI18n();
 return typeof value==='string'?t(value):value;
}
