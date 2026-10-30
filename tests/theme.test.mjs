import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {readFile} from 'node:fs/promises';
import {themeBootstrap,THEME_KEY} from '../lib/theme.mjs';
test('theme bootstrap applies saved dark mode before hydration',()=>{
 const root={dataset:{}};
 runInNewContext(themeBootstrap,{document:{documentElement:root},localStorage:{getItem(key){assert.equal(key,THEME_KEY);return 'dark';}}});
 assert.equal(root.dataset.theme,'dark');
});
test('light, missing and invalid preferences retain the light default',()=>{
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
