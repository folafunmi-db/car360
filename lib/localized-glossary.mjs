import {glossary} from './mechanical-glossary.mjs';
import {translateText} from './language.mjs';
import {normalizePartName} from './part-search.mjs';
/** Match titles only, in the chosen language or the original English. */
export function searchLocalizedGlossary(query,locale='en'){
 const words=normalizePartName(query).split(' ').filter(Boolean);
 return glossary.filter(entry=>[entry.term,translateText(entry.term,locale)].some(title=>{
  const normalized=normalizePartName(title);return words.every(word=>normalized.includes(word));
 }));
}
// Build once per language rather than on every paragraph render. Both title sets
// remain usable when a technical paragraph still falls back to English.
const matchers=new Map();
/** @returns {{text:string,entry:{term:string,definition:string,example:string}|null}[]} */
export function localizedGlossarySegments(text,locale='en'){
 if(!matchers.has(locale)){
  const entries=glossary.flatMap(entry=>[entry.term,translateText(entry.term,locale)].map(term=>({term,entry})));
  const byTerm=new Map(entries.map(({term,entry})=>[term.toLocaleLowerCase(locale),entry]));
  const escaped=[...new Set(entries.map(({term})=>term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')))].sort((a,b)=>b.length-a.length);
  const pattern=new RegExp(`(?<![\\p{L}\\p{N}])(${escaped.join('|')})(?![\\p{L}\\p{N}])`,'giu');
  matchers.set(locale,{pattern,byTerm});
 }
 const {pattern,byTerm}=matchers.get(locale);
 return text.split(pattern).filter(Boolean).map(text=>({text,entry:byTerm.get(text.toLocaleLowerCase(locale))??null}));
}
