import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {readFile} from 'node:fs/promises';
import {themeBootstrap,THEME_KEY,nextThemePreference,normalizeThemePreference,resolveTheme} from '../lib/theme.mjs';
test('theme bootstrap applies saved dark mode before hydration',()=>{
 const root={dataset:{}};
 runInNewContext(themeBootstrap,{document:{documentElement:root},localStorage:{getItem(key){assert.equal(key,THEME_KEY);return 'dark';}}});
 assert.equal(root.dataset.theme,'dark');
});
test('light, missing and invalid preferences fall back to light without a system preference',()=>{
 for(const saved of ['light',null,'invalid']){
  const root={dataset:{}};runInNewContext(themeBootstrap,{document:{documentElement:root},localStorage:{getItem:()=>saved}});assert.equal(root.dataset.theme,'light');
 }
});
test('blocked or unavailable storage never prevents page rendering',()=>{
 for(const storage of [undefined,{getItem(){throw Error('Blocked');}}]){
  const root={dataset:{}};runInNewContext(themeBootstrap,{document:{documentElement:root},localStorage:storage});assert.equal(root.dataset.theme,'light');
 }
});
test('bootstrap is in the document head and hydration does not overwrite it',async()=>{
 const layout=await readFile(new URL('../app/layout.tsx',import.meta.url),'utf8');
 assert.match(layout,/<head><script dangerouslySetInnerHTML=\{\{__html:themeBootstrap\}\}\/>[\s\S]*?<\/head><body>/);
 const workbench=await readFile(new URL('../components/workbench.tsx',import.meta.url),'utf8');
 assert.ok(!workbench.includes("useEffect(()=>{document.documentElement.dataset.theme=dark?"));
});
test('missing and invalid preferences follow the system dark setting, saved ones win',()=>{
 for(const [saved,systemDark,expected] of [[null,true,'dark'],['invalid',true,'dark'],[null,false,'light'],['light',true,'light'],['dark',false,'dark']]){
  const root={dataset:{}};
  runInNewContext(themeBootstrap,{document:{documentElement:root},localStorage:{getItem:()=>saved},matchMedia:query=>{assert.equal(query,'(prefers-color-scheme: dark)');return {matches:systemDark};}});
  assert.equal(root.dataset.theme,expected,`${saved} / system ${systemDark?'dark':'light'}`);
 }
});
test('theme preference cycles through a visible change before returning to the system setting',()=>{
 assert.deepEqual(['system','light','dark','x',null].map(normalizeThemePreference),['system','light','dark','system','system']);
 for(const systemDark of [true,false]){
  const seen=[];let preference='system';
  for(let i=0;i<3;i++){preference=nextThemePreference(preference,systemDark);seen.push(resolveTheme(preference,systemDark));}
  assert.equal(preference,'system');
  assert.deepEqual(seen,systemDark?['light','dark','dark']:['dark','light','light']);
  assert.notEqual(seen[0],seen[1]);
 }
});
test('theme controls share one preference hook, without a light/dark-only toggle',async()=>{
 for(const file of ['workbench','walkthrough']){
  const source=await readFile(new URL(`../components/${file}.tsx`,import.meta.url),'utf8');
  assert.match(source,/<ThemeButton theme=\{theme\}\/>/);
  assert.ok(!source.includes("localStorage.setItem(THEME_KEY"),file);
 }
});
