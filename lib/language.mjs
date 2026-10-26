import explanations from './locales/explanations.json' with {type:'json'};
import ui from './locales/ui.json' with {type:'json'};
import tour from './locales/walkthrough.json' with {type:'json'};
import names from './locales/parts.json' with {type:'json'};
export const LANGUAGE_KEY='car360-language';
export const languages=[{code:'en',name:'English'},{code:'es',name:'Español'},{code:'fr',name:'Français'},{code:'de',name:'Deutsch'},{code:'pt',name:'Português'}];
export function normalizeLanguage(value){const code=String(value??'').toLowerCase().split('-')[0];return languages.some(language=>language.code===code)?code:'en';}
const dictionaries={...names,...explanations,...tour,...ui};
const caseInsensitive=new Map(Object.keys(dictionaries).map(key=>[key.toLowerCase(),key]));
export function translateText(text,locale='en'){
 if(typeof text!=='string'||locale==='en')return text;
 const key=text.trim(),entry=ui[key]??tour[key]??names[key]??explanations[key];
 let translated=entry?.[locale];
 if(!translated){const numbered=key.match(/^(\d+\s*\/\s*)(.+)$/);if(numbered){const value=ui[numbered[2]]?.[locale]??tour[numbered[2]]?.[locale];if(value)translated=numbered[1]+value;}}
 if(!translated){const preview=key.match(/^Faded preview · (.+)$/);if(preview)translated=translateText('Faded preview',locale)+' · '+preview[1].split(' + ').map(name=>translateText(name,locale)).join(' + ');}
 if(!translated){const minutes=key.match(/^About (\d+) (seconds?|minutes?) left$/);if(minutes){const [,,unit]=minutes,n=minutes[1];const patterns={es:`Aproximadamente ${n} ${unit.startsWith('minute')?'min':'s'} restantes`,fr:`Environ ${n} ${unit.startsWith('minute')?'min':'s'} restantes`,de:`Noch etwa ${n} ${unit.startsWith('minute')?'Min.':'Sek.'}`,pt:`Cerca de ${n} ${unit.startsWith('minute')?'min':'s'} restantes`};translated=patterns[locale];}}
 if(!translated){
  const original=caseInsensitive.get(key.toLowerCase());
  const value=original?dictionaries[original]?.[locale]:undefined;
  if(value)translated=key===key.toUpperCase()?value.toLocaleUpperCase(locale):key===key.toLowerCase()?value.toLocaleLowerCase(locale):value;
 }
 if(!translated){
  const intro=key.match(/^Understand the (.+)$/i);
  if(intro){const category=translateText(intro[1],locale);translated={es:`Conoce: ${category}`,fr:`Comprendre : ${category}`,de:`Verstehen: ${category}`,pt:`Compreenda: ${category}`}[locale];}
  const components=key.match(/^(\d+) components$/);
  if(components)translated=components[1]+' '+translateText('components',locale);
  const separated=key.match(/^SEPARATED · (\d+%)$/);
  if(separated)translated=translateText('SEPARATED',locale)+' · '+separated[1];
 }
 if(!translated)return text;
 return text.slice(0,text.length-text.trimStart().length)+translated+text.slice(text.trimEnd().length);
}
