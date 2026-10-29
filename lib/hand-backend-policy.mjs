export const percentile=(values,fraction=.95)=>{
 const sorted=values.filter(Number.isFinite).sort((a,b)=>a-b);
 return sorted.length?sorted[Math.min(sorted.length-1,Math.floor(sorted.length*fraction))]:Infinity;
};
/** Prefer CPU unless GPU gives a meaningful gain without hurting viewer cadence. */
export function chooseHandBackend(cpu,gpu){
 if(!gpu||cpu.inference.length<15||gpu.inference.length<15||cpu.frames.length<10||gpu.frames.length<10)return 'CPU';
 if(percentile(gpu.hands,.5)<percentile(cpu.hands,.5))return 'CPU';
 const cpuFrame=percentile(cpu.frames),gpuFrame=percentile(gpu.frames);
 if(gpuFrame>Math.max(cpuFrame*1.15,cpuFrame+3))return 'CPU';
 const cpuLatency=percentile(cpu.roundTrip,.5),gpuLatency=percentile(gpu.roundTrip,.5);
 return gpuLatency<cpuLatency*.85||gpuFrame<cpuFrame*.85&&gpuLatency<=cpuLatency*1.05?'GPU':'CPU';
}
