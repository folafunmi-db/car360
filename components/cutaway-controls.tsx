'use client';
import {Text,useI18n} from '@/components/i18n';

import { FlipHorizontal2, X } from 'lucide-react';
import type { CutawaySettings } from '@/lib/types';
export default function CutawayControls({value,onChange}:{value:CutawaySettings;onChange:(value:CutawaySettings)=>void}){
 const {t}=useI18n();
 return <section className="cutaway-controls" aria-label={t("Cross-section controls")}><div className="cutaway-top"><strong><Text value={"Cross-section"}/></strong><div role="group" aria-label={t("Cutting axis")}>{(['x','y','z'] as const).map(axis=><button key={axis} aria-label={t(`Slice along ${axis.toUpperCase()} axis`)} aria-pressed={value.axis===axis} onClick={()=>onChange({...value,axis})}>{axis.toUpperCase()}</button>)}</div><button className="cutaway-flip" aria-pressed={value.flipped} onClick={()=>onChange({...value,flipped:!value.flipped})}><FlipHorizontal2 size={12}/><Text value={"Flip side"}/></button><button onClick={()=>onChange({...value,enabled:false})} aria-label={t("Close cross-section")}><X size={14}/></button></div><div className="cutaway-slider"><label htmlFor="section-position"><Text value={"Slice position"}/></label><input id="section-position" type="range" min="0" max="100" value={Math.round(value.position*100)} onChange={e=>onChange({...value,position:Number(e.target.value)/100})} aria-valuetext={`${Math.round(value.position*100)} percent along the ${value.axis.toUpperCase()} axis`}/><output htmlFor="section-position">{Math.round(value.position*100)}%</output></div><div className="cutaway-note"><span><Text value={"See inside the model. Cut edges are left open."}/></span><button aria-pressed={value.guide} onClick={()=>onChange({...value,guide:!value.guide})}><Text value={value.guide?'Hide plane':'Show plane'}/></button></div></section>;
}
