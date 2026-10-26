import {partAliases,normalizePartName} from './part-search.mjs';
import {regionalAliases} from './regional-part-names.mjs';
import {glossary} from './mechanical-glossary.mjs';
const aliases=new Set([...Object.values(partAliases).flat(),...Object.values(regionalAliases).flat()]);
const terms=new Set(glossary.map(entry=>entry.term));
export const ANALYTICS_OPT_OUT='car360-analytics-opt-out';
export const eventFields={
 '$pageview':[],part_viewed:['model_id','category','entry_source'],part_exited:['model_id','duration_ms','interactions'],
 part_search:['search_id','category','query_length','result_count','catalog_result_count','top_model_id','matched_alias_type','matched_alias'],
 search_result_selected:['search_id','model_id','category','rank','duration_ms','matched_alias_type','matched_alias'],system_filtered:['category'],
 component_selected:['model_id','component_id','selection_type','source'],viewer_action:['model_id','action','enabled','amount'],
 breakdown_available:['model_id','step_count','eligible'],breakdown_started:['model_id','guide_id','step_count'],breakdown_step_viewed:['model_id','guide_id','step','step_count','component_id'],breakdown_completed:['model_id','guide_id','step_count','visited_count','duration_ms','all_steps_seen'],breakdown_exited:['model_id','guide_id','step','step_count','visited_count','duration_ms','reason'],
 glossary_opened:['source'],glossary_term_viewed:['term','source'],glossary_search:['search_id','query_length','result_count','term'],
 model_load_started:['model_id','load_id','attempt'],model_loaded:['model_id','load_id','duration_ms','selection_to_frame_ms','cache_status','texture_mode'],model_load_failed:['model_id','load_id','duration_ms','error_code'],model_load_cancelled:['model_id','load_id','duration_ms'],model_view_left_while_loading:['model_id','load_id','duration_ms'],model_retry:['model_id','attempt'],inventory_load_failed:['model_id','error_code'],
 part_navigation:['model_id','previous_model_id','source'],learning_tab_viewed:['model_id','tab'],lesson_step_viewed:['model_id','step','step_count'],symptom_part_selected:['model_id','previous_model_id'],texture_fallback:['model_id','load_id','reason'],share_created:['model_id'],
};
const common=['model_id','page_type','page_path','entry_channel','device_class','returning_visitor','schema_version'];
const transport=['token','distinct_id','$device_id','$session_id','$window_id','$lib','$lib_version','$insert_id'];
function safeValue(key,value){
 if(value===null||typeof value==='boolean')return value;
 if(typeof value==='number')return Number.isFinite(value)?Math.max(0,Math.min(value,86400000)):undefined;
 if(typeof value!=='string'||value.length>180||/[<>@?#\n\r]/.test(value))return;
 if(key==='matched_alias'&&!aliases.has(value))return;
 if(key==='term'&&!terms.has(value))return;
 if(key==='page_path'&&!/^\/(?:parts(?:\/[a-z0-9-]+)?|walkthrough)?$/.test(value))return;
 return value;
}
export function analyticsAllowed({key,hostname,production,optOut=false,privacySignal=false}){return Boolean(key&&production&&hostname==='car360.folafunmi.com'&&!optOut&&!privacySignal);}
/** @returns {Record<string,string|number|boolean|null>|null} */
export function sanitizeAnalyticsEvent(event,properties={},includeTransport=false){
 if(!Object.hasOwn(eventFields,event))return null;
 const allowed=new Set([...eventFields[event],...common,...(includeTransport?transport:[])]),clean={};
 for(const [key,value] of Object.entries(properties)){if(!allowed.has(key))continue;const safe=safeValue(key,value);if(safe!==undefined)clean[key]=safe;}
 if(includeTransport){
  clean.$geoip_disable=true;clean.$process_person_profile=false;
  const path=typeof clean.page_path==='string'?clean.page_path:'/';
  clean.$current_url='https://car360.folafunmi.com'+path;clean.$pathname=path;
 }
 return clean;
}
/** @returns {{category:string,query_length:string,result_count:number,matched_alias_type:string,top_model_id?:string,matched_alias?:string}} */
export function searchSummary(query,results,category){
 const normalized=normalizePartName(query),length=query.trim().length,summary={category,query_length:length<=3?'1-3':length<=10?'4-10':length<=30?'11-30':'31+',result_count:results.length,matched_alias_type:'unknown'};
 const top=results[0];if(!top)return summary;
 summary.top_model_id=top.id;
 if([normalizePartName(top.title),normalizePartName(top.id)].includes(normalized)){summary.matched_alias_type='canonical';return summary;}
 for(const [type,values] of [['regional',regionalAliases[top.id]??[]],['common',partAliases[top.id]??[]]]){
  const alias=values.find(value=>normalizePartName(value)===normalized);if(alias){summary.matched_alias_type=type;summary.matched_alias=alias;return summary;}
 }
 summary.matched_alias_type='partial_or_similar';return summary;
}
export function entryChannel(referrer){
 if(!referrer)return 'direct';
 try{const host=new URL(referrer).hostname;if(host==='car360.folafunmi.com')return 'internal';if(/(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|search\.yahoo\.com)$/.test(host))return 'organic_search';if(/(^|\.)(facebook\.com|instagram\.com|t\.co|x\.com|youtube\.com)$/.test(host))return 'social';return 'referral';}catch{return 'direct';}
}
