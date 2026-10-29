'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {useRouter} from 'next/navigation';
import { createFullscreenController,preferViewportFullscreen } from '@/lib/fullscreen-controller.mjs';
import {useViewerTooltips} from './use-viewer-tooltips';

export function useWorkspaceFullscreen() {
  const router=useRouter();
  const restoreIsolation=useRef<(()=>void)|null>(null);
  const navigating=useRef(false);
  const expandedRef=useRef(false);
  const workspace = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  useViewerTooltips(workspace,expanded);
  expandedRef.current=expanded;
  const controller = useRef<ReturnType<typeof createFullscreenController> | null>(null);

  useEffect(() => {
    const instance = createFullscreenController({
      document,
      getElement: () => workspace.current,
      onChange: (value: boolean) => {expandedRef.current=value;setExpanded(value);},
      embedded: window.self !== window.top || preferViewportFullscreen(navigator.userAgent),
    });
    controller.current = instance;
    document.addEventListener('fullscreenchange', instance.sync);
    return () => {
      document.removeEventListener('fullscreenchange', instance.sync);
      instance.dispose();
      controller.current = null;
    };
  }, []);

  useEffect(() => {
    if (!expanded) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Also isolate the viewport fallback on browsers without the Fullscreen API.
    const siblings: { element: HTMLElement; inert: boolean }[] = [];
    let branch: HTMLElement | null = workspace.current;
    while (branch?.parentElement) {
      for (const child of branch.parentElement.children) {
        if (child !== branch && child instanceof HTMLElement) {
          siblings.push({ element: child, inert: child.inert });
          child.inert = true;
        }
      }
      branch = branch.parentElement;
      if (branch === document.body) break;
    }
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        controller.current?.escape();
      }
      if (event.key !== 'Tab') return;
      const controls = Array.from(workspace.current?.querySelectorAll<HTMLElement>(
        'button:not(:disabled), input:not(:disabled), a[href], [tabindex="0"]'
      ) ?? []).filter(element => element.getClientRects().length > 0);
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first?.focus();
      }
    };
    document.addEventListener('keydown', keydown);
    let restored=false;
    const restore=()=>{
      if(restored)return;
      restored=true;
      document.body.style.overflow = previousOverflow;
      siblings.forEach(({ element, inert }) => { element.inert = inert; });
      document.removeEventListener('keydown', keydown);
      previousFocus?.focus({ preventScroll: true });
      if(restoreIsolation.current===restore)restoreIsolation.current=null;
    };
    restoreIsolation.current=restore;
    return restore;
  }, [expanded]);

  useEffect(()=>{
    const root=workspace.current;
    if(!root)return;
    let disposed=false;
    const click=(event:MouseEvent)=>{
      if(!expandedRef.current&&document.fullscreenElement!==root&&!navigating.current)return;
      if(event.defaultPrevented||event.button!==0||!(event.target instanceof Element))return;
      const anchor=event.target.closest('a[href]');
      if(!(anchor instanceof HTMLAnchorElement)||!root.contains(anchor)||anchor.hasAttribute('download'))return;
      const destination=new URL(anchor.href,window.location.href);
      if(!['http:','https:'].includes(destination.protocol))return;
      // Section links stay inside the fullscreen view.
      if(destination.origin===location.origin&&destination.pathname===location.pathname&&destination.search===location.search&&destination.hash)return;
      const release=restoreIsolation.current;
      const separate=event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||(anchor.target&&anchor.target!=='_self');
      if(separate){
        // Preserve browser new-tab behaviour and the original user gesture.
        void controller.current?.exit().then(()=>release?.());
        return;
      }
      event.preventDefault();
      if(navigating.current)return;
      navigating.current=true;
      void (async()=>{
        try{
          const closed=await (controller.current?.exit()??true);
          if(disposed)return;
          // Release the fallback's scroll lock and inert siblings before the new
          // route mounts, including when the browser has no Fullscreen API.
          release?.();
          if(closed&&destination.origin===location.origin)router.push(destination.pathname+destination.search+destination.hash);
          else window.location.assign(destination.href);
        }finally{navigating.current=false;}
      })();
    };
    root.addEventListener('click',click,true);
    return()=>{disposed=true;root.removeEventListener('click',click,true);};
  },[router]);

  const toggleFullscreen = () => controller.current?.toggle();

  const enterFullscreen=useCallback(()=>{if(!expandedRef.current)return controller.current?.toggle();},[]);
  const exitFullscreen=useCallback(()=>controller.current?.exit(),[]);
  return { workspace, expanded, toggleFullscreen, enterFullscreen, exitFullscreen };
}
