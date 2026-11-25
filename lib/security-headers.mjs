import {createHash} from 'node:crypto';
import {themeBootstrap} from './theme.mjs';
// Flip to true to enforce the policy once production reports stay clean.
export const CSP_ENFORCE=false;
export const CSP_HEADER=CSP_ENFORCE?'Content-Security-Policy':'Content-Security-Policy-Report-Only';
export const DEFAULT_POSTHOG_HOST='https://us.i.posthog.com';
/** sha256 source for an inline script, computed from its exact text. */
export function scriptHash(source){return `'sha256-${createHash('sha256').update(source,'utf8').digest('base64')}'`;}
// Recorded for a future hash-based script-src; see buildContentSecurityPolicy.
export const THEME_BOOTSTRAP_HASH=scriptHash(themeBootstrap);
function origin(url){try{return new URL(url).origin;}catch{return new URL(DEFAULT_POSTHOG_HOST).origin;}}
export function buildContentSecurityPolicy({production=true,posthogHost=DEFAULT_POSTHOG_HOST}={}){
 const directives={
  'default-src':["'self'"],
  // Next.js streams each statically rendered page's RSC payload as inline
  // <script> tags whose text differs per route, so no single header can list
  // their hashes without making pages dynamic (nonces). Inline scripts stay
  // allowed; adding THEME_BOOTSTRAP_HASH here would make browsers ignore
  // 'unsafe-inline' and block Next's own scripts.
  // 'wasm-unsafe-eval': MediaPipe hand tracking, the KTX2 transcoder and meshopt compile WebAssembly.
  'script-src':["'self'","'unsafe-inline'","'wasm-unsafe-eval'",...(production?[]:["'unsafe-eval'"]),"'report-sample'"],
  'style-src':["'self'","'unsafe-inline'"],
  'img-src':["'self'",'data:','blob:'],
  'font-src':["'self'"],
  'media-src':["'self'",'blob:'],
  'connect-src':["'self'",'data:','blob:',origin(posthogHost)],
  'worker-src':["'self'",'blob:'],
  'manifest-src':["'self'"],
  'frame-src':["'none'"],
  'object-src':["'none'"],
  'base-uri':["'self'"],
  'form-action':["'self'"],
  'frame-ancestors':["'none'"],
 };
 return Object.entries(directives).map(([name,values])=>`${name} ${values.join(' ')}`).join('; ');
}
export function securityHeaders(options){return [
 {key:CSP_HEADER,value:buildContentSecurityPolicy(options)},
 {key:'Cross-Origin-Opener-Policy',value:'same-origin'},
 {key:'X-Content-Type-Options',value:'nosniff'},
 {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
 {key:'Permissions-Policy',value:'camera=(self), microphone=(), geolocation=(), payment=(), usb=()'},
];}
