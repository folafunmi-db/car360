import versions from './asset-versions.json' with {type:'json'};

/** Content versions change only when the actual file bytes change. */
export function cachedAssetUrl(path){
 const version=versions[path];
 return version?`${path}?v=${version}`:path;
}

/** GLTFLoader resolves external textures separately from the model URL. */
export function versionAssetRequest(url,baseUrl){
 const base=new URL(baseUrl),resolved=new URL(url,base);
 if(resolved.origin!==base.origin || !versions[resolved.pathname])return url;
 resolved.searchParams.set('v',versions[resolved.pathname]);
 return resolved.href;
}
