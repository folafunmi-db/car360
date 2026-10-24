'use client';

import { useEffect, useRef, useState } from 'react';
import { createFullscreenController } from '@/lib/fullscreen-controller.mjs';

export function useWorkspaceFullscreen() {
  const workspace = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const controller = useRef<ReturnType<typeof createFullscreenController> | null>(null);

  useEffect(() => {
    const instance = createFullscreenController({
      document,
      getElement: () => workspace.current,
      onChange: (value: boolean) => setExpanded(value),
      embedded: window.self !== window.top,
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
    return () => {
      document.body.style.overflow = previousOverflow;
      siblings.forEach(({ element, inert }) => { element.inert = inert; });
      document.removeEventListener('keydown', keydown);
      previousFocus?.focus({ preventScroll: true });
    };
  }, [expanded]);

  const toggleFullscreen = () => controller.current?.toggle();

  return { workspace, expanded, toggleFullscreen };
}
