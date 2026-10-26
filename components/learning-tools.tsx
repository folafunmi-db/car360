'use client';

import {Text,useI18n} from '@/components/i18n';

import { useEffect, useRef } from 'react';
import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, Layers3, Play, X } from 'lucide-react';
import { assemblies, type Assembly } from '@/lib/catalog';
import { relatedIds, systemFor } from '@/lib/learning-map.mjs';
import type { ComponentGroup, TechnicalReference } from '@/lib/types';
import {componentReferences,technicalSources} from '@/lib/component-research.mjs';
import {componentTeaching} from '@/lib/component-teaching.mjs';
import {GlossaryText} from './mechanical-glossary';
export type ComponentRelationship={verb:string;target:string;group:string|null};
export function RelationshipList({relationships,onChoose}:{relationships:ComponentRelationship[];onChoose?:(id:string)=>void}){
 const {t}=useI18n();
 if(!relationships.length)return null;
 return <dl className="component-relationships" aria-label={t("Typical component relationships")}>{relationships.map((relation,index)=><div key={index}><dt>{relation.verb}</dt><dd>{relation.group&&onChoose?<button onClick={()=>onChoose(relation.group!)}>{relation.target}<ChevronRight size={12}/></button>:<GlossaryText text={relation.target}/>}</dd></div>)}</dl>;
}
export function ComponentRelationships({label,groups,selectedId,onChoose}:{label:string;groups:ComponentGroup[];selectedId?:string;onChoose:(id:string)=>void}){
 const {t}=useI18n();
 const teaching=componentTeaching(label,groups,selectedId??null);
 return <RelationshipList relationships={teaching.relationships} onChoose={onChoose}/>;
}
export function TechnicalReferences({sources=[]}:{sources?:TechnicalReference[]}){
 const {t}=useI18n();
 if(!sources.length)return null;
 return <ul className="technical-references" aria-label={t("Technical references")}>{sources.map(source=><li key={source.url}><a href={source.url} target="_blank" rel="noreferrer"><Text value={source.title}/><ArrowUpRight size={12} aria-hidden="true"/></a></li>)}</ul>;
}
export function ComponentReference({assetId}:{assetId:string}){
 const {t}=useI18n();
 const entries=(componentReferences as Record<string,{label:string;description:string;source:keyof typeof technicalSources}[]>)[assetId]??[];
 if(!entries.length)return null;
 return <section className="component-reference" aria-label={t("Component reference")}><h4><Text value={"Component reference"}/></h4><p className="tool-note"><Text value={"Typical construction. Only named groups above are matched to this model."}/></p><dl>{entries.map(entry=><div key={entry.label}><dt><Text value={entry.label}/></dt><dd><GlossaryText text={entry.description}/> <a href={technicalSources[entry.source].url} target="_blank" rel="noreferrer" aria-label={t(`Reference for ${entry.label}`)}><Text value={"Reference "}/><ArrowUpRight size={12} aria-hidden="true"/></a></dd></div>)}</dl></section>;
}
export function RelatedParts({asset,onChoose}:{asset:Assembly;onChoose:(id:string)=>void}){
 const {t}=useI18n();
 const ids=relatedIds(asset,assemblies);
 return <section className="related-parts" aria-label={t("Related parts")}><h4><Text value={"Related by function"}/></h4><div>{ids.map(id=>{const a=assemblies.find(a=>a.id===id)!;return <button key={id} onClick={()=>onChoose(id)}><Text value={a.title}/></button>;})}</div></section>;
}
export function SystemView({asset,onChoose}:{asset:Assembly;onChoose:(id:string)=>void}){
 const {t}=useI18n();
 const system=systemFor(asset.category);
 return <section className="system-view"><span className="eyebrow accent"><Text value={"FOLLOW THE CONNECTIONS"}/></span><h3><Text value={system.title}/><span>.</span></h3><p className="body-copy"><Text value={system.description}/></p><ol className="system-flow">{system.nodes.map((node,i)=>{const a=assemblies.find(a=>a.id===node.id);if(!a)return null;return <li key={node.id}><button onClick={()=>onChoose(a.id)} aria-current={a.id===asset.id?'true':undefined}><span className="flow-index">{String(i+1).padStart(2,'0')}</span><span><strong><Text value={a.title}/></strong><small>{node.role}</small></span></button></li>;})}</ol><p className="tool-note"><Text value={"Typical functional relationships; the sequence is not a plumbing diagram or verified vehicle fitment."}/></p></section>;
}
export function ComponentGroups({groups,active,onChoose}:{groups:ComponentGroup[];active:string|null;onChoose:(id:string)=>void}){
 const {t}=useI18n();
 return <section className="component-groups" aria-label={t("Named component groups")}><h4><Text value={"Named groups "}/><span>{groups.length}</span></h4>{groups.length?<><div>{groups.map(g=><button key={g.id} aria-pressed={active===g.id} onClick={()=>onChoose(g.id)}><Layers3 size={13}/><span><strong><Text value={g.label}/></strong><small>{g.ids.length} <Text value={g.ids.length===1?'region':'regions'}/></small></span></button>)}</div><p className="tool-note"><Text value={"A group may include several pieces of the model."}/></p></>:<p className="tool-note"><Text value={"Some part names aren’t confirmed yet. You can still select pieces below."}/></p>}</section>;
}
export type GuideStep={title:string;body:string;group:string|null;explosion:number;car?:boolean;kind?:string;technicalReferences?:TechnicalReference[];insight?:string|null;relationships?:ComponentRelationship[]};
export function GuidedBreakdown({steps,index,onStep,onClose,onComplete,disabled}:{steps:GuideStep[];index:number|null;onStep:(n:number)=>void;onClose:()=>void;onComplete:()=>void;disabled:boolean}){
 const {t}=useI18n();
 const previous=useRef<number|null>(null);
 const direction=index!==null&&previous.current!==null&&index<previous.current?'backward':'forward';
 useEffect(()=>{previous.current=index;},[index]);
 const step=index===null?null:steps[index];
 return <div className="guide-tools">{index===null||!step?<button className="start-guide" onClick={()=>onStep(0)} disabled={disabled||steps.length<2}><Play size={13}/><Text value={"Guided breakdown"}/><span><Text value={steps.length===1?'Only one identified component':steps.length?`${steps.length} components`:'Part names not yet confirmed'}/></span></button>:step?<section className="guided-breakdown" aria-label={t("Guided breakdown")}><div className="guide-heading"><span className="mono"><Text value={"GUIDED BREAKDOWN · "}/>{index+1} / {steps.length}</span><button aria-label={t("Close guided breakdown")} onClick={onClose}><X size={14}/></button></div><details className="guide-step-index"><summary><Text value={"Jump to a step"}/><ChevronDown size={12}/></summary><ol>{steps.map((entry,i)=><li key={i}><button aria-current={index===i?'step':undefined} disabled={disabled} onClick={e=>{onStep(i);e.currentTarget.closest('details')?.removeAttribute('open');}}><span>{String(i+1).padStart(2,'0')}</span><strong><Text value={entry.title}/></strong><small>{entry.kind}</small></button></li>)}</ol></details><div className="lesson-viewport"><div key={index} className="lesson-copy" data-direction={direction}><span className="guide-step-kind mono">{step.kind}</span><h4><Text value={step.title}/></h4><p><GlossaryText text={step.body}/></p>{step.insight?<div className="component-shape"><span className="mono"><Text value={"SHAPE & POSITION"}/></span><p><GlossaryText text={step.insight}/></p></div>:null}<TechnicalReferences sources={step.technicalReferences}/></div></div><div className="guide-navigation"><button disabled={disabled||index===0} onClick={()=>onStep(index-1)}><ChevronLeft size={14}/><Text value={"Previous"}/></button><button disabled={disabled} onClick={()=>index===steps.length-1?onComplete():onStep(index+1)}><Text value={index===steps.length-1?'Finish':'Next'}/><ChevronRight size={14}/></button></div><p className="tool-note"><Text value={"Illustrative inspection, not a removal sequence."}/></p></section>:null}</div>;
}
