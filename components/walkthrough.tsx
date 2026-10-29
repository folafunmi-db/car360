'use client';

import {Text,useI18n} from '@/components/i18n';

import {useCallback,useEffect,useRef,useState} from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {ArrowUpRight,Play,Pause,RotateCcw,ChevronLeft,ChevronRight,ScanLine,Focus,X,Moon,Sun,Maximize2,Minimize2} from 'lucide-react';
import {useWorkspaceFullscreen} from './use-workspace-fullscreen';
import LanguagePicker from './language-picker';
import HandControls from './hand-controls';
import AccessibilitySettings from './accessibility-settings';
import {upcomingModels} from '@/lib/walkthrough-preview.mjs';
import {walkthroughSteps} from '@/lib/walkthrough.mjs';
import {prefersReducedMotion} from '@/lib/accessibility.mjs';
import {THEME_KEY} from '@/lib/theme.mjs';
import {assemblies} from '@/lib/catalog';
import type {TourStatus} from './walkthrough-scene';
const Scene=dynamic(()=>import('./walkthrough-scene'),{ssr:false,loading:()=> <div className="tour-starting"><Text value={"Preparing the walkthrough…"}/></div>});
const initialStatus:TourStatus={elapsed:0,ready:false,percent:0,error:null};
export default function Walkthrough(){
 const {t}=useI18n();
 const {workspace,expanded,toggleFullscreen,enterFullscreen,exitFullscreen}=useWorkspaceFullscreen();
 const [step,setStep]=useState(0),[playing,setPlaying]=useState(false),[focus,setFocus]=useState(0),[retry,setRetry]=useState(0),[status,setStatus]=useState(initialStatus),[dark,setDark]=useState(false);
 const [selected,setSelected]=useState<string|null>(null);
 const stageRef=useRef<HTMLDivElement>(null);
 function revealStage(){if(window.matchMedia('(max-width: 750px)').matches)stageRef.current?.scrollIntoView({behavior:prefersReducedMotion()?'auto':'smooth',block:'start'});}
 const chapter=walkthroughSteps[step],currentIds=[...new Set(chapter.models.map(model=>model.id))],upcomingIds=[...new Set(upcomingModels(walkthroughSteps,step).map(model=>model.id))],finished=step===walkthroughSteps.length-1&&status.elapsed>=chapter.duration;
 useEffect(()=>{setDark(document.documentElement.dataset.theme==='dark');},[]);
 const onStatus=useCallback((value:TourStatus)=>{setStatus(value);if(value.error)setPlaying(false);},[]);
 const onInspect=useCallback(()=>setPlaying(false),[]);
 const selectPart=useCallback((id:string|null)=>{setSelected(id);if(id)setPlaying(false);},[]);
 const onComplete=useCallback(()=>{setSelected(null);if(step===walkthroughSteps.length-1)setPlaying(false);else{setStatus(initialStatus);setStep(step+1);}},[step]);
 function choose(index:number){if(index===step)return;setSelected(null);revealStage();setStep(index);setStatus(current=>({...initialStatus,error:current.error}));}
 function play(){if(!playing)revealStage();if(finished){choose(0);setPlaying(true);}else{setPlaying(value=>!value);if(!playing)setFocus(value=>value+1);}}
 function toggleTheme(){const value=!dark;setDark(value);document.documentElement.dataset.theme=value?'dark':'light';try{localStorage.setItem(THEME_KEY,value?'dark':'light');}catch{}}
 return <div className="site-shell walkthrough-page"><header className="site-header"><Link href="/" className="brand" aria-label={t("Car360 home")}><span className="brand-symbol"><svg className="brand-car" viewBox="0 0 64 48" fill="none" aria-hidden="true"><path d="M6 29h5a6 6 0 0 0 12 0 6 6 0 0 0-12 0 6 6 0 0 0 12 0h18a6 6 0 0 0 12 0 6 6 0 0 0-12 0 6 6 0 0 0 12 0h5c2 0 3-1 3-3v-1c0-3-3-5-7-6l-9-2c-5-4-9-7-16-7-8 0-12 4-17 10l-6 2c-2 1-3 3-3 5 0 1 1 2 3 2Z" pathLength="1"/></svg></span><Text value={"car"}/><span className="brand-numeral">360</span><span className="brand-period">.</span></Link><div className="header-actions"><Link href="/" className="directory-back"><Text value={"Home"}/></Link><LanguagePicker/><AccessibilitySettings/><button className="icon-btn" onClick={toggleTheme} aria-label={t(dark?'Use light theme':'Use dark theme')}>{dark?<Sun size={18}/>:<Moon size={18}/>}</button></div></header>
  <main><section className="tour-intro"><div><span className="eyebrow"><span className="tiny-line"/><Text value={"THE CAR, IN MOTION"}/></span><h1><Text value={"From ignition to motion"}/><span className="accent">.</span></h1><p><Text value={"A journey through the parts that turn a start request into movement."}/></p></div><span className="tour-format"><ScanLine size={16}/><Text value={"X-RAY WALKTHROUGH"}/></span></section>
  <div className="tour-workspace" role="region" aria-label={t("Ignition to motion walkthrough")} ref={workspace} data-expanded={expanded||undefined}><div className="tour-stage" ref={stageRef}><div className="tour-stage-top"><span className="mono"><span className="live-dot"/><Text value={status.error?'VIEW UNAVAILABLE':!status.ready?'PREPARING VIEW':playing?'PLAYING':finished?'COMPLETE':'PAUSED'}/></span><div className="tour-viewport-tools"><HandControls benchmarkKey="walkthrough" expanded={expanded} onOpen={enterFullscreen} onClose={exitFullscreen} workspace={workspace} ready={status.ready}/><button className="icon-btn tour-fullscreen" onClick={toggleFullscreen} aria-label={t(expanded?'Exit full screen':'Enter full screen')} title={t(expanded?'Exit full screen':'Enter full screen')} aria-pressed={expanded}>{expanded?<Minimize2 size={17}/>:<Maximize2 size={17}/>}</button></div></div>
   <Scene key={retry} selected={selected} onSelect={selectPart} step={step} playing={playing} body={true} focus={focus} retry={retry} onStatus={onStatus} onComplete={onComplete} onInspect={onInspect}/>
   {!status.ready?<div className="tour-load" role="status">{status.error?<><p>{t(status.error)}</p><button onClick={()=>setRetry(value=>value+1)}><Text value={"Retry view"}/></button></>:<><span className="tour-load-dot"/><span><Text value={"Preparing this chapter"}/><span className="mono">{status.percent}%</span></span></>}</div>:null}
   <div className="tour-stage-bottom"><button className="icon-btn" aria-label={t("Refocus this chapter")} title={t("Refocus this chapter")} onClick={()=>setFocus(value=>value+1)}><Focus size={17}/></button></div>
  </div><aside className="tour-story" aria-label={t("Current chapter")}><div className="tour-story-count"><span className="mono"><Text value={"CHAPTER "}/>{String(step+1).padStart(2,'0')}</span><span className="mono">/ {String(walkthroughSteps.length).padStart(2,'0')}</span></div><div className="tour-story-copy" key={chapter.id}><span className="eyebrow accent"><Text value={chapter.eyebrow}/></span><h2><Text value={chapter.title}/></h2><p><Text value={chapter.body}/></p></div>
   <div className="tour-energy"><span className="eyebrow"><Text value={"ENERGY PATH"}/></span><strong><Text value={chapter.energy}/></strong></div>
   <div className="tour-parts-heading"><span className="mono"><Text value={"IN THIS VIEW"}/></span><span className="tour-selection-announcement" role="status">{selected?t('Selected part')+': '+t(assemblies.find(asset=>asset.id===selected)?.title??selected):''}</span>{selected?<button className="icon-btn" aria-label={t('Clear selection')} title={t('Clear selection')} onClick={()=>selectPart(null)}><X size={14}/></button>:null}</div>
   <WalkthroughParts ids={currentIds} selected={selected} onSelect={id=>{selectPart(id);revealStage();}}/>
   {!currentIds.length?<p className="tour-empty-parts"><Text value={"The complete car schematic"}/></p>:null}
   {upcomingIds.length?<><span className="mono tour-preview-heading"><Text value={"Faded preview"}/></span><WalkthroughParts ids={upcomingIds} selected={selected} onSelect={id=>{selectPart(id);revealStage();}} preview/></>:<p className="tour-next-hint"><Text value={"Final chapter"}/></p>}<div className="tour-playback"><div className="tour-step-progress" role="progressbar" aria-label={t("Current chapter progress")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(status.elapsed/chapter.duration*100)}><span style={{width:`${status.elapsed/chapter.duration*100}%`}}/></div><div className="tour-playback-buttons"><button className="icon-btn" disabled={step===0} aria-label={t("Previous chapter")} onClick={()=>choose(Math.max(0,step-1))}><ChevronLeft size={20}/></button><button className="tour-play" onClick={play} disabled={Boolean(status.error)}>{finished?<RotateCcw size={18}/>:playing?<Pause size={18}/>:<Play size={18}/>}<span><Text value={finished?'Replay':playing?'Pause':step===0&&status.elapsed===0?'Start walkthrough':'Play'}/></span></button><button className="icon-btn" disabled={step===walkthroughSteps.length-1} aria-label={t("Next chapter")} onClick={()=>choose(Math.min(walkthroughSteps.length-1,step+1))}><ChevronRight size={20}/></button></div></div>
  </aside><nav className="tour-chapters" aria-label={t("Walkthrough chapters")}>{walkthroughSteps.map((item,index)=><button key={item.id} className={step===index?'active':index<step?'visited':''} aria-current={step===index?'step':undefined} onClick={()=>choose(index)}><span className="mono">{String(index+1).padStart(2,'0')}</span><span>{t(['The whole car','Battery','Engine controls','Starter','Fuel & air','Spark','Pistons & crank','Running engine','Clutch & gears','Drive shaft','Differential','On the road'][index])}</span></button>)}</nav></div>
  <div className="tour-footnote"><p><Text value={"Petrol engine · manual transmission · rear-wheel drive. Steps separate processes that overlap in a real car. Motion is slowed for learning."}/></p><span><Text value={"Drag to orbit and pause"}/></span></div>
  <details className="tour-transcript"><summary><Text value={"Read the full walkthrough"}/></summary><ol>{walkthroughSteps.map(item=><li key={item.id}><h2><Text value={item.title}/></h2><p><Text value={item.body}/></p></li>)}</ol><div className="tour-sources"><h3><Text value={"Technical references"}/></h3><Link href="/about"><Text value={"3D model credits"}/></Link><a href="https://afdc.energy.gov/vehicles/how-do-gasoline-cars-work" target="_blank" rel="noreferrer"><Text value={"U.S. Department of Energy · Gasoline cars"}/></a><a href="https://www.denso-am.eu/products/rotating-electrics" target="_blank" rel="noreferrer"><Text value={"DENSO · Starting and charging"}/></a><a href="https://aftermarket.zf.com/en/aftermarket-portal/knowledge-hub/installing-clutches/" target="_blank" rel="noreferrer"><Text value={"ZF · Engine-to-transmission coupling"}/></a></div></details>
  </main></div>;
}

function WalkthroughParts({ids,selected,onSelect,preview=false}:{ids:string[];selected:string|null;onSelect:(id:string)=>void;preview?:boolean}){
 const {t}=useI18n();
 return <div className={'tour-part-list '+(preview?'tour-preview-parts':'')} role="group" aria-label={t(preview?'Faded preview':'IN THIS VIEW')}>
  {ids.map(id=>{const title=t(assemblies.find(asset=>asset.id===id)?.title??id);return <div className="tour-part-row" key={id} data-selected={selected===id||undefined}>
   <button type="button" className="tour-part-select" aria-pressed={selected===id} onClick={()=>onSelect(id)}><Focus size={14} aria-hidden="true"/><span>{title}</span></button>
   <Link href={`/parts/${id}`} prefetch={false} className="tour-part-details" aria-label={t('View part details')+' · '+title} title={t('View part details')}><ArrowUpRight size={14} aria-hidden="true"/></Link>
  </div>;})}
 </div>;
}
