import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import config from '../next.config.ts';
import {CSP_ENFORCE,CSP_HEADER,THEME_BOOTSTRAP_HASH,buildContentSecurityPolicy,securityHeaders} from '../lib/security-headers.mjs';
import {themeBootstrap} from '../lib/theme.mjs';
const directives=policy=>Object.fromEntries(policy.split(';').map(part=>part.trim().split(/\s+/)).map(([name,...values])=>[name,values]));
test('every route gets the CSP and hardening headers',async()=>{
 const rules=await config.headers();
 const all=rules.find(rule=>rule.source==='/:path*');
 assert.ok(all,'catch-all header rule');
 const keys=Object.fromEntries(all.headers.map(({key,value})=>[key,value]));
 assert.equal(CSP_HEADER,CSP_ENFORCE?'Content-Security-Policy':'Content-Security-Policy-Report-Only');
 assert.ok(keys[CSP_HEADER]);
 assert.equal(keys['Cross-Origin-Opener-Policy'],'same-origin');
 assert.equal(keys['X-Content-Type-Options'],'nosniff');
 assert.match(keys['Permissions-Policy'],/camera=\(self\)/);
});
test('the policy contains the required directives',()=>{
 const csp=directives(buildContentSecurityPolicy({production:true,posthogHost:'https://eu.i.posthog.com/'}));
 assert.deepEqual(csp['default-src'],["'self'"]);
 for(const value of ["'self'","'unsafe-inline'","'wasm-unsafe-eval'","'report-sample'"])assert.ok(csp['script-src'].includes(value),value);
 assert.ok(!csp['script-src'].includes("'unsafe-eval'"),'no eval in production');
 assert.ok(!csp['script-src'].some(value=>value.startsWith("'sha256-")),'a hash would disable unsafe-inline for Next inline scripts');
 assert.ok(csp['connect-src'].includes('https://eu.i.posthog.com'));
 assert.ok(csp['worker-src'].includes('blob:')&&csp['worker-src'].includes("'self'"));
 assert.deepEqual(csp['object-src'],["'none'"]);
 assert.deepEqual(csp['base-uri'],["'self'"]);
 assert.deepEqual(csp['frame-ancestors'],["'none'"]);
 assert.deepEqual(csp['form-action'],["'self'"]);
 assert.deepEqual(csp['font-src'],["'self'"]);
 for(const name of ['img-src','media-src'])assert.ok(csp[name]);
 assert.ok(directives(buildContentSecurityPolicy({production:false}))['script-src'].includes("'unsafe-eval'"));
 assert.ok(directives(buildContentSecurityPolicy())['connect-src'].includes('https://us.i.posthog.com'));
});
test('the theme hash follows the bootstrap source',()=>{
 assert.equal(THEME_BOOTSTRAP_HASH,`'sha256-${createHash('sha256').update(themeBootstrap).digest('base64')}'`);
 assert.equal(securityHeaders().length,5);
});
