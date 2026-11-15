'use client';

import dynamic from 'next/dynamic';
import {ArrowUpRight,Check,ChevronRight,Circle,CircleCheck,CircleDashed,Eye,Focus,Layers3,NotebookPen,Plus,RotateCcw,Save,Search,Shrink,Tag,Undo2,X} from 'lucide-react';
import SystemFilter from './system-filter';
import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {DEFAULT_CUTAWAY} from '@/lib/cutaway.mjs';
import {modelAssetUrl} from '@/lib/model-assets';
import {CATEGORIES,SOURCES,canonicalLabels,unassignedIds,validateLabels} from '@/lib/part-labels/validate.mjs';
import type {CutawaySettings,Inventory,ViewerHandle} from '@/lib/types';

// Dev-only reviewer for lib/part-labels/engine.json, rendered by app/dev/labels/page.tsx.
const Viewer=dynamic(()=>import('./assembly-viewer'),{ssr:false,loading:()=><div className="scene-status"><span className="loading-orbit"/><p>Preparing the model…</p></div>});

export type LabelComponent={id:string;label:string;category:string;description:string;source:string;evidence:'visual interpretation'|'human verified'|'source mesh name'|'source package';reviewed:boolean;confidence?:number;note?:string;ids:string[]};
export type LabelsDocument={$schema?:string;assetId:string;inventoryRevision:string;partCount:number;components:LabelComponent[]};

const UNASSIGNED='__unassigned';
const NEW_DESCRIPTION='Group split off during review and not described yet. Describe what it looks like, where it sits and what that kind of part usually does.';
const canonical=(doc:LabelsDocument)=>JSON.stringify(canonicalLabels(doc));
const slugify=(text:string)=>text.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||'component';
function uniqueSlug(base:string,taken:Set<string>){let slug=slugify(base),n=2;while(taken.has(slug))slug=`${slugify(base)}-${n++}`;return slug;}
const confidenceText=(c:LabelComponent)=>c.confidence===undefined?'–':c.confidence.toFixed(2);

type Status={kind:'info'|'error'|'ok';text:string;errors?:string[];conflict?:boolean}|null;

export default function LabelReview({assetId,models,initial,initialHash}:{assetId:string;models:{id:string;title:string}[];initial:LabelsDocument;initialHash:string}){
 const modelTitle=models.find(m=>m.id===assetId)?.title??assetId;
 const [doc,setDoc]=useState(initial),[saved,setSaved]=useState(initial),[hash,setHash]=useState(initialHash);
 const [inventory,setInventory]=useState<Inventory|null>(null),[loadError,setLoadError]=useState('');
 const [activeId,setActiveId]=useState<string|null>(null),[clicked,setClicked]=useState<string|null>(null);
 const [checked,setChecked]=useState<Set<string>>(()=>new Set());
 const [unreviewedOnly,setUnreviewedOnly]=useState(false),[query,setQuery]=useState('');
 const [moveTarget,setMoveTarget]=useState(''),[mergeTarget,setMergeTarget]=useState(''),[clickTarget,setClickTarget]=useState(''),[splitLabel,setSplitLabel]=useState('');
 const [status,setStatus]=useState<Status>(null),[saving,setSaving]=useState(false);
 const [ready,setReady]=useState(false),[dark,setDark]=useState(false),[context,setContext]=useState(true),[isolate,setIsolate]=useState(false),[explosion,setExplosion]=useState(0);
 const [cutaway,setCutaway]=useState<CutawaySettings>({...DEFAULT_CUTAWAY} as CutawaySettings);
 const viewer=useRef<ViewerHandle>(null);

 useEffect(()=>{
  const root=document.documentElement,read=()=>setDark(root.dataset.theme==='dark');read();
  const observer=new MutationObserver(read);observer.observe(root,{attributes:true,attributeFilter:['data-theme']});return()=>observer.disconnect();
 },[]);
 useEffect(()=>{
  const abort=new AbortController();
  fetch(modelAssetUrl(assetId,'inventory.json'),{signal:abort.signal}).then(r=>{if(!r.ok)throw new Error(`inventory.json: HTTP ${r.status}`);return r.json();}).then(setInventory).catch(err=>{if(!abort.signal.aborted)setLoadError(String(err));});
  return()=>abort.abort();
 },[assetId]);

 const dirty=useMemo(()=>canonical(doc)!==canonical(saved),[doc,saved]);
 useEffect(()=>{if(!dirty)return;const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[dirty]);
 const savedById=useMemo(()=>new Map(saved.components.map(c=>[c.id,JSON.stringify(canonicalLabels({...saved,components:[c]}).components[0])])),[saved]);
 const isDirty=useCallback((c:LabelComponent)=>savedById.get(c.id)!==JSON.stringify(canonicalLabels({...doc,components:[c]}).components[0]),[savedById,doc]);
 const removedCount=useMemo(()=>{const ids=new Set(doc.components.map(c=>c.id));return saved.components.filter(c=>!ids.has(c.id)).length;},[doc,saved]);
 const owner=useMemo(()=>{const map=new Map<string,LabelComponent>();for(const c of doc.components)for(const id of c.ids)if(!map.has(id))map.set(id,c);return map;},[doc]);
 const unassigned=useMemo(()=>inventory?unassignedIds(doc,inventory):[],[doc,inventory]);
 const errors=useMemo(()=>inventory?validateLabels(doc,inventory):[],[doc,inventory]);
 const reviewedCount=doc.components.filter(c=>c.reviewed).length;
 const active=activeId===UNASSIGNED?null:doc.components.find(c=>c.id===activeId)??null;
 const activeIds=useMemo(()=>activeId===UNASSIGNED?unassigned:doc.components.find(c=>c.id===activeId)?.ids??[],[activeId,unassigned,doc]);
 const sorted=useMemo(()=>{
  const q=query.trim().toLowerCase();
  return doc.components.filter(c=>(!unreviewedOnly||!c.reviewed)&&(!q||c.label.toLowerCase().includes(q)||c.id.includes(q)||c.category.includes(q)||c.ids.some(id=>id.includes(q))))
   .sort((a,b)=>(a.confidence??-1)-(b.confidence??-1)||a.label.localeCompare(b.label));
 },[doc,unreviewedOnly,query]);
 const others=doc.components.filter(c=>c.id!==activeId).sort((a,b)=>a.label.localeCompare(b.label));

 // Frame the selection whenever the chosen component changes (child viewer effects run first).
 useEffect(()=>{if(!ready||!activeId)return;const frame=requestAnimationFrame(()=>viewer.current?.focus());return()=>cancelAnimationFrame(frame);},[activeId,ready]);

 function choose(id:string|null){setActiveId(id);setClicked(null);setChecked(new Set());setMoveTarget('');setMergeTarget('');setSplitLabel('');}
 function patch(id:string,change:Partial<LabelComponent>){setDoc(d=>({...d,components:d.components.map(c=>c.id===id?{...c,...change}:c)}));}
 function patchOptional(id:string,key:'note',value:string){setDoc(d=>({...d,components:d.components.map(c=>{if(c.id!==id)return c;const next={...c};if(value)next[key]=value;else delete next[key];return next;})}));}
 /** Move part ids into target (or out of every component when target is null). Components left empty are removed. */
 function moveIds(ids:string[],target:string|null){
  const moving=new Set(ids),emptied:string[]=[];
  setDoc(d=>{
   const components=d.components.map(c=>{const kept=c.ids.filter(id=>!moving.has(id));if(c.id===target)return {...c,ids:[...kept,...ids]};return kept.length===c.ids.length?c:{...c,ids:kept};})
    .filter(c=>{if(c.ids.length)return true;emptied.push(c.label);return false;});
   return {...d,components};
  });
  setChecked(new Set());
  const name=target?doc.components.find(c=>c.id===target)?.label:'unassigned';
  setStatus({kind:'info',text:`Moved ${ids.length} part${ids.length===1?'':'s'} to ${name}.${emptied.length?` Removed now-empty: ${emptied.join(', ')}.`:''}`});
  if(activeId&&activeId!==UNASSIGNED&&activeId!==target&&doc.components.find(c=>c.id===activeId)?.ids.every(id=>moving.has(id)))choose(target);
 }
 function split(){
  const ids=[...checked];if(!ids.length||!splitLabel.trim())return;
  const base=active,taken=new Set(doc.components.map(c=>c.id));
  const created:LabelComponent={id:uniqueSlug(splitLabel,taken),label:splitLabel.trim(),category:base?.category??'unidentified',description:base?.description??NEW_DESCRIPTION,source:base?.source??'engine',evidence:'visual interpretation',reviewed:false,...(base?.confidence!==undefined?{confidence:base.confidence}:{}),ids};
  const moving=new Set(ids);
  setDoc(d=>({...d,components:[...d.components.map(c=>c.ids.some(id=>moving.has(id))?{...c,ids:c.ids.filter(id=>!moving.has(id))}:c).filter(c=>c.ids.length),created]}));
  setStatus({kind:'info',text:`Split ${ids.length} part${ids.length===1?'':'s'} into new component “${created.label}” (${created.id}). Review its description and category.`});
  choose(created.id);
 }
 function merge(){
  if(!active||!mergeTarget)return;const target=doc.components.find(c=>c.id===mergeTarget);if(!target)return;
  setDoc(d=>({...d,components:d.components.filter(c=>c.id!==active.id).map(c=>c.id===target.id?{...c,ids:[...c.ids,...active.ids.filter(id=>!c.ids.includes(id))]}:c)}));
  setStatus({kind:'info',text:`Merged “${active.label}” into “${target.label}”.`});
  choose(target.id);
 }
 async function save(){
  setSaving(true);setStatus(null);
  try{
   const response=await fetch(`/api/dev/labels?asset=${encodeURIComponent(assetId)}`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({data:doc,baseHash:hash})});
   const body=await response.json();
   if(!response.ok){setStatus({kind:'error',text:body.error??`Save failed (HTTP ${response.status}).`,errors:body.errors,conflict:body.conflict});return;}
   setDoc(body.data);setSaved(body.data);setHash(body.hash);
   setStatus({kind:'ok',text:body.written?`Saved lib/part-labels/${assetId}.json.`:'Nothing changed on disk; file already matched.'});
  }catch(err){setStatus({kind:'error',text:`Save failed: ${String(err)}`});}
  finally{setSaving(false);}
 }
 async function reload(){
  if(dirty&&!window.confirm('Discard unsaved edits and reload the labels file from disk?'))return;
  const response=await fetch(`/api/dev/labels?asset=${encodeURIComponent(assetId)}`);const body=await response.json();
  setDoc(body.data);setSaved(body.data);setHash(body.hash);setStatus({kind:'info',text:'Reloaded from disk.'});
  if(activeId&&activeId!==UNASSIGNED&&!body.data.components.some((c:LabelComponent)=>c.id===activeId))choose(null);
 }
 function discard(){if(window.confirm('Discard all unsaved edits?')){setDoc(saved);setStatus({kind:'info',text:'Edits discarded.'});if(activeId&&activeId!==UNASSIGNED&&!saved.components.some(c=>c.id===activeId))choose(null);}}
 function toggle(id:string){setChecked(s=>{const next=new Set(s);if(next.has(id))next.delete(id);else next.add(id);return next;});}
 function onSelect(id:string|null){setClicked(id);setClickTarget('');}

 const clickedOwner=clicked?owner.get(clicked)??null:null;
 const length=(text:string)=>[...text].length;
 const clickChoices=doc.components.filter(c=>c.id!==clickedOwner?.id);
 const viewerLabel=!ready?'PREPARING MODEL':explosion===0?'ASSEMBLED VIEW':explosion===1?'EXPLODED VIEW':`SEPARATED · ${Math.round(explosion*100)}%`;

 return <main className="lr-shell">
  <header className="lr-header">
   <div><p className="eyebrow"><span className="tiny-line"/>Dev only · not in production</p><h1>{modelTitle} · label review</h1></div>
   <div className="lr-model"><span className="mono">MODEL · {models.length} LABELLED</span><SystemFilter value={modelTitle} options={models.map(m=>m.title)} onChange={title=>{const next=models.find(m=>m.title===title);if(!next||next.id===assetId)return;if(dirty&&!window.confirm('Discard unsaved edits and open another model?'))return;window.location.search=`?asset=${encodeURIComponent(next.id)}`;}} label="Model" heading="LABELLED MODELS" listLabel="Models"/></div>
   <div className="lr-progress">
    <strong>{reviewedCount} of {doc.components.length} components reviewed</strong>
    <span className={unassigned.length?'lr-warn':''}>{inventory?`${unassigned.length} of ${inventory.parts.length} part ids not in any component`:'Loading inventory…'}</span>
    <span>{errors.length?<span className="lr-warn">{errors.length} validation error{errors.length===1?'':'s'}</span>:inventory?'Valid against schema':''}</span>
   </div>
   <div className="lr-actions">
    <span className="mono">{dirty?`UNSAVED EDITS${removedCount?` · ${removedCount} REMOVED`:''}`:'ALL CHANGES SAVED'}</span>
    <button type="button" onClick={discard} disabled={!dirty||saving}><Undo2 size={14}/>Discard</button>
    <button type="button" onClick={reload} disabled={saving}><RotateCcw size={14}/>Reload</button>
    <button type="button" className="primary" onClick={save} disabled={!dirty||saving||errors.length>0}><Save size={14}/>{saving?'Saving…':'Save'}</button>
   </div>
  </header>
  {status?<div className={`selected-detail lr-status ${status.kind}`} role={status.kind==='error'?'alert':'status'}>
   <div className="selected-title"><span className="selected-swatch"/><strong>{status.text}</strong><button type="button" className="icon-btn" onClick={()=>setStatus(null)} aria-label="Dismiss"><X size={14}/></button></div>
   {status.conflict?<div className="lr-actions"><button type="button" onClick={reload}><RotateCcw size={14}/>Reload from disk</button></div>:null}
   {status.errors?.length?<ul>{status.errors.map(e=><li key={e}>{e}</li>)}</ul>:null}
  </div>:null}
  <div className="lr-grid">
   <aside className="lr-list" aria-label="Components">
    <div className="panel-heading"><span><Layers3 size={17}/>Components</span><span className="count">{doc.components.length}</span></div>
    <label className="search-input"><Search size={15}/><input type="search" placeholder="Search label, id, category, part id" value={query} onChange={e=>setQuery(e.target.value)} aria-label="Search components"/></label>
    <button type="button" className={'context-toggle '+(unreviewedOnly?'on':'')} aria-pressed={unreviewedOnly} onClick={()=>setUnreviewedOnly(v=>!v)}><span className="switch"/><span>Unreviewed only</span></button>
    <section className="component-groups" aria-label="Components to review">
     <div>
      <button type="button" aria-pressed={activeId===UNASSIGNED} onClick={()=>choose(UNASSIGNED)} disabled={!inventory}><CircleDashed size={13}/><span><strong>Not in any component</strong><small>{unassigned.length} unassigned part{unassigned.length===1?'':'s'}</small></span></button>
      {sorted.map(c=><button type="button" key={c.id} aria-pressed={c.id===activeId} onClick={()=>choose(c.id)}>
       {c.reviewed?<CircleCheck size={13} className="lr-ok"/>:<Circle size={13}/>}
       <span><strong>{c.label}{isDirty(c)?<span className="lr-warn"> ·</span>:null}</strong><small>{c.category} · {c.ids.length} part{c.ids.length===1?'':'s'} · confidence {confidenceText(c)}</small></span>
      </button>)}
     </div>
     {!sorted.length?<p className="empty">No components match.</p>:<p className="tool-note">Lowest drafting confidence first.</p>}
    </section>
   </aside>

   <section className="lr-view">
    <div className="lr-viewer">
     <div className="viewer-label"><span className={'live-dot '+(!ready?'pending':'')}/>{viewerLabel}</div>
     {inventory?<Viewer ref={viewer} assetId={assetId} inventory={inventory} selected={clicked} selectedIds={activeIds} onSelect={onSelect} explosion={explosion} onExplosion={setExplosion} mode="inspect" isolate={isolate} context={context} snap={false} dark={dark} showCar={false} cutaway={cutaway} onCutawayChange={setCutaway} onReady={setReady}/>
      :<div className="scene-status">{loadError?<p>{loadError}</p>:<><span className="loading-orbit"/><p>Loading inventory…</p></>}</div>}
     <div className="viewport-part-actions" role="group" aria-label="View actions">
      <button type="button" onClick={()=>viewer.current?.focus()} disabled={!ready||!activeIds.length}><Focus size={14}/>Focus</button>
      <button type="button" onClick={()=>setIsolate(v=>!v)} aria-pressed={isolate} disabled={!ready}><Eye size={14}/>{isolate?'Show all':'Isolate'}</button>
      <button type="button" onClick={()=>{setIsolate(false);setContext(v=>isolate?true:!v);}} aria-pressed={context&&!isolate} disabled={!ready}><Layers3 size={14}/>Fade</button>
      <button type="button" onClick={()=>viewer.current?.frame()} disabled={!ready}><Shrink size={14}/>Frame all</button>
     </div>
    </div>
    <div className="inspection-controls">
     <div className="explode-heading"><label htmlFor="lr-explode"><Layers3 size={15}/>Explode assembly</label><output htmlFor="lr-explode">{Math.round(explosion*100)}<span>%</span></output></div>
     <div className="explode-slider"><input id="lr-explode" type="range" min="0" max="100" value={Math.round(explosion*100)} disabled={!ready} onChange={e=>setExplosion(Number(e.target.value)/100)}/><div><button type="button" onClick={()=>setExplosion(0)} disabled={!ready}>Assembled</button><button type="button" onClick={()=>{setExplosion(1);setTimeout(()=>viewer.current?.frame(),50);}} disabled={!ready}>Fully exploded <ArrowUpRight size={11}/></button></div></div>
    </div>
    <div className="lr-clicked">
     {clicked?<div className="selected-detail">
      <div className="selected-title"><span className="selected-swatch"/><strong>{clickedOwner?clickedOwner.label:'Not in any component'}</strong><button type="button" className="icon-btn" onClick={()=>setClicked(null)} aria-label="Clear clicked part"><X size={14}/></button></div>
      <p><span className="mono">CLICKED PART</span> <code>{clicked}</code>{clickedOwner?<> · <code>{clickedOwner.id}</code></>:null}</p>
      <div className="lr-actions">
       {clickedOwner&&clickedOwner.id!==activeId?<button type="button" onClick={()=>choose(clickedOwner.id)}><ArrowUpRight size={14}/>Open its component</button>:null}
       {activeIds.includes(clicked)&&activeId?<button type="button" onClick={()=>toggle(clicked)}><Check size={14}/>{checked.has(clicked)?'Uncheck':'Check'} in list</button>:null}
       {clickedOwner?<button type="button" onClick={()=>moveIds([clicked],null)}><CircleDashed size={14}/>Unassign</button>:null}
      </div>
      <div className="lr-picker">
       <ComponentPicker label="Move clicked part to" choices={clickChoices} value={clickTarget} onChange={setClickTarget}/>
       <button type="button" className="lr-button" disabled={!clickTarget} onClick={()=>{moveIds([clicked],clickTarget);setClickTarget('');}}>Move</button>
      </div>
     </div>:<p className="tool-note">Click a part in the 3D view to see which component it belongs to.</p>}
    </div>
   </section>

   <section className="lr-editor" aria-label="Edit component">
    {!activeId?<p className="empty">Select a component on the left. The list is sorted with the lowest drafting confidence first.</p>:<>
     {active?<>
      <div className="component-intro"><span className="eyebrow">{active.id}{isDirty(active)?' · UNSAVED':''}</span><h3>{active.label}<span>.</span></h3></div>
      <div className="lr-actions">
       <span className="count">{active.reviewed?'HUMAN VERIFIED':`NOT REVIEWED · ${active.evidence.toUpperCase()}`}</span>
       <button type="button" className="primary" onClick={()=>patch(active.id,{reviewed:true,evidence:'human verified'})} disabled={active.reviewed&&active.evidence==='human verified'}><Check size={14}/>Accept</button>
       {active.reviewed?<button type="button" onClick={()=>patch(active.id,{reviewed:false,evidence:'visual interpretation'})}><Undo2 size={14}/>Mark unreviewed</button>:null}
      </div>
      <div className="lr-field"><span className="mono">LABEL · {length(active.label)}/60</span><label className="search-input"><Tag size={14}/><input value={active.label} onChange={e=>patch(active.id,{label:e.target.value})} aria-label="Label"/></label></div>
      <div className="lr-field"><span className="mono">CATEGORY</span><SystemFilter value={active.category} options={[...CATEGORIES]} onChange={value=>patch(active.id,{category:value})} label="Category" heading="CATEGORY" listLabel="Categories"/></div>
      <div className="lr-field"><span className="mono">DESCRIPTION · {length(active.description)} (40–420)</span><label className="search-input lr-textarea"><textarea rows={5} value={active.description} onChange={e=>patch(active.id,{description:e.target.value})} aria-label="Description"/></label></div>
      <div className="lr-field"><span className="mono">BACKGROUND SOURCE</span><SystemFilter value={active.source} options={[...SOURCES]} onChange={value=>patch(active.id,{source:value})} label="Background source" heading="TECHNICAL SOURCE" listLabel="Technical sources"/></div>
      <div className="lr-field"><span className="mono">REVIEWER NOTE · NOT SHOWN TO USERS</span><label className="search-input"><NotebookPen size={14}/><input value={active.note??''} onChange={e=>patchOptional(active.id,'note',e.target.value)} aria-label="Reviewer note" placeholder="Optional"/></label></div>
      <p className="tool-note">Drafting confidence {confidenceText(active)}</p>
      <div className="lr-field"><span className="mono">MERGE INTO ANOTHER COMPONENT</span>
       <div className="lr-picker"><ComponentPicker label="Merge into" choices={others} value={mergeTarget} onChange={setMergeTarget}/><button type="button" className="lr-button" disabled={!mergeTarget} onClick={merge}>Merge</button></div>
      </div>
     </>:<div className="component-intro"><span className="eyebrow">UNASSIGNED</span><h3>Part ids not in any component<span>.</span></h3></div>}

     <div className="lr-field">
      <div className="geometry-list-heading"><span className="mono">PARTS · {activeIds.length} · {checked.size} CHECKED</span><span className="lr-actions"><button type="button" className="lr-link" onClick={()=>setChecked(new Set(activeIds))}>All</button><button type="button" className="lr-link" onClick={()=>setChecked(new Set())}>None</button></span></div>
      <div className="lr-picker"><ComponentPicker label="Move checked parts to" choices={others} value={moveTarget} onChange={setMoveTarget}/><button type="button" className="lr-button" disabled={!moveTarget||!checked.size} onClick={()=>moveIds([...checked],moveTarget)}>Move</button></div>
      <div className="lr-picker"><label className="search-input"><Plus size={14}/><input placeholder="New component label" value={splitLabel} onChange={e=>setSplitLabel(e.target.value)} aria-label="Label for split component"/></label><button type="button" className="lr-button" disabled={!checked.size||splitLabel.trim().length<3} onClick={split}>Split checked</button></div>
      <div className="geometry-list">
       {activeIds.map((id,i)=><button type="button" key={id} aria-pressed={checked.has(id)} className={id===clicked?'active':''} onClick={()=>{toggle(id);setClicked(id);}}>
        <span className="geometry-number">{String(i+1).padStart(3,'0')}</span><span><strong>{id}</strong><small>{checked.has(id)?'Checked · shown in 3D':'Click to check and show in 3D'}</small></span>{checked.has(id)?<Check size={13}/>:<ChevronRight size={12}/>}
       </button>)}
      </div>
     </div>
    </>}
    {errors.length?<details className="selected-detail lr-errors" open={errors.length<6}><summary>{errors.length} validation error{errors.length===1?'':'s'} (save disabled)</summary><ul>{errors.map(e=><li key={e}>{e}</li>)}</ul></details>:null}
   </section>
  </div>
 </main>;
}

/** The parts library's system picker, listing components by label (ids disambiguate repeated labels). */
function ComponentPicker({label,choices,value,onChange}:{label:string;choices:LabelComponent[];value:string;onChange:(id:string)=>void}){
 const placeholder=`${label}…`;
 const sortedChoices=[...choices].sort((a,b)=>a.label.localeCompare(b.label));
 const counts=new Map<string,number>();for(const c of sortedChoices)counts.set(c.label,(counts.get(c.label)??0)+1);
 const text=(c:LabelComponent)=>counts.get(c.label)!>1?`${c.label} (${c.id})`:c.label;
 const byText=new Map(sortedChoices.map(c=>[text(c),c.id]));
 const current=sortedChoices.find(c=>c.id===value);
 return <SystemFilter value={current?text(current):placeholder} options={[placeholder,...byText.keys()]} onChange={option=>onChange(byText.get(option)??'')} label={label} heading={label.toUpperCase()} listLabel="Components"/>;
}
