export const ACCESSIBILITY_KEY='car360-accessibility';
export const defaultAccessibility={textSize:'normal',contrast:false,reducedMotion:false,readingSpace:false,underlineLinks:false};
export function normalizeAccessibility(value){
 const source=value&&typeof value==='object'?value:{};
 return {textSize:['normal','larger','largest'].includes(source.textSize)?source.textSize:'normal',contrast:source.contrast===true,reducedMotion:source.reducedMotion===true,readingSpace:source.readingSpace===true,underlineLinks:source.underlineLinks===true};
}
export function parseAccessibility(value){try{return normalizeAccessibility(JSON.parse(value??'null'));}catch{return {...defaultAccessibility};}}
export function applyAccessibility(value,root){
 const settings=normalizeAccessibility(value);
 root.style.setProperty('--text-scale',String({normal:1,larger:1.12,largest:1.25}[settings.textSize]));
 root.dataset.textSize=settings.textSize;
 root.dataset.contrast=String(settings.contrast);
 root.dataset.reduceMotion=String(settings.reducedMotion);
 root.dataset.readingSpace=String(settings.readingSpace);
 root.dataset.underlineLinks=String(settings.underlineLinks);
}
export function prefersReducedMotion(){
 return typeof window!=='undefined'&&(document.documentElement.dataset.reduceMotion==='true'||window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}
