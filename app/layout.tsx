import {LanguageProvider} from '@/components/i18n';
import SiteCredit from '@/components/site-credit';
import {AnalyticsBootstrap} from '@/components/analytics';
import type { Metadata } from 'next';
import {SITE_URL,SITE_TITLE,SITE_DESCRIPTION} from '@/lib/seo.mjs';
import {themeBootstrap} from '@/lib/theme.mjs';
import fontAssets from '@/lib/font-assets.json';
import './font-faces.css';
import './globals.css';
export const metadata: Metadata = {
 metadataBase:new URL(SITE_URL),
 title:{default:SITE_TITLE,template:'%s | Car360'},
 description:SITE_DESCRIPTION,
 applicationName:'Car360',category:'education',
 robots:{index:true,follow:true,googleBot:{index:true,follow:true,'max-image-preview':'large','max-snippet':-1,'max-video-preview':-1}},
 openGraph:{type:'website',siteName:'Car360',locale:'en_US',url:SITE_URL,title:SITE_TITLE,description:SITE_DESCRIPTION,images:[{url:'/opengraph-image',width:1200,height:630,alt:'Car360 — Explore car parts and mechanics in 3D'}]},
 twitter:{card:'summary_large_image',title:SITE_TITLE,description:SITE_DESCRIPTION,images:[{url:'/opengraph-image',alt:'Car360 — Explore car parts and mechanics in 3D'}]},
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:themeBootstrap}}/>{fontAssets.preloads.map(href=><link key={href} rel="preload" href={href} as="font" type="font/woff2" crossOrigin="anonymous"/>)}</head><body><LanguageProvider>{children}<SiteCredit/><AnalyticsBootstrap/></LanguageProvider></body></html>; }
