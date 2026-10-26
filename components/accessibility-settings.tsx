'use client';
import {Text,useI18n} from '@/components/i18n';

import {analyticsOptedOut,setAnalyticsOptOut,privacySignal} from '@/lib/analytics';
import {useEffect,useId,useRef,useState} from 'react';
import {Settings2,Type,Contrast,Wind,AlignLeft,Underline,RotateCcw,Activity,X} from 'lucide-react';
import {ACCESSIBILITY_KEY,applyAccessibility,defaultAccessibility,normalizeAccessibility,parseAccessibility} from '@/lib/accessibility.mjs';
type Preferences={textSize:string;contrast:boolean;reducedMotion:boolean;readingSpace:boolean;underlineLinks:boolean};
const options=[
 {key:'contrast',title:'Higher contrast',description:'Make text and borders easier to see.',Icon:Contrast},
 {key:'reducedMotion',title:'Reduce motion',description:'Limit animations and camera movement. Your device preference is always respected.',Icon:Wind},
 {key:'readingSpace',title:'More reading space',description:'Add space between lines in explanations.',Icon:AlignLeft},
 {key:'underlineLinks',title:'Underline links',description:'Make links easier to recognise.',Icon:Underline},
] as const;
export default function AccessibilitySettings(){
 const {t}=useI18n();
 const [settings,setSettings]=useState<Preferences>({...defaultAccessibility}),[open,setOpen]=useState(false);
 const [shareUsage,setShareUsage]=useState(true),[privacyDisabled,setPrivacyDisabled]=useState(false);
 useEffect(()=>{setShareUsage(!analyticsOptedOut());setPrivacyDisabled(privacySignal());},[]);
 const dialog=useRef<HTMLDialogElement>(null),titleId=useId(),descriptionId=useId();
 useEffect(()=>{
  function restore(){let value=null;try{value=localStorage.getItem(ACCESSIBILITY_KEY);}catch{}const saved=parseAccessibility(value);setSettings(saved);applyAccessibility(saved,document.documentElement);}
  restore();function sync(event:StorageEvent){if(event.key===ACCESSIBILITY_KEY||event.key===null)restore();}
  window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync);
 },[]);
 useEffect(()=>{if(open&&!dialog.current?.open)dialog.current?.showModal();else if(!open)dialog.current?.close();},[open]);
 function update(value:Preferences){const next=normalizeAccessibility(value);setSettings(next);applyAccessibility(next,document.documentElement);try{localStorage.setItem(ACCESSIBILITY_KEY,JSON.stringify(next));}catch{}}
 return <><button className="icon-btn" aria-label={t("Accessibility settings")} title={t("Settings")} aria-haspopup="dialog" aria-expanded={open} onClick={()=>setOpen(true)}><Settings2 size={18}/></button><dialog ref={dialog} className="settings-dialog" aria-labelledby={titleId} aria-describedby={descriptionId} onCancel={()=>setOpen(false)} onClose={()=>setOpen(false)} onClick={event=>{if(event.target===event.currentTarget)setOpen(false);}}><div className="settings-sheet"><div className="settings-heading"><div><span className="eyebrow"><Text value={"MAKE YOURSELF COMFORTABLE"}/></span><h2 id={titleId}><Text value={"Settings"}/><span>.</span></h2></div><button autoFocus className="icon-btn" aria-label={t("Close settings")} onClick={()=>setOpen(false)}><X size={20}/></button></div><p id={descriptionId}><Text value={"Adjust Car360 to suit the way you read and explore."}/></p><fieldset className="text-size-setting"><legend><Type size={17}/><Text value={"Text size"}/></legend><div className="text-size-options">{[{value:'normal',label:'Default'},{value:'larger',label:'Larger'},{value:'largest',label:'Largest'}].map(option=><label key={option.value}><input type="radio" name="text-size" value={option.value} checked={settings.textSize===option.value} onChange={()=>update({...settings,textSize:option.value})}/><span><Text value={option.label}/></span></label>)}</div><p className="settings-preview"><Text value={"A closer look at what moves you."}/></p></fieldset><div className="settings-options">{options.map(({key,title,description,Icon})=><label className="settings-option" key={key}><Icon size={18} aria-hidden="true"/><span><strong><Text value={title}/></strong><small><Text value={description}/></small></span><input type="checkbox" role="switch" checked={settings[key]} onChange={event=>update({...settings,[key]:event.target.checked})}/></label>)}</div><label className="settings-option"><Activity size={18} aria-hidden="true"/><span><strong><Text value={"Usage analytics"}/></strong><small><Text value={privacyDisabled?'Disabled by your browser privacy preference.':'Help improve search, learning and model loading. Search text and recordings aren’t collected.'}/></small></span><input type="checkbox" role="switch" checked={shareUsage&&!privacyDisabled} disabled={privacyDisabled} onChange={event=>{setShareUsage(event.target.checked);setAnalyticsOptOut(!event.target.checked);}}/></label><div className="settings-footer"><span><Text value={"Saved in this browser automatically."}/></span><button onClick={()=>update({...defaultAccessibility})}><RotateCcw size={14}/><Text value={"Reset settings"}/></button></div></div></dialog></>;
}
