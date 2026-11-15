import {createHash} from 'node:crypto';
import {access,readFile,rename,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {ASSET_ID} from '@/lib/part-labels/validate.mjs';

// Development-only helpers for the label review page and its save route.
const LABELS_DIR=path.join(process.cwd(),'lib','part-labels');
const MODELS_DIR=path.join(process.cwd(),'public','models');

export const isDevelopment=()=>process.env.NODE_ENV==='development';
export const hashText=(text:string)=>createHash('sha1').update(text).digest('hex');
export const labelsPath=(asset:string)=>path.join(LABELS_DIR,`${asset}.json`);

/** Only catalog ids with a labels file are editable; anything else (including path tricks) is rejected. */
export async function labelledAsset(asset:unknown){
 if(typeof asset!=='string'||!ASSET_ID.test(asset))return null;
 try{await access(labelsPath(asset));await access(path.join(MODELS_DIR,asset,'inventory.json'));return asset;}catch{return null;}
}

export async function readLabels(asset:string){
 const text=await readFile(labelsPath(asset),'utf8');
 return {data:JSON.parse(text) as unknown,hash:hashText(text)};
}

export async function readInventory(asset:string){
 return JSON.parse(await readFile(path.join(MODELS_DIR,asset,'inventory.json'),'utf8')) as {revision:string;parts:{id:string}[]};
}

/** Write via a temporary file so a crash never leaves a half-written labels file. */
export async function writeLabels(asset:string,text:string){
 const file=labelsPath(asset),temporary=`${file}.${process.pid}.tmp`;
 await writeFile(temporary,text,'utf8');
 await rename(temporary,file);
 return hashText(text);
}
