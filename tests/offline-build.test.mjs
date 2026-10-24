import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {prepareOfflineShell} from '../scripts/offline-shell.mjs';
test('offline shell is ready for a deployment snapshot immediately after compilation',async()=>{
 const root=await mkdtemp(path.join(tmpdir(),'car360-offline-build-'));
 try{
  const distDir=path.join(root,'custom-output');await mkdir(path.join(distDir,'static/chunks'),{recursive:true});await mkdir(path.join(root,'public'));
  await writeFile(path.join(distDir,'static/chunks/viewer.js'),'viewer runtime');
  await writeFile(path.join(distDir,'static/chunks/app.css'),'garage styles');
  await writeFile(path.join(distDir,'static/chunks/viewer.js.map'),'not required offline');
  const original={shellVersion:'test-version',assets:{brakes:{version:'model-hash',files:[],bytes:0}}};
  await writeFile(path.join(root,'public/offline-manifest.json'),JSON.stringify(original));
  await prepareOfflineShell({projectDir:root,distDir});
  // Model a hosting adapter taking its static-file snapshot before npm postbuild.
  const snapshot=JSON.parse(await readFile(path.join(root,'public/offline-manifest.json'),'utf8'));
  assert.equal(snapshot.shellVersion,original.shellVersion);assert.deepEqual(snapshot.assets,original.assets);
  assert.deepEqual(snapshot.shellFiles,[{url:'/_next/static/chunks/app.css',bytes:13},{url:'/_next/static/chunks/viewer.js',bytes:14}]);
 }finally{await rm(root,{recursive:true,force:true});}
});
