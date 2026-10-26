import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LANGUAGE_KEY,languages,normalizeLanguage,translateText} from '../lib/language.mjs';
import {walkthroughSteps} from '../lib/walkthrough.mjs';
import {createPartSearch,normalizePartName} from '../lib/part-search.mjs';
import {glossary} from '../lib/mechanical-glossary.mjs';
import {searchLocalizedGlossary,localizedGlossarySegments} from '../lib/localized-glossary.mjs';
import names from '../lib/locales/parts.json' with {type:'json'};
import ui from '../lib/locales/ui.json' with {type:'json'};
import explanations from '../lib/locales/explanations.json' with {type:'json'};
import tour from '../lib/locales/walkthrough.json' with {type:'json'};
import additional from '../lib/additional-assets.json' with {type:'json'};
const locales=['es','fr','de','pt'];
test('browser locales resolve to supported base language with a safe English fallback',()=>{
 assert.equal(LANGUAGE_KEY,'car360-language');assert.equal(languages.length,5);
 for(const [input,expected] of [['es-MX','es'],['fr-CA','fr'],['de-DE','de'],['pt-BR','pt'],['pt-PT','pt'],['en-GB','en'],['xx','en'],[null,'en']])assert.equal(normalizeLanguage(input),expected);
});
test('every authored translation has all four target languages',()=>{
 for(const dictionary of [names,ui,explanations,tour])for(const [key,entry] of Object.entries(dictionary))for(const locale of locales)assert.ok(typeof entry[locale]==='string'&&entry[locale].trim(),`${key}: ${locale}`);
});
test('all catalog names and overview explanations are available in each language',()=>{
 assert.equal(Object.keys(names).length,122);
 for(const asset of additional)for(const locale of locales){assert.ok(names[asset.title]?.[locale],asset.title);assert.ok(explanations[asset.function]?.[locale],asset.title);}
 const core=readFileSync(new URL('../lib/catalog.ts',import.meta.url),'utf8').split('assemblies.push')[0];
 for(const match of core.matchAll(/function:'([^']+)'/g))for(const locale of locales)assert.ok(explanations[match[1]]?.[locale],match[1]);
});
test('the complete walkthrough narrative and energy paths are translated',()=>{
 for(const step of walkthroughSteps)for(const locale of locales)for(const value of [step.title,step.eyebrow,step.body,step.energy])assert.notEqual(translateText(value,locale),value,`${step.id}: ${value} (${locale})`);
});
test('translation retains whitespace and numbers while unknown source copy remains intact',()=>{
 assert.equal(translateText(' Parts library ','es'),' Biblioteca de piezas ');
 assert.equal(translateText('01 / ELECTRICAL SUPPLY','de'),'01 / STROMVERSORGUNG');
 assert.equal(translateText('About 15 seconds left','fr'),'Environ 15 s restantes');
 assert.equal(translateText('About 2 minutes left','pt'),'Cerca de 2 min restantes');
 assert.equal(translateText('Untranslated technical reference','es'),'Untranslated technical reference');
 assert.equal(translateText('Parts library','en'),'Parts library');
 assert.equal(translateText('Faded preview · Battery','es'),'Vista previa atenuada · Batería');
});
test('search finds every translated catalog title, without losing English or regional aliases',()=>{
 const assets=Object.keys(names).map((title,i)=>({id:additional.find(a=>a.title===title)?.id??['brakes','engine','v8','v12','suspension','alternator'][i],title,category:'All'}));
 const search=createPartSearch(assets);
 for(const asset of assets)for(const locale of locales)assert.ok(search(names[asset.title][locale]).some(result=>result.id===asset.id),`${asset.title}: ${locale}`);
 assert.equal(search('Stoßdämpfer')[0].id,'shock-absorber');assert.equal(search('Bujía')[0].id,'spark-plug');assert.equal(search('bougie d’allumage')[0].id,'spark-plug');assert.equal(search('vela de ignição')[0].id,'spark-plug');
 assert.equal(search('sump')[0].id,'oil-pan');assert.equal(search('virabrequim')[0].id,'crankshaft');assert.equal(search('pastilha de freio')[0].id,'brake-pad');assert.equal(search('câmbio manual')[0].id,'manual-transmission');assert.equal(normalizePartName('Stossdämpfer'),normalizePartName('Stoßdämpfer'));
});
test('glossary terms and definitions are translated and search remains title-only',()=>{
 for(const entry of glossary)for(const locale of locales){assert.ok((ui[entry.term]??names[entry.term])?.[locale],entry.term);assert.ok(explanations[entry.definition]?.[locale],entry.term);assert.ok(searchLocalizedGlossary(translateText(entry.term,locale),locale).includes(entry),entry.term);}
 assert.deepEqual(searchLocalizedGlossary('force acting','fr'),[]);
 assert.equal(searchLocalizedGlossary('Drehmoment','de')[0].term,'Torque');
 assert.equal(searchLocalizedGlossary('par motor','es')[0].term,'Torque');
});
test('translated inline glossary terms retain their original definition identity',()=>{
 const segments=localizedGlossarySegments('Le frottement ralentit le rotor.','fr');
 assert.equal(segments.map(s=>s.text).join(''),'Le frottement ralentit le rotor.');
 assert.deepEqual(segments.filter(s=>s.entry).map(s=>s.entry.term),['Friction','Rotor']);
 assert.equal(localizedGlossarySegments('rotorcraft','en').filter(s=>s.entry).length,0);
});
