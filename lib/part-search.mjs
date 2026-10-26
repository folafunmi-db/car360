import translatedNames from './locales/parts.json' with {type:'json'};
import {regionalAliases} from './regional-part-names.mjs';

const portugueseAliases={
 crankshaft:['virabrequim'],camshaft:['comando de válvulas'],
 'cylinder-head':['cabeçote'], 'head-gasket':['junta do cabeçote'],
 'clutch-plate':['disco de embreagem'], 'brake-pad':['pastilha de freio'],
 'brake-rotor':['disco de freio'], 'brake-caliper':['pinça de freio'],
 'wheel-rim':['roda de liga leve'], 'wiper-blade':['palheta do limpador'],
 'boot-lid':['tampa do porta-malas'], 'side-mirror':['retrovisor lateral'],
 'strut-top-mount':['coxim do amortecedor'], 'engine-mount':['coxim do motor'],
 'manual-transmission':['câmbio manual'], 'automatic-transmission':['câmbio automático'],
 'drive-shaft':['eixo cardã'], 'axle-shaft':['semieixo homocinético'],
};
// Alternate names refer to catalog parts, not promises of vehicle fitment.
export const partAliases={
 'serpentine-belt':['accessory belt','auxiliary belt','drive belt','fan belt','serpentine drive belt'],
 'timing-belt':['cam belt','cambelt','camshaft belt','toothed timing belt'],
 'timing-chain-guide':['chain guide','cam chain guide','timing guide rail'],
 'timing-chain-tensioner':['chain tensioner','cam chain tensioner'],
 'timing-chain-clip':['timing clip','chain retaining clip','timing retaining bracket'],
 'intake-manifold-gasket':['inlet manifold gasket','intake gasket','inlet gasket'],
 'strut-top-mount':['top mount','strut mount','camber plate','upper strut mount'],
 'cabin-filter':['pollen filter','cabin filter','air conditioning filter','ac cabin filter','hvac filter'],
 'air-filter-housing':['air box','airbox','air cleaner housing','air cleaner box','air filter box'],
 'ball-bearing':['bearing','rolling bearing','ballbearing'],
 'oil-seal':['shaft seal','radial shaft seal','rotary shaft seal','oilseal'],
 'fuel-hose':['petrol hose','gasoline hose','fuel line hose','flexible fuel line'],
 'washer-reservoir':['washer bottle','washer tank','windscreen washer tank','windshield washer reservoir','washer fluid reservoir'],
 'automotive-relay':['relay','electrical relay','car relay'],
 'cartridge-fuse':['fuse','cartridge fuse link','electrical fuse'],
 'h1-bulb':['h1 lamp','h1 headlamp bulb','headlight bulb h1'],
 'h7-bulb':['h7 lamp','h7 headlamp bulb','headlight bulb h7'],
 'h11-bulb':['h11 lamp','h11 headlight bulb','h11 fog light bulb'],
 'p21w-bulb':['p21w lamp','p21w signal bulb'],
 'py21w-bulb':['py21w lamp','indicator bulb','turn signal bulb','amber indicator bulb'],
 'w5w-bulb':['w5w lamp','wedge bulb','position light bulb'],
 'c5w-bulb':['c5w lamp','festoon bulb','number plate bulb','interior lamp bulb'],
 headlight:['headlamp','front lamp','head light','head lamp'],
 'tail-light':['taillight','tail lamp','rear lamp','rear light','back light'],
 'wiper-blade':['wiper','windshield wiper','windscreen wiper','wiper rubber'],
 windscreen:['windshield','front glass','front windscreen','front windshield'],
 bonnet:['hood','engine hood','engine bonnet'],
 'front-door':['front car door','front door panel'],
 'rear-door':['back door','rear car door','rear door panel'],
 'front-bumper':['front bumper','front bumper skin','front bumper fascia'],
 'rear-bumper':['rear bumper','back bumper','rear bumper skin'],
 'front-fender':['front wing','front fender','front wheel arch panel'],
 'rear-fender':['rear wing','rear fender','rear quarter panel','quarter panel'],
 grille:['grill','front grille','radiator grille'],
 'boot-lid':['trunk lid','boot lid','boot cover','trunk cover'],
 'roof-panel':['roof skin','outer roof','car roof'],
 headlining:['headliner','head lining','roof lining','interior roof liner'],
 'side-skirt':['sill trim','side skirt panel','rocker panel trim'],
 spoiler:['boot spoiler','trunk spoiler','rear spoiler'],
 brakes:['disc brakes','disk brakes','disc brake assembly','disk brake assembly','brake assembly','disc brake system'],
 engine:['v6 motor','six cylinder engine','6 cylinder engine','six cylinder motor'],
 v8:['v8 motor','eight cylinder engine','8 cylinder engine'],
 v12:['v12 motor','twelve cylinder engine','12 cylinder engine'],
 suspension:['strut','suspension strut assembly','spring strut','macpherson strut'],
 alternator:['charging alternator','car alternator'],
 piston:['engine piston','piston and connecting rod','piston assembly'],
 crankshaft:['crank shaft','engine crank'],camshaft:['cam shaft','engine cam'],
 'cylinder-head':['cylinderhead','engine head'],flywheel:['fly wheel'],
 'rocker-arm':['rocker','valve rocker','rocker lever'],
 'valve-lifter':['lifter','tappet','cam follower','valve follower'],
 'head-gasket':['headgasket','cylinderhead gasket'],
 'oil-pump':['engine oil pump','lubrication pump'],
 'oil-filter':['engine oil filter','oilfilter'],
 'oil-pan':['sump','oil sump','engine sump','oilpan'],
 'spark-plug':['sparkplug','ignition plug'],
 'timing-chain':['cam chain','camshaft chain','engine timing chain'],
 'cam-sprocket':['cam sprocket','cam gear','camshaft gear','camshaft chain sprocket'],
 'crank-sprocket':['crank sprocket','crank gear','crankshaft gear'],
 'intermediate-sprocket':['intermediate gear','idler sprocket'],
 'belt-tensioner':['drive belt tensioner','accessory belt tensioner','serpentine belt tensioner','auxiliary belt tensioner'],
 'idler-pulley':['belt idler','idler wheel','drive belt idler pulley'],
 'engine-mount':['motor mount','engine mounting','motor mounting'],
 turbocharger:['turbo','turbo charger','turbo compressor','turbocompressor'],
 supercharger:['super charger','supercharged blower'],
 'manual-transmission':['manual gearbox','manual gear box','manual transmission gearbox','stick shift gearbox'],
 'automatic-transmission':['automatic gearbox','automatic gear box','auto gearbox','auto transmission'],
 'clutch-plate':['clutch disc','clutch disk','clutch friction plate','clutch driven plate'],
 differential:['diff','rear differential','rear diff','differential assembly'],
 'front-differential':['front diff','front axle diff'],
 'drive-shaft':['driveshaft','prop shaft','propshaft','propeller shaft','propellor shaft'],
 'axle-shaft':['axleshaft','half shaft','halfshaft','cv axle','cv shaft','drive axle'],
 'transfer-case':['transfer box','transfer gearbox','4wd transfer case'],
 radiator:['engine radiator','coolant radiator','rad'],
 'water-pump':['coolant pump','engine coolant pump','engine water pump'],
 thermostat:['coolant thermostat','engine thermostat'],
 'coolant-reservoir':['expansion tank','coolant expansion tank','coolant bottle','overflow tank','coolant overflow bottle','header tank'],
 'fan-shroud':['radiator fan shroud','cooling fan shroud','fan cowling'],
 'coolant-hose':['radiator hose','water hose','cooling hose','coolant pipe'],
 'fuel-injector':['injector','petrol injector','gasoline injector','fuel injection nozzle'],
 'fuel-pump':['petrol pump','gasoline pump','gas pump','fuel supply pump'],
 'fuel-tank':['petrol tank','gas tank','gasoline tank'],
 carburetor:['carburettor','carb'],
 'intake-manifold':['inlet manifold','air intake manifold','induction manifold'],
 'air-filter':['air cleaner','engine air cleaner','intake air filter','airfilter'],
 'fuel-filter':['petrol filter','gasoline filter','fuelfilter'],
 'exhaust-assembly':['exhaust system','exhaust pipes','exhaust pipe assembly'],
 'exhaust-manifold':['exhaust header','exhaust headers'],
 'catalytic-converter':['cat converter','catalyst','exhaust catalyst'],
 muffler:['silencer','exhaust silencer','back box','backbox','exhaust muffler'],
 resonator:['resonator box','exhaust resonator box'],
 'brake-booster':['brake servo','servo booster','vacuum brake booster','vacuum servo'],
 'master-cylinder':['brake master','master brake cylinder','brake master pump'],
 'brake-caliper':['caliper','calliper','brake calliper'],
 'brake-pad':['brake pads','disc brake pads','disk brake pads','brake friction pad'],
 'brake-rotor':['brake disc','brake disk','disc rotor','disk rotor','brake rotors'],
 'brake-hose':['flexible brake hose','brake flex hose','brake flexi hose','brake flexible line'],
 'steering-gearbox':['steering box','steering gear box','steering gear'],
 'power-steering-pump':['pas pump','hydraulic steering pump','steering assist pump'],
 'steering-wheel':['steeringwheel'],
 'inner-tie-rod':['inner track rod','inner track rod end','rack end','axial joint','inner tierod'],
 'outer-tie-rod':['track rod end','outer track rod','outer track rod end','tie rod end','tierod end','outer tierod'],
 'steering-rack-boot':['rack boot','rack gaiter','steering gaiter','steering bellows','steering rack bellows'],
 'upper-control-arm':['upper wishbone','upper suspension arm','upper a arm','upper track control arm','wishbone'],
 'lower-control-arm':['lower wishbone','lower suspension arm','lower a arm','lower track control arm','wishbone'],
 'control-arm-link':['suspension link','control link','suspension control arm link'],
 'shock-absorber':['shock','shocks','damper','suspension damper','shockabsorber'],
 'front-coilover':['front coil over','front coilover shock','front coilover strut'],
 'rear-coilover':['rear coil over','rear coilover shock','rear coilover strut'],
 'stabilizer-link':['sway bar link','anti roll bar link','antiroll bar link','drop link','droplink','stabiliser link','stabilizer end link'],
 'adjustable-end-link':['adjustable drop link','adjustable sway bar link','adjustable stabilizer link','adjustable anti roll bar link'],
 'wheel-hub':['hub assembly','wheel hub assembly','abs wheel hub','wheel bearing hub'],
 tire:['tyre','car tyre','car tire'],
 'wheel-rim':['rim','wheelrim','alloy wheel','alloy rim'],
 starter:['starter','starting motor','startermotor','engine starter'],
 battery:['car battery','starter battery','12v battery'],
 'engine-control-module':['ecu','ecm','engine control unit','engine computer','engine management computer','electronic control module'],
 'electric-motor':['traction motor','ev motor','electric drive motor'],
 'car-frame':['chassis','vehicle frame','car chassis'],
 'side-mirror':['wing mirror','door mirror','outside mirror','exterior mirror'],
 'rear-view-mirror':['rearview mirror','interior mirror','inside mirror','rear view mirror'],
};

/** @param {string} value */
export function normalizePartName(value){
 return value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('ß','ss').replaceAll('œ','oe')
  .replace(/\bbreaks?\b/g,'brake').replace(/[^a-z0-9]+/g,' ').trim()
  .replace(/\bv\s+(6|8|12)\b/g,'v$1').split(/\s+/).map(word=>word.length>4&&word.endsWith('ies')?word.slice(0,-3)+'y':word.length>3&&word.endsWith('s')&&!word.endsWith('ss')?word.slice(0,-1):word).join(' ');
}
// Bounded Damerau-Levenshtein: tolerate a small typo or transposition in a
// substantial word, while keeping short distinctions such as oil/fuel exact.
function similarWord(query,word){
 if(word===query||word.startsWith(query))return true;
 if(query.length<5)return false;
 const limit=query.length>=9?2:1;
 if(Math.abs(query.length-word.length)>limit)return false;
 const rows=Array.from({length:query.length+1},()=>Array(word.length+1).fill(0));
 for(let i=0;i<=query.length;i++)rows[i][0]=i;
 for(let j=0;j<=word.length;j++)rows[0][j]=j;
 for(let i=1;i<=query.length;i++)for(let j=1;j<=word.length;j++){
  rows[i][j]=Math.min(rows[i-1][j]+1,rows[i][j-1]+1,rows[i-1][j-1]+(query[i-1]===word[j-1]?0:1));
  if(i>1&&j>1&&query[i-1]===word[j-2]&&query[i-2]===word[j-1])rows[i][j]=Math.min(rows[i][j],rows[i-2][j-2]+1);
 }
 return rows[query.length][word.length]<=limit;
}
/** @template {{id:string,title:string,category:string}} T @param {T[]} assets */
export function createPartSearch(assets){
 const index=assets.map((asset,position)=>({asset,position,phrases:[asset.title,asset.id,...(partAliases[asset.id]??[]),...(regionalAliases[asset.id]??[]),...Object.values(translatedNames[asset.title]??{}),...(portugueseAliases[asset.id]??[])].map((phrase,i)=>({name:normalizePartName(phrase),alias:i>1,words:normalizePartName(`${phrase} ${asset.category}`).split(' ')})),category:normalizePartName(asset.category)}));
 /** @param {string} query @param {string} category */
 return function search(query,category='All systems'){
  const normalized=normalizePartName(query),tokens=normalized.split(' '),compact=normalized.replaceAll(' ','');
  if(query.trim()&&!normalized)return [];
  return index.filter(item=>category==='All systems'||item.asset.category===category).map(item=>{
   if(!normalized)return {...item,score:0};
   let score=item.category.includes(normalized)?7:Infinity;
   for(const phrase of item.phrases){
    if(phrase.name===normalized)score=Math.min(score,phrase.alias?1:0);
    else if(phrase.name.replaceAll(' ','').includes(compact))score=Math.min(score,phrase.alias?3:2);
    else if(tokens.every(token=>phrase.words.some(word=>word.startsWith(token))))score=Math.min(score,4);
    else if(tokens.every(token=>phrase.words.some(word=>similarWord(token,word))))score=Math.min(score,6);
   }
   return {...item,score};
  }).filter(item=>Number.isFinite(item.score)).sort((a,b)=>a.score-b.score||a.position-b.position).map(item=>item.asset);
 };
}
