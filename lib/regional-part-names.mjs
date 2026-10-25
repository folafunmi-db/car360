// Countries document observed usage, not exclusive vocabulary or vehicle fitment.
// Keep search global: visitors should not need to know a term's country of origin.
export const regionalPartNames = [
 {countries:['NG'],assetIds:['engine-control-module'],names:['brain box','brainbox','engine brain box'],source:'https://opor.ng/en/board/m-160135/'},
 {countries:['NG'],assetIds:['starter'],names:['kick starter','kickstarter','kick starter motor'],source:'https://autofactorng.com/product/spare-parts/genuine-kick-starter-motor-28100-20020'},
 {countries:['NG'],assetIds:['head-gasket'],names:['top gasket','top cylinder gasket','top cylinder head gasket'],source:'https://jiji.ng/car-parts-and-accessories/cylinder-head-gasket'},
 {countries:['NG'],assetIds:['stabilizer-link'],names:['linkage','stabilizer linkage','stabiliser linkage','sway bar linkage'],ambiguous:true,source:'https://mypartsng.com/product-category/replacement-parts/suspension/linkage/'},
 {countries:['IN'],assetIds:['shock-absorber'],names:['shocker','shocker absorber'],source:'https://www.partsbigboss.in/shocker-absorber-assembly-winger-front-complete-lhs-gabriel.html'},
 {countries:['IN'],assetIds:['strut-top-mount'],names:['shocker mount','front shocker mount'],source:'https://gomechanic.in/una/front-shocker-mount-replacement/mg'},
 {countries:['ZA'],assetIds:['h1-bulb','h7-bulb','h11-bulb','p21w-bulb','py21w-bulb','w5w-bulb','c5w-bulb'],names:['globe','car globe','automotive globe'],source:'https://caelex.co.za/product-category/globes/'},
 ...['h1','h7','h11','p21w','py21w','w5w','c5w'].map(type=>({countries:['ZA'],assetIds:[`${type}-bulb`],names:[`${type} globe`,`globe ${type}`],source:'https://caelex.co.za/product-category/globes/'})),
];

export const regionalAliases = regionalPartNames.reduce((aliases,entry)=>{
 for(const id of entry.assetIds)aliases[id]=[...new Set([...(aliases[id]??[]),...entry.names])];
 return aliases;
},{});
