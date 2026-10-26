import {partAliases} from './part-search.mjs';
import {regionalAliases} from './regional-part-names.mjs';
export const SITE_URL='https://car360.folafunmi.com';
export const SITE_TITLE='Car360 — Learn Car Parts & Mechanics in 3D';
export const SITE_DESCRIPTION='Learn what car parts do with interactive 3D models. Explore engines, brakes, suspension and more, with selectable components and exploded views.';
export const partPath=id=>`/parts/${encodeURIComponent(id)}`;
export function partDescription(asset){
 const text=`${asset.function} Explore the ${asset.title.toLowerCase()} in 3D on Car360.`;
 if(text.length<=160)return text;
 return text.slice(0,157).replace(/\s+\S*$/,'')+'…';
}
export function websiteSchema(){return {'@context':'https://schema.org','@type':'WebSite','@id':`${SITE_URL}/#website`,name:'Car360',url:SITE_URL,description:SITE_DESCRIPTION,inLanguage:'en',hasPart:[{'@type':'CollectionPage',url:`${SITE_URL}/parts`,name:'Car parts library'},{'@type':'AboutPage',url:`${SITE_URL}/about`,name:'About Car360 & Our References'}]};}
export function partSchema(asset){return {'@context':'https://schema.org','@type':'LearningResource','@id':`${SITE_URL}${partPath(asset.id)}#resource`,name:asset.title,url:`${SITE_URL}${partPath(asset.id)}`,description:asset.function,learningResourceType:'Interactive 3D model',educationalUse:'Learning about car parts and mechanics',isAccessibleForFree:true,inLanguage:'en',about:{'@type':'DefinedTerm','@id':`${SITE_URL}${partPath(asset.id)}#part`,name:asset.title,alternateName:alternatePartNames(asset.id),description:asset.function},keywords:asset.category,mainEntityOfPage:{'@type':'WebPage','@id':`${SITE_URL}${partPath(asset.id)}`} ,isPartOf:{'@id':`${SITE_URL}/#website`}};}
export function breadcrumbSchema(asset){return {'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{name:'Home',item:SITE_URL},{name:'Car parts',item:`${SITE_URL}/parts`},...(asset?[{name:asset.title,item:`${SITE_URL}${partPath(asset.id)}`}]:[])].map((item,i)=>({'@type':'ListItem',position:i+1,...item}))};}
export function catalogSchema(assets){return {'@context':'https://schema.org','@type':'CollectionPage',name:'Car parts library',url:`${SITE_URL}/parts`,description:'Browse car parts by system and learn what each part does in 3D.',mainEntity:{'@type':'ItemList',numberOfItems:assets.length,itemListElement:assets.map((asset,i)=>({'@type':'ListItem',position:i+1,name:asset.title,url:`${SITE_URL}${partPath(asset.id)}`}))}};}
// Escape tags even when future catalog text comes from an external source.
export function structuredData(value){return JSON.stringify(value).replace(/</g,'\\u003c');}

export function alternatePartNames(id){return [...new Set([...(regionalAliases[id]??[]),...(partAliases[id]??[])])].slice(0,5);}
