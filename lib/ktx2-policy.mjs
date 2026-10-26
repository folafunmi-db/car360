/** Keep high-fidelity ASTC/BC7 paths; other devices use the authored WebP fallback. */
export function supportsQualityKtx2(extensions){return extensions.has('WEBGL_compressed_texture_astc')||extensions.has('EXT_texture_compression_bptc');}
export async function loadWithTextureFallback(load,useCompressed,onFallback=error=>{}){
 if(!useCompressed)return load(false);
 try{return await load(true);}catch(error){if(error?.name==='AbortError')throw error;onFallback(error);return load(false);}
}
