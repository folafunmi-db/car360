import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {partAnswers,answerResourceSchema} from '../lib/answer-content.mjs';
import {alternatePartNames,partSchema,SITE_URL,partPath} from '../lib/seo.mjs';
import {componentReferences} from '../lib/component-research.mjs';
const assets=JSON.parse(await readFile(new URL('../lib/additional-assets.json',import.meta.url),'utf8'));
test('answers reuse existing content, with no invented diagnoses or components',()=>{
 for(const asset of assets){
  const resource=partAnswers(asset),ids=resource.answers.map(answer=>answer.id);
  assert.equal(new Set(ids).size,ids.length);assert.equal(resource.answers[0].answer,asset.function);
  assert.equal(resource.answers.find(answer=>answer.id==='connections').answer,asset.connection.replace(/\bsuspension geometry\b/gi,'suspension layout'));
  assert.deepEqual(resource.components.map(part=>part.label),(componentReferences[asset.id]??[]).map(part=>part.label));
  for(const answer of resource.answers){assert.ok(answer.question&&answer.answer);assert.ok(!/geometry|NVIDIA|SimReady/i.test(answer.answer));}
  for(const source of resource.sources){assert.equal(new URL(source.url).protocol,'https:');assert.ok(source.title);}
 }
});
test('structured answer text and citation URLs mirror visible reference content',()=>{
 for(const asset of assets){
  const resource=partAnswers(asset),schema=answerResourceSchema(asset,resource);
  assert.equal(schema.hasPart.length,resource.answers.length);
  for(const [i,part] of schema.hasPart.entries()){
   assert.equal(part.text,resource.answers[i].answer);assert.equal(part.name,resource.answers[i].question);
   assert.equal(part.url,SITE_URL+partPath(asset.id)+'#answer-'+resource.answers[i].id);
  }
  assert.deepEqual(schema.citation.map(source=>source.url),resource.sources.map(source=>source.url));
  assert.deepEqual(partSchema(asset).about.alternateName,alternatePartNames(asset.id));
  assert.equal(partSchema(asset).about.name,asset.title);
 }
});
test('omits unavailable answers instead of fabricating a full template',()=>{
 const minimal={id:'unknown',title:'Example part',function:'A short function.'};
 const resource=partAnswers(minimal);assert.deepEqual(resource.answers.map(item=>item.id),['function']);
 assert.deepEqual(resource.components,[]);assert.deepEqual(resource.sources,[]);
});
