import {test} from 'node:test';
import assert from 'node:assert/strict';
import {applyAccessibility,defaultAccessibility,normalizeAccessibility,parseAccessibility} from '../lib/accessibility.mjs';
test('saved accessibility settings accept only supported values',()=>{
 assert.deepEqual(parseAccessibility('{bad json'),defaultAccessibility);
 assert.deepEqual(parseAccessibility(null),defaultAccessibility);
 assert.deepEqual(normalizeAccessibility({textSize:'2000%',contrast:'false',reducedMotion:1}),defaultAccessibility);
 const settings={textSize:'largest',contrast:true,reducedMotion:true,readingSpace:true,underlineLinks:true};
 assert.deepEqual(parseAccessibility(JSON.stringify(settings)),settings);
});
test('preferences scale type and update attributes, and resetting clears all overrides',()=>{
 const properties={},root={dataset:{},style:{setProperty:(key,value)=>properties[key]=value}};
 applyAccessibility({textSize:'larger',contrast:true,reducedMotion:true,readingSpace:true,underlineLinks:true},root);
 assert.equal(properties['--text-scale'],'1.12');assert.equal(root.dataset.contrast,'true');assert.equal(root.dataset.reduceMotion,'true');assert.equal(root.dataset.readingSpace,'true');assert.equal(root.dataset.underlineLinks,'true');
 applyAccessibility({textSize:'largest'},root);assert.equal(properties['--text-scale'],'1.25');
 applyAccessibility(defaultAccessibility,root);
 assert.equal(properties['--text-scale'],'1');assert.equal(root.dataset.textSize,'normal');
 for(const key of ['contrast','reduceMotion','readingSpace','underlineLinks'])assert.equal(root.dataset[key],'false');
});
test('reduced motion respects either the app setting or the device setting',async()=>{
 const {prefersReducedMotion}=await import('../lib/accessibility.mjs');
 const previousWindow=globalThis.window,previousDocument=globalThis.document;
 try{
  let systemReduce=false;
  globalThis.window={matchMedia:()=>({matches:systemReduce})};
  globalThis.document={documentElement:{dataset:{reduceMotion:'false'}}};
  assert.equal(prefersReducedMotion(),false);
  globalThis.document.documentElement.dataset.reduceMotion='true';assert.equal(prefersReducedMotion(),true);
  globalThis.document.documentElement.dataset.reduceMotion='false';systemReduce=true;assert.equal(prefersReducedMotion(),true);
 }finally{if(previousWindow===undefined)delete globalThis.window;else globalThis.window=previousWindow;if(previousDocument===undefined)delete globalThis.document;else globalThis.document=previousDocument;}
});
