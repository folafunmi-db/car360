import test from 'node:test';
import assert from 'node:assert/strict';
import {createModelLoadingProgress,loadingTimeLabel} from '../lib/model-loading-progress.mjs';
test('counts model and textures once, reserves completion until rendered',()=>{
 let clock=0;const p=createModelLoadingProgress(()=>clock);
 p.begin({'/model':100,'/texture':100},'/model');p.model(100);clock=2000;
 assert.deepEqual(p.snapshot(),{percent:47,seconds:2,preparing:false});
 p.resource('/texture');p.resource('/texture');p.resource('/model');p.resource('blob:unknown');
 assert.deepEqual(p.snapshot(),{percent:95,seconds:null,preparing:true});
});
test('does not invent estimates for startup, unknown sizes or stalled connections',()=>{
 let clock=0;const p=createModelLoadingProgress(()=>clock);
 assert.equal(p.snapshot().seconds,null);p.begin({'/model':100},'/model');p.model(10);
 assert.equal(p.snapshot().seconds,null);clock=2000;assert.equal(p.snapshot().seconds,18);
 clock=6000;assert.equal(p.snapshot().seconds,null);p.model(20);assert.equal(p.snapshot().seconds,24);
});
test('fallback clears transfer samples while progress never moves backwards',()=>{
 let clock=0;const p=createModelLoadingProgress(()=>clock);
 p.begin({'/model':100},'/model');p.model(80);const previous=p.snapshot().percent;
 clock=1000;p.begin({'/model':100,'/texture':200},'/model');
 assert.equal(p.snapshot().percent,previous);assert.equal(p.snapshot().seconds,null);
 p.model(1000);assert.equal(p.snapshot().preparing,false);
 p.resource('/texture');assert.equal(p.snapshot().preparing,true);
});
test('formats approximate time with readable rounded intervals',()=>{
 assert.equal(loadingTimeLabel(null),'Estimating time remaining…');
 assert.equal(loadingTimeLabel(7),'About 10 seconds left');
 assert.equal(loadingTimeLabel(60),'About 1 minute left');
 assert.equal(loadingTimeLabel(90),'About 2 minutes left');
});
test('download manifests have exact on-disk byte sizes in both texture modes',async()=>{
 const {readFile,stat}=await import('node:fs/promises');
 const manifest=JSON.parse(await readFile(new URL('../lib/model-loading-sizes.json',import.meta.url),'utf8'));
 assert.equal(Object.keys(manifest.models).length,122);
 for(const [id,sizes] of Object.entries(manifest.models)){
  assert.equal(sizes.model,(await stat(new URL(`../public/models/${id}/model.glb`,import.meta.url))).size);
  assert.ok(sizes.webp>=sizes.model);assert.ok(sizes.ktx2>=sizes.model);
 }
 for(const [path,bytes] of Object.entries(manifest.resources))assert.equal(bytes,(await stat(new URL('../public'+path,import.meta.url))).size,path);
});
