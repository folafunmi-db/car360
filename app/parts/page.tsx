import {AnalyticsPage} from '@/components/analytics';
import type {Metadata} from 'next';
import Link from 'next/link';
import {ArrowLeft,ArrowUpRight} from 'lucide-react';
import {assemblies} from '@/lib/catalog';
import {SITE_URL,partPath,catalogSchema,breadcrumbSchema,structuredData} from '@/lib/seo.mjs';
export const metadata:Metadata={title:'Car Parts Library — Names, Functions & 3D Models',description:'Browse engines, brakes, suspension, steering and other car parts. Learn what each part does and explore its interactive 3D model.',alternates:{canonical:'/parts'},openGraph:{title:'Car Parts Library | Car360',description:'Browse car parts by system and explore how they work in 3D.',url:`${SITE_URL}/parts`}};
export default function PartsPage(){
 const categories=[...new Set(assemblies.map(asset=>asset.category))];
 return <div className="site-shell parts-directory"><AnalyticsPage page="catalog"/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:structuredData([catalogSchema(assemblies),breadcrumbSchema()])}}/><header className="site-header"><Link className="brand" href="/">car<span className="brand-numeral">360</span><span className="brand-period">.</span></Link><Link href="/" className="directory-back"><ArrowLeft size={15}/>Interactive garage</Link></header><main><section className="page-intro"><div><span className="eyebrow">EXPLORE BY SYSTEM</span><h1>Car parts library<span>.</span></h1><p>Learn the names, functions and connections of {assemblies.length} car parts.</p></div></section><nav className="directory-categories" aria-label="Car part systems">{categories.map((category,i)=><a href={`#system-${i}`} key={category}>{category}</a>)}</nav>{categories.map((category,i)=><section className="directory-system" id={`system-${i}`} key={category} aria-labelledby={`heading-${i}`}><h2 id={`heading-${i}`}>{category}</h2><ul>{assemblies.filter(asset=>asset.category===category).map(asset=><li key={asset.id}><Link href={partPath(asset.id)} prefetch={false}><strong>{asset.title}<ArrowUpRight size={15}/></strong><span>{asset.function}</span></Link></li>)}</ul></section>)}</main></div>;
}
