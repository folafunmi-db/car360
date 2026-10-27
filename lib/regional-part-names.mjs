// Countries document observed usage, not exclusive vocabulary or vehicle fitment.
// Keep search global: visitors should not need to know a term's country of origin.
export const regionalPartNames = [
 {countries:['NG'],assetIds:['engine-control-module'],names:['brain box','brainbox','engine brain box'],source:'https://opor.ng/en/board/m-160135/'},
 {countries:['NG'],assetIds:['starter'],names:['kick starter','kickstarter','kick starter motor'],source:'https://autofactorng.com/product/spare-parts/genuine-kick-starter-motor-28100-20020'},
 {countries:['NG'],assetIds:['head-gasket'],names:['top gasket','top cylinder gasket','top cylinder head gasket'],source:'https://jiji.ng/car-parts-and-accessories/cylinder-head-gasket'},
 {countries:['NG'],assetIds:['stabilizer-link'],names:['linkage','stabilizer linkage','stabiliser linkage','sway bar linkage'],ambiguous:true,source:'https://mypartsng.com/product-category/replacement-parts/suspension/linkage/'},
 // Some workshop names refer to pieces within a larger catalog assembly.
 // Record that distinction rather than presenting an assembly as a separate part.
 {countries:['NG'],assetIds:['wheel-hub'],names:['boris','wheel boris'],scope:'assembly',note:'Wheel-bearing nickname; the catalog offers a wheel-hub assembly.',source:'https://www.nairaland.com/4228996/real-names-car-parts'},
 {countries:['NG'],assetIds:['engine-mount'],names:['engine seat','engine seating','engine sitting'],source:'https://app.kamsiparts.com/product-category/engine-seat/'},
 {countries:['NG'],assetIds:['axle-shaft'],names:['shaft head','shaft cup','inner shaft cup','outer shaft head'],scope:'assembly',note:'Outer or inner CV joint; shown within the complete axle assembly.',source:'https://www.nairaland.com/4228996/real-names-car-parts'},
 {countries:['NG'],assetIds:['transfer-case'],names:['auxiliary gear','auxiliary gearbox'],source:'https://www.nairaland.com/4228996/real-names-car-parts'},
 {countries:['NG'],assetIds:['fuel-injector'],names:['injector nozzle'],source:'https://www.nairaland.com/4228996/real-names-car-parts'},
 {countries:['NG'],assetIds:['catalytic-converter'],names:['indomie','car indomie','exhaust indomie'],note:'May refer specifically to the converter honeycomb core.',source:'https://autojosh.com/indomie-cars-catalytic-converter/'},
 {countries:['NG'],assetIds:['upper-control-arm','lower-control-arm'],names:['camber','cambers'],ambiguous:true,note:'Workshop usage for control arms; also the name of a wheel-alignment angle.',source:'https://www.nairaland.com/2080337/car-tries-lose-balance-wen'},
 {countries:['NG'],assetIds:['master-cylinder'],names:['master brake'],source:'https://www.nairaland.com/2938231/inside-kazeems-dictionary-nicknames-car'},
 {countries:['NG'],assetIds:['head-gasket','intake-manifold-gasket'],names:['packing','engine packing'],ambiguous:true,note:'General gasket term; location is needed to identify the intended gasket.',source:'https://www.nairaland.com/2938231/inside-kazeems-dictionary-nicknames-car'},
 {countries:['NG'],assetIds:['muffler','exhaust-assembly'],names:['salancer'],ambiguous:true,note:'Usually silencer, sometimes used for the exhaust assembly.',source:'https://www.nairaland.com/2938231/inside-kazeems-dictionary-nicknames-car'},
 {countries:['NG'],assetIds:['axle-shaft','drive-shaft'],names:['shaft'],ambiguous:true,note:'May mean a CV axle or a propeller shaft.',source:'https://www.nairaland.com/2938231/inside-kazeems-dictionary-nicknames-car'},
 // Regional vocabulary and workshop shorthand remain available in every UI language.
 {countries:['MX'],assetIds:['brake-pad'],names:['balata','balatas','balata de disco'],ambiguous:true,note:'Also used for drum-brake friction parts, which are not in this catalog.',source:'https://dem.colmex.mx/ver/balata'},
 {countries:['MX'],assetIds:['ball-bearing','wheel-hub'],names:['balero','balero de rueda'],ambiguous:true,note:'Bearing term; the wheel-specific model is a complete hub assembly.',source:'https://sourciavera.com/blog/es/guia-terminologia-autopartes-mexico'},
 {countries:['AR','UY','PY'],assetIds:['ball-bearing','wheel-hub'],names:['rulemán','ruleman','rulemán de rueda'],ambiguous:true,note:'Generic bearing term; the wheel-specific model is a complete hub assembly.',source:'https://www.asale.org/damer/rulem%C3%A1n'},
 {countries:['MX'],assetIds:['upper-control-arm','lower-control-arm'],names:['horquilla','horquilla de suspensión'],ambiguous:true,source:'https://vamospanish.com/discover/all-of-the-parts-of-a-car-in-spanish-and-vocabulary/'},
 {countries:['MX'],assetIds:['brake-caliper'],names:['cáliper','caliper de freno','mordaza','mordaza de freno'],source:'https://sourciavera.com/blog/es/guia-terminologia-autopartes-mexico'},
 {countries:['ES'],assetIds:['brake-caliper'],names:['pinza de freno'],source:'https://vamospanish.com/discover/all-of-the-parts-of-a-car-in-spanish-and-vocabulary/'},
 {countries:['MX'],assetIds:['timing-belt'],names:['banda de tiempo','banda de distribución'],source:'https://www.suplif.ai/en/blog/auto-parts-slang-guide/'},
 {countries:['ES'],assetIds:['timing-belt'],names:['correa de distribución'],source:'https://vamospanish.com/discover/all-of-the-parts-of-a-car-in-spanish-and-vocabulary/'},
 {countries:['MX'],assetIds:['bonnet'],names:['cofre','cofre del motor'],source:'https://vamospanish.com/discover/all-of-the-parts-of-a-car-in-spanish-and-vocabulary/'},
 {countries:['ES','AR'],assetIds:['bonnet'],names:['capó','capot'],source:'https://vamospanish.com/discover/all-of-the-parts-of-a-car-in-spanish-and-vocabulary/'},
 {countries:['MX','ES'],assetIds:['tire','wheel-rim'],names:['llanta','llantas'],ambiguous:true,note:'Tyre in Mexico; wheel rim in Spain. Keep both matches globally.',source:'https://sourciavera.com/blog/es/guia-terminologia-autopartes-mexico'},
 {countries:['MX'],assetIds:['wheel-rim'],names:['rin','rines'],source:'https://sourciavera.com/blog/es/guia-terminologia-autopartes-mexico'},
 {countries:['FR'],assetIds:['axle-shaft'],names:['cardan','tête de cardan'],scope:'assembly',note:'Cardan commonly names the CV shaft; tête de cardan is its end joint, within this assembly.',source:'https://www.norauto.fr/c/50470-cardan.html'},
 {countries:['CA'],assetIds:['muffler'],names:['muffler','silencieux','silencieux d’échappement'],source:'https://cqpauto.ca/wp-content/uploads/2024/06/Lexique_NTVL_WEB_2014.pdf'},
 {countries:['DE'],assetIds:['alternator'],names:['Lichtmaschine','Lima','Li Ma'],source:'https://www.csp-shop.de/elektrik/lichtmaschine-drehstrom-12v-bosch-903-023-043bo-25398a.html'},
 {countries:['DE'],assetIds:['starter'],names:['Anlasser','Starter'],source:'https://wirtint.herr-loew.de/assets/downloads/Grundwortschatz-KfZ-final.pdf'},
 {countries:['DE'],assetIds:['spark-plug'],names:['Kerze','Zündkerze'],note:'Kerze is a shortened engine-context name, also meaning candle outside that context.',source:'https://www.duden.de/rechtschreibung/Zuendkerze'},
 {countries:['DE'],assetIds:['muffler'],names:['Auspufftopf','Schalldämpfer'],source:'https://www.mydict.com/Woerterbuch/Deutsch-Deutsch/Auspufftopf'},
 {countries:['BR'],assetIds:['clutch-plate'],names:['embreagem','disco de embreagem'],scope:'component',note:'Embreagem names the clutch system; this catalog has its friction plate.',source:'https://michaelis.uol.com.br/palavra/Vakz/embreagem/'},
 {countries:['PT'],assetIds:['clutch-plate'],names:['embraiagem','disco de embraiagem'],scope:'component',note:'Embraiagem names the clutch system; this catalog has its friction plate.',source:'https://www.dicionario.priberam.org/embraiagem'},
 {countries:['BR','PT'],assetIds:['brakes'],names:['freio','freios','travão','travões'],scope:'assembly',source:'https://educacaoautomotiva.com/2020/06/15/dicionario-automotivo-brasil-portugal/'},
 {countries:['BR'],assetIds:['upper-control-arm','lower-control-arm'],names:['bandeja','bandeja de suspensão','braço oscilante'],ambiguous:true,source:'https://www.nakata.com.br/sala-de-imprensa/cuidados-na-hora-da-troca-da-bandeja-de-suspensao'},
 {countries:['BR'],assetIds:['engine-mount'],names:['coxim do motor','coxim de motor'],source:'https://www.nakata.com.br/servicos/assistencia-tecnica'},
 {countries:['BR'],assetIds:['axle-shaft'],names:['junta homocinética','homocinética','semieixo'],scope:'assembly',note:'The joint is within the complete axle model.',source:'https://www.nakata.com.br/servicos/assistencia-tecnica'},
 {countries:['BR','PT'],assetIds:['fuel-tank'],names:['tanque de combustível','depósito de combustível'],source:'https://educacaoautomotiva.com/2020/06/15/dicionario-automotivo-brasil-portugal/'},
 {countries:['IN'],assetIds:['shock-absorber'],names:['shocker','shocker absorber'],source:'https://www.partsbigboss.in/shocker-absorber-assembly-winger-front-complete-lhs-gabriel.html'},
 {countries:['IN'],assetIds:['strut-top-mount'],names:['shocker mount','front shocker mount'],source:'https://gomechanic.in/una/front-shocker-mount-replacement/mg'},
 {countries:['ZA'],assetIds:['h1-bulb','h7-bulb','h11-bulb','p21w-bulb','py21w-bulb','w5w-bulb','c5w-bulb'],names:['globe','car globe','automotive globe'],source:'https://caelex.co.za/product-category/globes/'},
 ...['h1','h7','h11','p21w','py21w','w5w','c5w'].map(type=>({countries:['ZA'],assetIds:[`${type}-bulb`],names:[`${type} globe`,`globe ${type}`],source:'https://caelex.co.za/product-category/globes/'})),
];

export const regionalAliases = regionalPartNames.reduce((aliases,entry)=>{
 for(const id of entry.assetIds)aliases[id]=[...new Set([...(aliases[id]??[]),...entry.names])];
 return aliases;
},{});
