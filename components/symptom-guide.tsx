'use client';
import { ExternalLink, Activity } from 'lucide-react';
import { assemblies, type Assembly } from '@/lib/catalog';
import {symptomsFor,symptomSources} from '@/lib/symptoms.mjs';
type SymptomProfile={key:string;scope:string;items:{title:string;observation:string;causes:{text:string;part?:string}[];sources:(keyof typeof symptomSources)[]}[]};
export default function SymptomGuide({asset,onChoose}:{asset:Assembly;onChoose:(id:string)=>void}){
 const profile=symptomsFor(asset) as SymptomProfile;
 return <section className="symptom-guide" aria-label="Common symptoms and causes"><div className="symptom-heading"><Activity size={14}/><h4>Common symptoms & causes</h4></div><p className="symptom-scope">{profile.scope}</p><div className="symptom-cards">{profile.items.map((item,index)=><article key={`${profile.key}-${index}`}><h5>{item.title}</h5><p>{item.observation}</p><span className="symptom-label">POSSIBLE CAUSES</span><ul>{item.causes.map((cause,i)=><li key={i}>{cause.text}{cause.part&&assemblies.some(a=>a.id===cause.part)?<button onClick={()=>onChoose(cause.part!)}>{assemblies.find(a=>a.id===cause.part)!.title}</button>:null}</li>)}</ul>{item.sources.length?<div className="symptom-sources">{item.sources.map(id=>{const source=symptomSources[id as keyof typeof symptomSources];return <a href={source.url} key={id} target="_blank" rel="noreferrer">{source.title}<ExternalLink size={10}/></a>;})}</div>:null}</article>)}</div><p className="symptom-context">Symptoms can overlap. These examples explain possible relationships, rather than diagnose this model or a vehicle.</p></section>;
}
