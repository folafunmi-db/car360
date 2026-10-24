/** Keep provider attribution in credits, separate from the teaching copy. */
import {applyComponentResearch} from './component-research.mjs';
export function explanationText(text){
 return text.replace(/\bNVIDIA(?:\s+Sim\s*Ready)?\s+/gi,'').replace(/\bSim\s*Ready\s+/gi,'')
  .replace(/The source (?:names|calls) this mesh\s+[^.]*\.\s*/gi,'')
  .replace(/The source mesh (?:is named|name establishes)[^.]*\.\s*/gi,'')
  .replace(/This selectable region comes from the source-named [^.]*\.\s*/gi,'')
  .replace(/This region (?:belongs to|comes from) the source-named [^.]*\.\s*/gi,'')
  .replace(/This selection (?:is a disconnected region within that mesh|covers the complete visible source mesh)[^.]*\.\s*/gi,'')
  .replace(/This is source-named geometry, not a verified separately removable part\.\s*/gi,'')
  .replace(/Disconnected geometry extracted from the source mesh\.\s*/gi,'')
  .replace(/\bsource-named\s+/gi,'')
  .trim();
}
export function inventoryForDisplay(inventory,assetId){
 const data=assetId?applyComponentResearch(inventory,assetId):inventory;
 return {...data,parts:data.parts.map(part=>({...part,label:explanationText(part.label),description:explanationText(part.description)}))};
}
