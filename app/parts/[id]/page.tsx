import {AnalyticsPage} from '@/components/analytics';
import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import Workbench from '@/components/workbench';
import PartAnswers from '@/components/part-answers';
import {partAnswers,answerResourceSchema} from '@/lib/answer-content.mjs';
import {assemblies} from '@/lib/catalog';
import {SITE_URL,partPath,partDescription,partSchema,breadcrumbSchema,structuredData} from '@/lib/seo.mjs';
type Props={params:Promise<{id:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return assemblies.map(asset=>({id:asset.id}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {id}=await params,asset=assemblies.find(asset=>asset.id===id);if(!asset)notFound();
 const title=`${asset.title}: Function & 3D Model`,description=partDescription(asset),url=SITE_URL+partPath(id);
 return {title,description,alternates:{canonical:partPath(id)},openGraph:{title:`${title} | Car360`,description,url,images:[{url:'/opengraph-image',width:1200,height:630,alt:`Learn about the ${asset.title.toLowerCase()} on Car360`}]},twitter:{title:`${title} | Car360`,description,images:['/opengraph-image']}};
}
export default async function PartPage({params}:Props){
 const {id}=await params,asset=assemblies.find(asset=>asset.id===id);if(!asset)notFound();
 const reference=partAnswers(asset);
 return <><AnalyticsPage page="part" modelId={id}/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:structuredData([{...partSchema(asset),...answerResourceSchema(asset,reference)},breadcrumbSchema(asset)])}}/><Workbench key={id} initialAssetId={id} partPage reference={<PartAnswers asset={asset}/>}/></>;
}
