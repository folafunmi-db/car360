import type {Metadata} from 'next';
import Workbench from '@/components/workbench';
import {structuredData,websiteSchema} from '@/lib/seo.mjs';
export const metadata:Metadata={alternates:{canonical:'/'}};
export default function Home() { return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:structuredData(websiteSchema())}}/><Workbench /></>; }
