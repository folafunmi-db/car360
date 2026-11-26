'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import {DARK_QUERY,THEME_KEY,nextThemePreference,normalizeThemePreference,resolveTheme,type ThemePreference} from '@/lib/theme.mjs';

function readPreference():ThemePreference{
 try{return normalizeThemePreference(localStorage.getItem(THEME_KEY));}catch{return 'system';}
}

export const themeActionLabel={system:'Follow system theme',light:'Use light theme',dark:'Use dark theme'} as const;

/** System, light or dark theme. Follows OS changes in system mode and stays in step across tabs. */
export function useTheme(){
 const [preference,setPreference]=useState<ThemePreference>('system'),[systemDark,setSystemDark]=useState(false);
 const current=useRef<ThemePreference>('system');
 const apply=useCallback((next:ThemePreference)=>{
  const osDark=window.matchMedia(DARK_QUERY).matches;
  current.current=next;
  document.documentElement.dataset.theme=resolveTheme(next,osDark);
  setPreference(next);setSystemDark(osDark);
 },[]);
 useEffect(()=>{
  apply(readPreference());
  const media=window.matchMedia(DARK_QUERY);
  const system=()=>apply(current.current);
  const storage=(event:StorageEvent)=>{if(event.key===THEME_KEY||event.key===null)apply(normalizeThemePreference(event.newValue));};
  media.addEventListener('change',system);window.addEventListener('storage',storage);
  return()=>{media.removeEventListener('change',system);window.removeEventListener('storage',storage);};
 },[apply]);
 const cycle=useCallback(()=>{
  const next=nextThemePreference(current.current,window.matchMedia(DARK_QUERY).matches);
  try{if(next==='system')localStorage.removeItem(THEME_KEY);else localStorage.setItem(THEME_KEY,next);}catch{}
  apply(next);
 },[apply]);
 return {preference,dark:resolveTheme(preference,systemDark)==='dark',upcoming:nextThemePreference(preference,systemDark),cycle};
}
