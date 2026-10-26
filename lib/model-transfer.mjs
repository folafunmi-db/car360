/** Preserve full source bytes, with explicit cancellation support for the owning download job.
 * @param {string} url
 * @param {{signal?:AbortSignal,onProgress?:(progress:{loaded:number,total:number})=>void,fetcher?:typeof fetch}} [options]
 */
export async function fetchModelBuffer(url,{signal,onProgress=progress=>{},fetcher=globalThis.fetch}={}){
 signal?.throwIfAborted();
 const response=await fetcher(url,{signal});
 if(!response.ok)throw Error('The model could not be downloaded. Please retry.');
 if(!response.body)return response.arrayBuffer();
 const reader=response.body.getReader(),chunks=[];let loaded=0;
 const total=Number(response.headers.get('Content-Length'))||0;
 try{
  for(;;){signal?.throwIfAborted();const {done,value}=await reader.read();if(done)break;chunks.push(value);loaded+=value.byteLength;onProgress({loaded,total});}
  signal?.throwIfAborted();
  const output=new Uint8Array(loaded);let offset=0;for(const chunk of chunks){output.set(chunk,offset);offset+=chunk.byteLength;}
  return output.buffer;
 }catch(error){await reader.cancel().catch(()=>{});throw error;}finally{reader.releaseLock();}
}
