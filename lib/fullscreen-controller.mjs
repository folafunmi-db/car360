/** WebKit's native fullscreen host can detach dynamic controls from their event root.
 * Keep the interactive viewer in the live page on Safari and WKWebView hosts.
 */
export function preferViewportFullscreen(userAgent=''){
 return /AppleWebKit/i.test(userAgent)&&!/(Chrome|Chromium|CriOS|Edg|OPR|Android)/i.test(userAgent);
}
/** Keep the viewport toggle responsive even when native fullscreen is denied or delayed. */
export function createFullscreenController({ document: doc, getElement, onChange, embedded = false }) {
 let expanded = false, nativeOwned = false, entering = false, leaving = false, disposed = false;
 const update = value => { expanded = value; if (!disposed) onChange(value); };
 let exitJob=null;
 function exitNative() {
  if(exitJob)return exitJob;
  const element=getElement();
  if(!element||doc.fullscreenElement!==element)return Promise.resolve(true);
  leaving=true;nativeOwned=false;
  // Share the pending exit so navigation cannot overtake a previous exit call.
  exitJob=Promise.resolve().then(()=>doc.exitFullscreen()).then(()=>doc.fullscreenElement!==element).catch(()=>{
   if(doc.fullscreenElement===element){nativeOwned=true;update(true);}
   return false;
  }).finally(()=>{leaving=false;exitJob=null;});
  return exitJob;
 }
 async function exit() {
  if(disposed)return true;
  update(false);
  return exitNative();
 }
 function sync() {
  if (disposed) return;
  if (getElement() && doc.fullscreenElement === getElement()) {
   nativeOwned = true;
   if (!expanded) void exitNative();
  } else if (nativeOwned) {
   nativeOwned = false;
   // A pending exit must not undo a newer click to expand the viewport.
   if (!leaving) update(false);
  }
 }
 async function toggle() {
  if (disposed) return;
  const element = getElement();
  if (!element) return;
  if (expanded) {
   update(false);
   await exitNative();
   return;
  }
  // Update the button and layout immediately, independently of browser events.
  update(true);
  if (embedded || !doc.fullscreenEnabled || !element.requestFullscreen || entering || leaving) return;
  entering = true;
  try {
   await element.requestFullscreen();
   if (doc.fullscreenElement === element) nativeOwned = true;
  } catch {
   // The full-viewport layout remains usable in embedded or restricted browsers.
  } finally {
   entering = false;
   if (disposed || !expanded) await exitNative();
  }
 }
 function escape() {
  if (disposed) return;
  update(false);
  void exitNative();
 }
 return { toggle, sync, escape, exit, dispose() { disposed = true; expanded = false; void exitNative(); } };
}
