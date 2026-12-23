// 'from', 'to' and output filenames always use the global timeline.
const {dir,from,to,offset=0,samples=5,step=2}=params;
let quality=samples;
const times=[],sc=C.scene;
for(const frame of params.frames??Array.from({length:1+Math.floor((to-from)/step)},(_,i)=>from+step*i)){
  const path=dir+'/frame_'+String(frame).padStart(4,'0')+'.png';
  if(fs.exists(path))continue;
  const local=frame-offset;
  if(local<sc.frame_start||local>sc.frame_end)throw Error('Frame outside local take '+local);
  sc.frame_set(local);
  const f=await ba.render.frame({path,width:640,height:360,samples:quality});
  if(f.render_ms>3000)quality=3;
  if(f.stats.is_blank)throw Error('Empty frame '+frame);
  times.push(f.render_ms);
}
times.sort((a,b)=>a-b);
return {slowest:times[times.length-1]??0,quality,count:times.length,median:times[times.length>>1]??0};
