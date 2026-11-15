// Dependency-free checker for lib/part-labels/<asset>.json.
// Mirrors docs/part-labelling/labels.schema.json and adds the cross-file checks the
// schema cannot express (ids exist in the inventory, each id used once, unique component ids).

export const CATEGORIES=['block-and-heads','valve-train-covers','intake','exhaust','ignition','fuel','accessory-drive','cooling','lubrication','electrical-and-wiring','output-side','mounting-and-brackets','fasteners','hoses-and-lines','stand-or-display-base','braking','steering','suspension','wheels-and-tyres','drivetrain','transmission','forced-induction','electric-drive','body-panels','structure-and-frame','lighting','glazing-and-mirrors','interior-and-controls','seals-and-gaskets','bearings-and-bushings','housings-and-casings','sensors-and-control','unidentified'];
// Keys of technicalSources in lib/component-research.mjs (checked by tests/part-labels.test.mjs).
export const SOURCES=['timingbelt','gasket','cabinfilter','bearing','seal','fuse','relay','bulb','headlight','washer','wiper','glazing','body','engine','piston','rings','electrical','plug','brake','master','booster','strut','mount','chassis','cooling','pump','tank','belt','drive','transmission','clutch','turbo','supercharger','fuel','carb','filter','exhaust','catalyst','ecu','motor','battery','wheel','mirror','frame','oilfilter','fuelfilter','cam','timing'];
export const EVIDENCE=['visual interpretation','human verified','source mesh name','source package'];

const TOP_KEYS=['$schema','assetId','inventoryRevision','partCount','components'];
const TOP_REQUIRED=['assetId','inventoryRevision','partCount','components'];
const COMPONENT_KEYS=['id','label','category','description','source','evidence','reviewed','confidence','note','ids'];
const COMPONENT_REQUIRED=['id','label','category','description','source','evidence','reviewed','ids'];
const SLUG=/^[a-z0-9]+(-[a-z0-9]+)*$/;
export const ASSET_ID=SLUG;
const REVISION=/^[0-9a-f]{40}$/;
const PART_ID=/^(mesh\d{2}-island\d{4}|cp-\d+-\d+)$/;
const BAD_LABEL=/^([Ii]sland|[Mm]odel piece|[Pp]iece|[Pp]art|[Rr]egion)\b|[Ii]sland \d|^\d+$/;

const isObject=value=>typeof value==='object'&&value!==null&&!Array.isArray(value);
/** JSON Schema string lengths count code points, not UTF-16 units. */
const length=value=>[...value].length;

/**
 * Validate a labels document. Returns a list of human-readable errors (empty when valid).
 * @param {unknown} data
 * @param {{revision?:string,parts:{id:string}[]}} [inventory] when given, ids, revision and partCount are checked against it
 * @param {string} [assetId] when given, the document must be for this model
 * @returns {string[]}
 */
export function validateLabels(data,inventory,assetId){
 const errors=[];
 if(!isObject(data))return ['Document must be a JSON object.'];
 for(const key of Object.keys(data))if(!TOP_KEYS.includes(key))errors.push(`Unknown top-level property "${key}".`);
 for(const key of TOP_REQUIRED)if(!(key in data))errors.push(`Missing top-level property "${key}".`);
 if('$schema' in data&&typeof data.$schema!=='string')errors.push('"$schema" must be a string.');
 if('assetId' in data&&(typeof data.assetId!=='string'||!SLUG.test(data.assetId)))errors.push('"assetId" must be a kebab-case model id.');
 if(assetId&&data.assetId!==assetId)errors.push(`"assetId" must be "${assetId}".`);
 if('inventoryRevision' in data&&(typeof data.inventoryRevision!=='string'||!REVISION.test(data.inventoryRevision)))errors.push('"inventoryRevision" must be a 40-character lowercase hex string.');
 if('partCount' in data&&(!Number.isInteger(data.partCount)||data.partCount<1))errors.push('"partCount" must be an integer of at least 1.');
 if(inventory){
  if(inventory.revision&&data.inventoryRevision!==inventory.revision)errors.push(`"inventoryRevision" ${data.inventoryRevision} does not match the inventory revision ${inventory.revision}.`);
  if(data.partCount!==inventory.parts.length)errors.push(`"partCount" ${data.partCount} does not match the inventory's ${inventory.parts.length} parts.`);
 }
 if(!Array.isArray(data.components)){if('components' in data)errors.push('"components" must be an array.');return errors;}
 if(!data.components.length)errors.push('"components" must contain at least one component.');
 const known=inventory?new Set(inventory.parts.map(part=>part.id)):null;
 const componentIds=new Map(),owner=new Map();
 data.components.forEach((component,index)=>{
  const where=isObject(component)&&typeof component.id==='string'?`Component "${component.id}"`:`Component #${index+1}`;
  if(!isObject(component)){errors.push(`${where} must be an object.`);return;}
  for(const key of Object.keys(component))if(!COMPONENT_KEYS.includes(key))errors.push(`${where}: unknown property "${key}".`);
  for(const key of COMPONENT_REQUIRED)if(!(key in component))errors.push(`${where}: missing "${key}".`);
  const {id,label,category,description,source,evidence,reviewed,confidence,note,ids}=component;
  if('id' in component){
   if(typeof id!=='string'||!SLUG.test(id))errors.push(`${where}: "id" must be a kebab-case slug.`);
   else if(componentIds.has(id))errors.push(`${where}: duplicate component id (also component #${componentIds.get(id)+1}).`);
   else componentIds.set(id,index);
  }
  if('label' in component){
   if(typeof label!=='string')errors.push(`${where}: "label" must be a string.`);
   else{
    if(length(label)<3||length(label)>60)errors.push(`${where}: "label" must be 3-60 characters.`);
    if(BAD_LABEL.test(label))errors.push(`${where}: "label" "${label}" is a placeholder name (Island, Model piece, Part, Region, bare number).`);
   }
  }
  if('category' in component&&!CATEGORIES.includes(category))errors.push(`${where}: "category" "${category}" is not one of the allowed categories.`);
  if('description' in component){
   if(typeof description!=='string')errors.push(`${where}: "description" must be a string.`);
   else if(length(description)<40||length(description)>420)errors.push(`${where}: "description" must be 40-420 characters (now ${length(description)}).`);
  }
  if('source' in component&&!SOURCES.includes(source))errors.push(`${where}: "source" "${source}" is not an allowed technical source.`);
  if('evidence' in component&&!EVIDENCE.includes(evidence))errors.push(`${where}: "evidence" must be one of ${EVIDENCE.join(', ')}.`);
  if('reviewed' in component&&typeof reviewed!=='boolean')errors.push(`${where}: "reviewed" must be true or false.`);
  if(evidence==='human verified'&&reviewed!==true)errors.push(`${where}: "reviewed" must be true when evidence is "human verified".`);
  if('confidence' in component&&(typeof confidence!=='number'||!Number.isFinite(confidence)||confidence<0||confidence>1))errors.push(`${where}: "confidence" must be a number from 0 to 1.`);
  if('note' in component&&(typeof note!=='string'||length(note)>300))errors.push(`${where}: "note" must be a string of at most 300 characters.`);
  if('ids' in component){
   if(!Array.isArray(ids)){errors.push(`${where}: "ids" must be an array.`);return;}
   if(!ids.length)errors.push(`${where}: "ids" must contain at least one part id.`);
   const seen=new Set();
   for(const partId of ids){
    if(typeof partId!=='string'||!PART_ID.test(partId)){errors.push(`${where}: "${partId}" is not a valid part id.`);continue;}
    if(seen.has(partId)){errors.push(`${where}: part id "${partId}" is listed twice.`);continue;}
    seen.add(partId);
    if(known&&!known.has(partId))errors.push(`${where}: part id "${partId}" is not in the inventory.`);
    const previous=owner.get(partId);
    if(previous!==undefined&&previous!==id)errors.push(`Part id "${partId}" is in both "${previous}" and "${id}".`);
    else owner.set(partId,id);
   }
  }
 });
 return errors;
}

/**
 * Inventory part ids that no component lists.
 * @param {{components?:{ids?:string[]}[]}} data
 * @param {{parts:{id:string}[]}} inventory
 * @returns {string[]}
 */
export function unassignedIds(data,inventory){
 const used=new Set((data?.components??[]).flatMap(component=>Array.isArray(component?.ids)?component.ids:[]));
 return inventory.parts.map(part=>part.id).filter(id=>!used.has(id));
}

const compareText=(a,b)=>a<b?-1:a>b?1:0;

/**
 * Canonical form: top-level and component keys in schema order, components sorted by category, then label, then id.
 * Part id order inside a component is preserved.
 * @template T
 * @param {T} data
 * @returns {T}
 */
export function canonicalLabels(data){
 const top={};
 for(const key of TOP_KEYS)if(key in data)top[key]=data[key];
 top.components=[...data.components].map(component=>{
  const ordered={};
  for(const key of COMPONENT_KEYS)if(component[key]!==undefined)ordered[key]=component[key];
  return ordered;
 }).sort((a,b)=>compareText(a.category,b.category)||compareText(a.label.toLowerCase(),b.label.toLowerCase())||compareText(a.label,b.label)||compareText(a.id,b.id));
 return top;
}

/** Pretty-printed (2-space) canonical JSON with a trailing newline. */
export function serializeLabels(data){
 return JSON.stringify(canonicalLabels(data),null,2)+'\n';
}
