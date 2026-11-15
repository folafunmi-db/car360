import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {readdir} from 'node:fs/promises';
import path from 'node:path';
import LabelReview,{type LabelsDocument} from '@/components/label-review';
import {isDevelopment,labelledAsset,readInventory,readLabels} from './store';
import './labels.css';

// Development-only review page for lib/part-labels/<model>.json (?asset=<model id>, default the V6).
// In any other environment notFound() fires before anything else, so the route renders the 404 page;
// it is also absent from app/sitemap.ts.
export const metadata:Metadata={title:'Part label review (dev)',robots:{index:false,follow:false}};

export default async function LabelReviewPage({searchParams}:{searchParams:Promise<{[key:string]:string|string[]|undefined}>}){
 if(!isDevelopment())notFound();
 const requested=(await searchParams).asset;
 const asset=await labelledAsset(typeof requested==='string'?requested:'engine');
 if(!asset)notFound();
 const files=(await readdir(path.join(process.cwd(),'lib','part-labels'))).filter(f=>f.endsWith('.json')).map(f=>f.slice(0,-5));
 const models=await Promise.all(files.map(async id=>({id,title:((await readInventory(id)) as unknown as {title?:string}).title??id})));
 models.sort((a,b)=>a.title.localeCompare(b.title));
 const {data,hash}=await readLabels(asset);
 return <LabelReview key={asset} assetId={asset} models={models} initial={data as LabelsDocument} initialHash={hash}/>;
}
