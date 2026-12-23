import {retime} from './pace.js';
import {smooth} from './core.js';
await ba.session.open({path:params.dir+'/animal_approved.blend'});
const sc=C.scene;
const onPace=f=>retime(f)+36*smooth(589,793,f);
const shift=retime(589)-589;
let tracks=0,motion=0,visibility=0;
for(const a of Array.from(D.actions)){
 if(!a.users)continue;
 for(const fc of Array.from(a.layers[0].strips[0].channelbags[0].fcurves)){
  const k=fc.keyframe_points,n=k.length;if(!n||k[n-1].co[0]<301)continue;
  const p=fc.data_path,flag=['hide_render','use_shadow','visible_shadow'].includes(p);
  const natural=!flag&&(/Pectoral motion|Shallows \| leading edge/.test(a.name)||/Lift|Travel|Resistance|Release|eddies|burial/.test(p));
  const at=natural?f=>f+shift:onPace;
  const pts=new Float32Array(n*2);k.foreach_get('co',pts);
  const linear=k[0].interpolation==='LINEAR';
  if(!flag&&!natural&&linear&&n<100){
   const rows=[];
   for(let i=0;i<n;i++){
    const f=pts[2*i],y=pts[2*i+1];rows.push([at(f),y]);
    if(i===n-1||y===pts[2*i+3])continue;
    const end=pts[2*i+2];
    for(let j=f+4;j<end-1;j+=4)rows.push([at(j),y+(pts[2*i+3]-y)*(j-f)/(end-f)]);
   }
   k.clear();k.add(rows.length);k.foreach_set('co',new Float32Array(rows.flat()));
   for(const pt of Array.from(k))pt.interpolation='LINEAR';
  }else{
   const handles=['handle_left','handle_right'].map(name=>{
    const h=new Float32Array(n*2);k.foreach_get(name,h);
    for(let i=0;i<n;i++)h[i*2]=at(h[i*2]);return [name,h];
   });
   for(let i=0;i<n;i++)pts[2*i]=at(pts[2*i]);
   k.foreach_set('co',pts);
   for(const [name,h] of handles)k.foreach_set(name,h);
  }
  fc.update();tracks++;if(natural)motion++;if(flag)visibility++;
 }
}
sc.frame_start=391;sc.frame_end=1225;sc.frame_set(826);C.view_layer.update();
const validation=await ba.scene.validate({});
if(!validation.ok)throw Error(JSON.stringify(validation));
await ba.session.save({path:params.dir+'/animal_final.blend'});
return {tracks,motion,visibility,validation,shift,marks:[325,469,589,769,793,817].map(onPace)};
