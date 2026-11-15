import {hashText,isDevelopment,labelledAsset,readInventory,readLabels,writeLabels} from '@/app/dev/labels/store';
import {serializeLabels,validateLabels} from '@/lib/part-labels/validate.mjs';

// Dev-only endpoint behind /dev/labels. In any other environment it behaves as if it does not exist.
const notFound=()=>Response.json({error:'Not found'},{status:404});
const unknownModel=()=>Response.json({error:'Unknown model, or it has no labels file.'},{status:404});

export async function GET(request:Request){
 if(!isDevelopment())return notFound();
 const asset=await labelledAsset(new URL(request.url).searchParams.get('asset')??'engine');
 if(!asset)return unknownModel();
 return Response.json(await readLabels(asset));
}

export async function POST(request:Request){
 if(!isDevelopment())return notFound();
 const asset=await labelledAsset(new URL(request.url).searchParams.get('asset')??'engine');
 if(!asset)return unknownModel();
 let body:{data?:unknown;baseHash?:unknown};
 try{body=await request.json();}catch{return Response.json({error:'Request body must be JSON.'},{status:400});}
 const {data,baseHash}=body??{};
 const [current,inventory]=await Promise.all([readLabels(asset),readInventory(asset)]);
 // Someone (or a labelling script) changed the file after the page loaded it: never overwrite blindly.
 if(typeof baseHash==='string'&&baseHash!==current.hash)return Response.json({error:`lib/part-labels/${asset}.json changed on disk since this page loaded it. Reload to pick up those changes before saving.`,conflict:true},{status:409});
 const errors=validateLabels(data,inventory,asset);
 if(errors.length)return Response.json({error:'Validation failed.',errors},{status:422});
 const text=serializeLabels(data as Parameters<typeof serializeLabels>[0]);
 // Skip the write when nothing changed so a no-op save leaves the file's mtime alone.
 const written=hashText(text)!==current.hash;
 const hash=written?await writeLabels(asset,text):current.hash;
 return Response.json({data:JSON.parse(text),hash,written});
}
