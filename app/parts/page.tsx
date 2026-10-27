import {Text} from '@/components/i18n';
import LanguagePicker from '@/components/language-picker';
import {AnalyticsPage} from '@/components/analytics';
import type {Metadata} from 'next';
import Link from 'next/link';
import {ArrowLeft} from 'lucide-react';
import {PartsDirectory} from '@/components/parts-directory';
import {assemblies} from '@/lib/catalog';
import {SITE_URL,catalogSchema,breadcrumbSchema,structuredData} from '@/lib/seo.mjs';
export const metadata:Metadata={title:'Car Parts Library — Names, Functions & 3D Models',description:'Browse engines, brakes, suspension, steering and other car parts. Learn what each part does and explore its interactive 3D model.',alternates:{canonical:'/parts'},openGraph:{title:'Car Parts Library | Car360',description:'Browse car parts by system and explore how they work in 3D.',url:`${SITE_URL}/parts`}};
export default function PartsPage(){

 return <div className="site-shell parts-directory"><AnalyticsPage page="catalog"/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:structuredData([catalogSchema(assemblies),breadcrumbSchema()])}}/><header className="site-header"><Link className="brand" href="/"><Text value={"car"}/><span className="brand-numeral">360</span><span className="brand-period">.</span></Link><Link href="/" className="directory-back"><ArrowLeft size={15}/><Text value={"Interactive garage"}/></Link><Link href="/walkthrough" prefetch={false} className="nav-walkthrough"><Text value={"How a car moves"}/></Link><LanguagePicker/></header><main><section className="page-intro"><div><span className="eyebrow"><Text value={"EXPLORE BY SYSTEM"}/></span><h1><Text value={"Car parts library"}/><span>.</span></h1><p><Text value={"Learn the names, functions and connections of "}/>{assemblies.length} <Text value={" car parts."}/></p></div></section><PartsDirectory parts={assemblies.map(({id,title,category,function:description})=>({id,title,category,function:description}))}/></main></div>;
}
