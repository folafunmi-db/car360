/** Download estimates use decoded file sizes, never compressed HTTP Content-Length.
 * Completion is reserved for the first rendered frame, outside this estimator. */
export function createModelLoadingProgress(now = () => performance.now()) {
 let expectedTotal=0,sizes={},completed=new Set(),modelPath='',modelLoaded=0,started=now(),lastByteAt=started,loaded=0,percent=0;
 function begin(resources, path, total=Object.values(resources).reduce((n,v)=>n+v,0)) {
  expectedTotal=total;sizes=resources;modelPath=path;completed=new Set();modelLoaded=0;loaded=0;started=now();lastByteAt=started;
 }
 function update(bytes) {
  if(bytes>loaded)lastByteAt=now();loaded=bytes;
 }
 function model(bytes) {
  modelLoaded=Math.min(Math.max(0,bytes),sizes[modelPath]??0);
  update(modelLoaded+[...completed].reduce((n,p)=>n+(sizes[p]??0),0));
 }
 function resource(path) {
  if(path===modelPath||completed.has(path)||!sizes[path])return;
  completed.add(path);update(modelLoaded+[...completed].reduce((n,p)=>n+sizes[p],0));
 }
 function snapshot() {
  const total=expectedTotal,elapsed=(now()-started)/1000;
  const preparing=total>0&&loaded>=total;
  percent=Math.max(percent,total?Math.min(99,Math.floor(loaded/total*95)):0);
  const seconds=!preparing&&loaded>0&&elapsed>=1&&now()-lastByteAt<5000
   ?Math.max(1,Math.ceil((total-loaded)/(loaded/elapsed))):null;
  return {percent,seconds,preparing};
 }
 return {begin,model,resource,snapshot};
}
export function loadingTimeLabel(seconds) {
 if(seconds==null||!Number.isFinite(seconds))return 'Estimating time remaining…';
 if(seconds<60)return `About ${Math.max(1,Math.ceil(seconds/5)*5)} seconds left`;
 const minutes=Math.ceil(seconds/60);return `About ${minutes} ${minutes===1?'minute':'minutes'} left`;
}
