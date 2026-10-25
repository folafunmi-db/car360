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
  .replace(/Mechanical identity and removal direction have not been verified\./gi,'This piece’s name and how it comes apart are not yet confirmed.')
  .replace(/Mechanical identity has not been verified\./gi,'This piece’s name is not yet confirmed.')
  .replace(/\bgeometric islands?\b/gi,'separate section')
  .replace(/\b(?:connected )?geometry regions?\b/gi,'model section')
  .replace(/\bgeometry\b/gi,'3D model')
  .replace(/\bgeometric\b/gi,'model')
  .trim();
}
export function inventoryForDisplay(inventory,assetId){
 const data=assetId?applyComponentResearch(inventory,assetId):inventory;
 return {...data,parts:data.parts.map(part=>({...part,label:explanationText(part.label.replace(/\s+geometry\b/gi,'')),description:explanationText(part.description)}))};
}
