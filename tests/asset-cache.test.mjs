import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import versions from '../lib/asset-versions.json' with {type:'json'};
import {cachedAssetUrl,versionAssetRequest} from '../lib/asset-cache.mjs';

test('asset URLs use the hash of their actual contents',async()=>{
 for(const path of ['/models/engine/inventory.json','/models/v8/preview.png']){
  const content=await readFile(new URL('../public'+path,import.meta.url));
  const hash=createHash('sha256').update(content).digest('hex');
  assert.equal(cachedAssetUrl(path),`${path}?v=${hash}`);
 }
});
test('model, inventory and preview URLs share a content versioning policy',()=>{
 const ids=new Set(Object.keys(versions).filter(path=>path.endsWith('/model.glb')).map(path=>path.split('/')[2]));
 assert.equal(ids.size,122);
 for(const id of ids)for(const file of ['model.glb','inventory.json','preview.png'])assert.match(cachedAssetUrl(`/models/${id}/${file}`),/\?v=[a-f0-9]{64}$/);
});
test('GLTF external texture requests receive their own version and retain URL parameters',()=>{
 const path=Object.keys(versions).find(path=>path.endsWith('.webp'));
 const url=new URL(versionAssetRequest(`${path}?quality=source&v=old`,'https://car360.folafunmi.com/'));
 assert.equal(url.searchParams.get('v'),versions[path]);
 assert.equal(url.searchParams.get('quality'),'source');
 assert.equal(url.pathname,path);
});
test('unknown, external and embedded resources are not rewritten',()=>{
 const base='https://car360.folafunmi.com/';
 for(const url of ['/unknown.png','https://other.example/models/engine/model.glb','data:image/png;base64,AAAA','blob:https://car360.folafunmi.com/example'])assert.equal(versionAssetRequest(url,base),url);
});
