import {componentReferences,referencesFor} from './component-research.mjs';
import {alternatePartNames,SITE_URL,partPath} from './seo.mjs';
import {explanationText} from './explanation-text.mjs';
const answerText=text=>explanationText(text.replace(/\bsuspension geometry\b/gi,'suspension layout'));

/** Reuse the catalog's explanations and references rather than inventing Q&A. */
export function partAnswers(asset){
 const names=alternatePartNames(asset.id);
 /** @type {{label:string,description:string}[]} */
 const components=(componentReferences[asset.id]??[]).map(({label,description})=>({label,description:answerText(description)}));
 const answers=[{id:'function',question:`What does the ${asset.title.toLowerCase()} do?`,answer:answerText(asset.function)}];
 if(asset.connection?.trim())answers.push({id:'connections',question:`How does the ${asset.title.toLowerCase()} connect to other car parts?`,answer:answerText(asset.connection)});
 if(names.length)answers.push({id:'names',question:`What other names are used for the ${asset.title.toLowerCase()}?`,answer:`Other names include ${names.join(', ')}. Names can vary by country and workshop.`});
 if(components.length)answers.push({id:'components',question:`What are the typical components of the ${asset.title.toLowerCase()}?`,answer:components.map(part=>`${part.label}: ${part.description}`).join(' ')});
 const sources=referencesFor(asset.id).filter(Boolean);
 return {answers,components,sources};
}
export function answerResourceSchema(asset,resource){
 const url=SITE_URL+partPath(asset.id);
 return {hasPart:resource.answers.map(item=>({'@type':'WebPageElement','@id':`${url}#answer-${item.id}`,url:`${url}#answer-${item.id}`,name:item.question,text:item.answer})),citation:resource.sources.map(source=>({'@type':'CreativeWork',name:source.title,url:source.url}))};
}
