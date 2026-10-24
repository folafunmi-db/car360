'use client';
import { ChevronLeft, ChevronRight, Layers3, Play, X } from 'lucide-react';
import { assemblies, type Assembly } from '@/lib/catalog';
import { relatedIds, systemFor } from '@/lib/learning-map.mjs';
import type { ComponentGroup } from '@/lib/types';
export function RelatedParts({asset,onChoose}:{asset:Assembly;onChoose:(id:string)=>void}){
 const ids=relatedIds(asset,assemblies);
 return <section className="related-parts" aria-label="Related parts"><h4>Related by function</h4><div>{ids.map(id=>{const a=assemblies.find(a=>a.id===id)!;return <button key={id} onClick={()=>onChoose(id)}>{a.title}</button>;})}</div></section>;
}
export function SystemView({asset,onChoose}:{asset:Assembly;onChoose:(id:string)=>void}){
 const system=systemFor(asset.category);
 return <section className="system-view"><span className="eyebrow accent">FOLLOW THE CONNECTIONS</span><h3>{system.title}<span>.</span></h3><p className="body-copy">{system.description}</p><ol className="system-flow">{system.nodes.map((node,i)=>{const a=assemblies.find(a=>a.id===node.id);if(!a)return null;return <li key={node.id}><button onClick={()=>onChoose(a.id)} aria-current={a.id===asset.id?'true':undefined}><span className="flow-index">{String(i+1).padStart(2,'0')}</span><span><strong>{a.title}</strong><small>{node.role}</small></span></button></li>;})}</ol><p className="tool-note">Typical functional relationships; the sequence is not a plumbing diagram or verified vehicle fitment.</p></section>;
}
export function ComponentGroups({groups,active,onChoose}:{groups:ComponentGroup[];active:string|null;onChoose:(id:string)=>void}){
 return <section className="component-groups" aria-label="Named component groups"><h4>Named groups <span>{groups.length}</span></h4>{groups.length?<><div>{groups.map(g=><button key={g.id} aria-pressed={active===g.id} onClick={()=>onChoose(g.id)}><Layers3 size={13}/><span><strong>{g.label}</strong><small>{g.confidence} · {g.ids.length} {g.ids.length===1?'region':'regions'}</small></span></button>)}</div><p className="tool-note">Source-named groups collect geometry, which may span multiple physical pieces.</p></>:<p className="tool-note">Component identities have not been verified for this model. Its geometry remains selectable below.</p>}</section>;
}
export type GuideStep={title:string;body:string;group:string|null;explosion:number;car?:boolean};
export function GuidedBreakdown({steps,index,onStep,onClose,disabled}:{steps:GuideStep[];index:number|null;onStep:(n:number)=>void;onClose:()=>void;disabled:boolean}){
 if(index===null)return <button className="start-guide" onClick={()=>onStep(0)} disabled={disabled}><Play size={13}/>Guided breakdown<span>Explore one piece at a time</span></button>;
 const step=steps[index];if(!step)return null;
 return <section className="guided-breakdown" aria-label="Guided breakdown"><div className="guide-heading"><span className="mono">GUIDED BREAKDOWN · {index+1} / {steps.length}</span><button aria-label="Close guided breakdown" onClick={onClose}><X size={14}/></button></div><div className="lesson-viewport"><div key={index} className="lesson-copy"><h4>{step.title}</h4><p>{step.body}</p></div></div><div className="guide-navigation"><button disabled={disabled||index===0} onClick={()=>onStep(index-1)}><ChevronLeft size={14}/>Previous</button><button disabled={disabled} onClick={()=>index===steps.length-1?onClose():onStep(index+1)}>{index===steps.length-1?'Finish':'Next'}<ChevronRight size={14}/></button></div><p className="tool-note">Illustrative inspection, not a removal sequence.</p></section>;
}
