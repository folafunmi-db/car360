import type {MetadataRoute} from 'next';
import {assemblies} from '@/lib/catalog';
import {SITE_URL,partPath} from '@/lib/seo.mjs';
export default function sitemap():MetadataRoute.Sitemap{return [{url:SITE_URL},{url:`${SITE_URL}/parts`},{url:`${SITE_URL}/about`},{url:`${SITE_URL}/walkthrough`},...assemblies.map(asset=>({url:SITE_URL+partPath(asset.id)}))];}
