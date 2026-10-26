import {test} from 'node:test';
import assert from 'node:assert/strict';
import {analyticsAllowed,sanitizeAnalyticsEvent,searchSummary,entryChannel} from '../lib/analytics-policy.mjs';
import {posthogConfig} from '../lib/posthog-config.mjs';
import {createBreakdownTracker,createVisibleClock} from '../lib/learning-analytics.mjs';
test('production tracking excludes local development, preview hosts, opt-outs and browser privacy signals',()=>{
 const valid={key:'public-project-token',hostname:'car360.folafunmi.com',production:true};assert.equal(analyticsAllowed(valid),true);
 for(const patch of [{hostname:'localhost'},{hostname:'127.0.0.1'},{hostname:'car360-preview.vercel.app'},{hostname:'car360.folafunmi.com.evil.example'},{key:''},{production:false},{optOut:true},{privacySignal:true}])assert.equal(analyticsAllowed({...valid,...patch}),false);
});
test('search summaries keep public aliases and counts without collecting entered text',()=>{
 const ecu={id:'engine-control-module',title:'Engine control module'};
 const alias=searchSummary('brain box',[ecu],'All systems');assert.equal(alias.matched_alias_type,'regional');assert.equal(alias.matched_alias,'brain box');
 const unknown=searchSummary('My name is Jane jane@example.com 555-555-5555',[],'Electrical');assert.equal(unknown.result_count,0);assert.equal(unknown.query_length,'31+');assert.ok(!JSON.stringify(unknown).includes('Jane'));assert.ok(!JSON.stringify(unknown).includes('example.com'));
 const typo=searchSummary('alternaetr',[{id:'alternator',title:'Alternator'}],'All systems');assert.equal(typo.matched_alias_type,'partial_or_similar');assert.equal(typo.matched_alias,undefined);
});
test('outbound events strip search text, shared URLs, paths, person data and nested payloads',()=>{
 const clean=sanitizeAnalyticsEvent('part_search',{search_id:'attempt-1',category:'Braking',result_count:0,query:'email@example.com',page_path:'/parts/brakes',url:'https://site/?secret=abc#view=details',$current_url:'https://site/?secret=abc',$referrer:'https://search/?q=private',$set:{email:'email@example.com'},raw_search:'private',unknown:'private',token:'public-token',distinct_id:'random-browser-id'},true);
 assert.equal(clean.token,'public-token');assert.equal(clean.distinct_id,'random-browser-id');assert.equal(clean.$current_url,'https://car360.folafunmi.com/parts/brakes');assert.equal(clean.$pathname,'/parts/brakes');
 assert.equal(clean.$geoip_disable,true);assert.equal(clean.$process_person_profile,false);assert.ok(!JSON.stringify(clean).includes('private'));assert.ok(!JSON.stringify(clean).includes('secret'));assert.ok(!JSON.stringify(clean).includes('email@'));
 assert.equal(sanitizeAnalyticsEvent('$snapshot',{snapshot:'recording'}),null);assert.equal(sanitizeAnalyticsEvent('$autocapture',{text:'user input'}),null);
 assert.equal(sanitizeAnalyticsEvent('glossary_term_viewed',{term:'Private Name',source:'modal'}).term,undefined);
 assert.equal(sanitizeAnalyticsEvent('part_search',{matched_alias:'Private Name'}).matched_alias,undefined);
 assert.equal(sanitizeAnalyticsEvent('model_loaded',{duration_ms:Infinity}).duration_ms,undefined);
});
test('privacy settings are enforced again at the actual SDK send boundary',()=>{
 let enabled=true;const config=posthogConfig('https://us.i.posthog.com',()=>enabled);
 assert.equal(config.autocapture,false);assert.equal(config.disable_session_recording,true);assert.equal(config.person_profiles,'never');assert.equal(config.disable_external_dependency_loading,true);assert.equal(config.advanced_disable_flags,true);assert.equal(config.capture_pageview,false);assert.equal(config.respect_dnt,true);
 const event={event:'model_loaded',properties:{model_id:'engine',duration_ms:1200,$current_url:'https://site/?secret=private#view=private',query:'private'},timestamp:new Date()};
 const sent=config.before_send(event);assert.equal(sent.properties.duration_ms,1200);assert.ok(!JSON.stringify(sent).includes('private'));
 enabled=false;assert.equal(config.before_send(event),null);
});
test('breakdown completion is separate from closing, measures actual steps seen and excludes unavailable guides',()=>{
 let time=0;const events=[],tracker=createBreakdownTracker({emit:(event,props)=>events.push({event,...props}),now:()=>time,makeId:()=> 'guide-1'});
 tracker.step({model_id:'brakes',index:0,count:1});assert.equal(events.length,0);
 tracker.step({model_id:'brakes',index:0,count:3,component_id:'caliper'});time=1000;tracker.step({model_id:'brakes',index:2,count:3,component_id:'rotor'});tracker.exit('closed');
 assert.equal(events.at(-1).event,'breakdown_exited');assert.equal(events.at(-1).visited_count,2);assert.equal(events.at(-1).step,3);assert.ok(!events.some(event=>event.event==='breakdown_completed'));
 tracker.step({model_id:'brakes',index:0,count:2});tracker.step({model_id:'brakes',index:1,count:2});time=2500;tracker.finish();
 assert.equal(events.at(-1).event,'breakdown_completed');assert.equal(events.at(-1).all_steps_seen,true);assert.equal(events.at(-1).duration_ms,1500);
 const count=events.length;tracker.exit('reset');assert.equal(events.length,count);
 tracker.step({model_id:'brakes',index:2,count:3});tracker.finish();assert.equal(events.at(-1).all_steps_seen,false);
});
test('part changes close the old breakdown with its original model ID',()=>{
 const events=[],tracker=createBreakdownTracker({emit:(event,props)=>events.push({event,...props}),makeId:()=> 'guide'});
 tracker.step({model_id:'brakes',index:0,count:2});tracker.step({model_id:'engine',index:0,count:3});
 const exit=events.find(event=>event.event==='breakdown_exited');assert.equal(exit.model_id,'brakes');assert.equal(exit.reason,'part_changed');assert.equal(events.at(-1).model_id,'engine');
});
test('reading time excludes hidden tabs and handles repeated visibility notifications',()=>{
 let now=0;const clock=createVisibleClock(()=>now,true);now=1000;clock.setVisible(false);now=20000;assert.equal(clock.read(),1000);clock.setVisible(false);clock.setVisible(true);now=21000;clock.setVisible(true);assert.equal(clock.read(),2000);
});
test('entry attribution returns channels without sending referrer URLs or search queries',()=>{
 assert.equal(entryChannel('https://www.google.com/search?q=private'),'organic_search');assert.equal(entryChannel('https://car360.folafunmi.com/parts/brakes#view=private'),'internal');assert.equal(entryChannel('https://instagram.com/?secret=private'),'social');assert.equal(entryChannel(''),'direct');assert.equal(entryChannel('invalid'),'direct');
});
