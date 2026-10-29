'use client';
import {useEffect,useId,type RefObject} from 'react';

/** Keep tooltips inside the fullscreen subtree instead of the browser's native title UI. */
export function useViewerTooltips(workspace:RefObject<HTMLDivElement|null>,enabled:boolean){
 const id=useId();
 useEffect(()=>{
  const root=workspace.current;
  if(!enabled||!root)return;
  const tip=document.createElement('div');tip.id=id;tip.className='viewer-tooltip';tip.role='tooltip';tip.hidden=true;root.appendChild(tip);
  let active:HTMLElement|null=null,hovered:HTMLElement|null=null,timer:ReturnType<typeof setTimeout>|undefined,hideTimer:ReturnType<typeof setTimeout>|undefined,description:string|null=null;
  const titles=new Map<HTMLElement,string>();
  function prepare(){
   root!.querySelectorAll<HTMLElement>('button[title],a[title]').forEach(button=>{
    const title=button.getAttribute('title');
    if(title){titles.set(button,title);button.dataset.viewerTooltip=title;button.removeAttribute('title');}
   });
  }
  function hide(){
   clearTimeout(timer);clearTimeout(hideTimer);tip.hidden=true;
   if(active){if(description===null)active.removeAttribute('aria-describedby');else active.setAttribute('aria-describedby',description);}
   active=null;description=null;
  }
  function show(button:HTMLElement){
   clearTimeout(hideTimer);
   if(active===button)return;
   hide();active=button;description=button.getAttribute('aria-describedby');
   timer=setTimeout(()=>{
    if(!button.isConnected||button.matches(':disabled')){hide();return;}
    tip.textContent=button.dataset.viewerTooltip??button.getAttribute('aria-label')??'';
    if(!tip.textContent){hide();return;}
    tip.hidden=false;tip.style.left='0px';tip.style.top='0px';
    const rect=button.getBoundingClientRect(),bounds=tip.getBoundingClientRect();
    const below=rect.top<bounds.height+18;
    tip.style.left=Math.max(8,Math.min(innerWidth-bounds.width-8,rect.left+(rect.width-bounds.width)/2))+'px';
    tip.style.top=Math.max(8,Math.min(innerHeight-bounds.height-8,below?rect.bottom+8:rect.top-bounds.height-8))+'px';
    button.setAttribute('aria-describedby',[description,id].filter(Boolean).join(' '));
   },180);
  }
  function enter(event:Event){
   if(!(event.target instanceof Element))return;
   const button=event.target.closest<HTMLElement>('button[data-viewer-tooltip],a[data-viewer-tooltip],button.icon-btn[aria-label]');
   if(button&&root!.contains(button)&&!button.matches(':disabled'))show(button);
  }
  const leave=()=>{clearTimeout(hideTimer);hideTimer=setTimeout(()=>{
   if(active&&(active.contains(document.activeElement)||active===hovered||tip.matches(':hover')))return;
   hide();
  },100);};
  // Some WebKit fullscreen hosts miss pointerover/:hover transitions when the
  // viewer expands under the cursor. Resolve the live mouse position instead.
  function mouseMove(event:MouseEvent){
   const hit=document.elementFromPoint(event.clientX,event.clientY);
   if(hit&&tip.contains(hit)){clearTimeout(hideTimer);return;}
   const candidate=hit?.closest<HTMLElement>('button[data-viewer-tooltip],a[data-viewer-tooltip],button.icon-btn[aria-label]');
   const button=candidate&&root!.contains(candidate)&&!candidate.matches(':disabled')?candidate:null;
   if(hovered!==button){if(hovered)delete hovered.dataset.viewerHover;hovered=button;if(hovered)hovered.dataset.viewerHover='true';}
   if(button)show(button);else leave();
  }
  const mouseLeave=()=>{if(hovered)delete hovered.dataset.viewerHover;hovered=null;leave();};
  const key=(event:KeyboardEvent)=>{if(event.key==='Escape')hide();};
  prepare();const observer=new MutationObserver(prepare);observer.observe(root,{subtree:true,attributes:true,attributeFilter:['title'],childList:true});
  root.addEventListener('pointerover',enter);root.addEventListener('focusin',enter);root.addEventListener('pointerout',leave);root.addEventListener('focusout',leave);root.addEventListener('pointerdown',hide);root.addEventListener('keydown',key);root.addEventListener('scroll',hide,true);window.addEventListener('resize',hide);
  document.addEventListener('mousemove',mouseMove,true);document.addEventListener('mouseleave',mouseLeave);window.addEventListener('blur',mouseLeave);
  tip.addEventListener('pointerenter',()=>clearTimeout(hideTimer));tip.addEventListener('pointerleave',leave);
  return()=>{hide();if(hovered)delete hovered.dataset.viewerHover;observer.disconnect();tip.remove();for(const [button,title] of titles){if(button.isConnected&&!button.hasAttribute('title'))button.setAttribute('title',button.dataset.viewerTooltip??title);delete button.dataset.viewerTooltip;}root.removeEventListener('pointerover',enter);root.removeEventListener('focusin',enter);root.removeEventListener('pointerout',leave);root.removeEventListener('focusout',leave);root.removeEventListener('pointerdown',hide);root.removeEventListener('keydown',key);root.removeEventListener('scroll',hide,true);window.removeEventListener('resize',hide);document.removeEventListener('mousemove',mouseMove,true);document.removeEventListener('mouseleave',mouseLeave);window.removeEventListener('blur',mouseLeave);};
 },[workspace,enabled,id]);
}
