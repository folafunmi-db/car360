import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SITE_URL,partPath,partDescription,partSchema,breadcrumbSchema,catalogSchema,structuredData} from '../lib/seo.mjs';
const asset={id:'brakes',title:'Disc brake assembly',category:'Braking',function:'Brake pads press on a rotating disc to slow the wheel.'};
test('part metadata uses stable descriptive URLs and bounded descriptions',()=>{
 assert.equal(partPath('brakes'),'/parts/brakes');
 assert.equal(new URL(partPath(asset.id),SITE_URL).href,'https://car360.folafunmi.com/parts/brakes');
 assert.ok(partDescription(asset).includes('Brake pads'));
 const description=partDescription({...asset,function:'A useful explanation of braking. '.repeat(10)});
 assert.ok(description.length<=160);assert.ok(description.endsWith('…'));
});
test('structured data describes real educational content without invented ratings or products',()=>{
 const schema=partSchema(asset);
 assert.equal(schema['@type'],'LearningResource');assert.equal(schema.name,asset.title);
 assert.equal(schema.url,SITE_URL+partPath(asset.id));assert.equal(schema.description,asset.function);
 assert.equal(schema.isAccessibleForFree,true);assert.ok(!('offers' in schema));assert.ok(!('aggregateRating' in schema));
 const trail=breadcrumbSchema(asset).itemListElement;
 assert.deepEqual(trail.map(item=>item.position),[1,2,3]);assert.equal(trail[2].item,schema.url);
 const directory=catalogSchema([asset]);assert.equal(directory.mainEntity.numberOfItems,1);
 assert.equal(directory.mainEntity.itemListElement[0].url,schema.url);
});
test('structured data remains valid JSON and cannot terminate its script tag',()=>{
 const input={name:'</script><script>alert(1)</script>'};
 const output=structuredData(input);assert.ok(!output.includes('<'));assert.deepEqual(JSON.parse(output),input);
});
