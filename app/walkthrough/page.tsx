import type {Metadata} from 'next';
import {AnalyticsPage} from '@/components/analytics';
import Walkthrough from '@/components/walkthrough';
import {SITE_URL,structuredData} from '@/lib/seo.mjs';
export const metadata:Metadata={title:'From Ignition to Motion — X-ray Car Walkthrough',description:'Follow a petrol car from battery and starter to combustion, transmission and moving wheels in an interactive 3D walkthrough.',alternates:{canonical:'/walkthrough'},openGraph:{title:'From Ignition to Motion | Car360',description:'An X-ray journey through the parts that move a car.',url:`${SITE_URL}/walkthrough`}};
export default function WalkthroughPage(){return <><AnalyticsPage page="walkthrough"/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:structuredData({'@context':'https://schema.org','@type':'LearningResource',name:'From ignition to motion',url:`${SITE_URL}/walkthrough`,description:'A chapter-by-chapter X-ray walkthrough of starting and driving a petrol car with a manual transmission and rear-wheel drive.',learningResourceType:'Interactive walkthrough',isAccessibleForFree:true,inLanguage:'en',isPartOf:{'@id':`${SITE_URL}/#website`}})}}/><Walkthrough/></>;}
