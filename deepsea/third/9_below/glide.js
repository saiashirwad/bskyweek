import {keys} from 'motion.js';
import {smooth,gauss,rng,clamp} from 'core.js';
const {sin,cos,PI,floor,abs,max,min}=Math;
await ba.session.open({path:params.dir+'/before_glide.blend'});
const sc=C.scene,rig=D.objects.get('Sounding'),camera=sc.camera;
sc.frame_set(1);C.view_layer.update();
const right=camera.matrix_world.toArray();
const frames=Array.from({length:190},(_,i)=>i+1);
// An almost constant horizontal velocity, with a short ease into the
// inherited forward motion. The rise is a single broad asymmetric arc.
const drift=f=>{
 const t=clamp((f-1)/189),b=153;
 const d=189*(1-t),run=d>36?d-18:d*d/72;
 return [(params.run??114.4)*run/(b+18),(params.high??15.8)*sin(PI*t)**2*(1.17-.41*t)];
};
for(let i=0;i<3;i++){
 const rows=frames.map(f=>{
  const [s,h]=drift(f);
  return [f,f===190?0:right[i][0]*s+right[i][1]*h];
 });
 keys(rig,'delta_location',rows,{index:i,ease:'LINEAR'});
}
const damp=(f,end)=>f<end?(1-f/end)**1.44:0;
const shape=(ob,name,data,weights)=>{
 const k=ob.shape_key_add({name,from_mix:false});
 k.data.foreach_set('co',data);
 k.slider_min=-1;k.slider_max=1.2;
 keys(ob.data.shape_keys,'key_blocks["'+name+'"].value',frames.map(f=>[f,f===190?0:weights(f)]),{ease:'LINEAR'});
};
const read=arr=>{const p=new Float32Array(arr.length*3);arr.foreach_get('co',p);return p;};
// Preserve the old rig and all its curves. Add small displacements in
// local space, with a frozen patch under the foundations of the city.
const tail=f=>damp((f-1)/173,1);
const back=f=>damp(max(0,f-8)/177,1);
const chest=f=>1-smooth(24,190,f);
const turn=f=>1-smooth(-19,173,f);
const rotation=-(params.fin??9.1)*PI/180;
const weedOffset=[];
let strandCount=0;
for(const label of ['The carrier','On the scar','Hanging gardens','A little of the city falls']){
 const o=D.objects.get(label),m=o.data,blocks=m.shape_keys.key_blocks;
 if(o.parent?.name!==rig.name)throw Error('Missing link to motion for '+label);
 const base=read(blocks[0].data),delta=Array.from({length:5},()=>base.slice());
 const whale=label==='The carrier',weed=label==='Hanging gardens',silt=label==='A little of the city falls';
 const pivot=weed?read(blocks.get('Pectoral').data):null;
 const R=rng(38763);
 // Recover the exact attachment point shared by each ribbon. Hair is
 // built in pairs, with a 12-unit overlap. Each silt root is 22 units out.
 const roots=[];
 for(let i=0;i<base.length;i+=3){
  const j=i/3;
  let x=base[i],y=base[i+1],z=base[i+2],fin=whale&&j>=218*455&&j<218*455+32*75;
  if(weed){
   const id=floor(j/30),idx=90*id;
   x=base[idx];y=.5*(base[idx+1]+base[idx+4]);z=base[idx+2]-12;
   fin=abs(pivot[idx+2]-base[idx+2])>.001;
   if(j%30===0){
    const delay=R.range(24,48);
    weedOffset.push({delay,length:base[idx+2]-base[idx+89]});
    strandCount++;
   }
  }
  if(silt){
   const idx=3*(floor(j/420)*420+j%15);
   x=base[idx]-22;y=base[idx+1];z=base[idx+2];
  }
  roots.push([x,y,z,fin]);
  const belly=smooth(-133,-337,z);
  const distal=smooth(938,2060,y)*max(belly,smooth(1321,1739,y));
  const hind=gauss(y-766,527)*belly;
  const front=gauss(y+454,467)*belly;
  delta[0][i+2]+=(params.lift??105)*distal;
  // The base of the tail is loaded while the fluke settles.
  delta[1][i+2]-=23*hind;
  delta[1][i]+=7.2*hind;
  delta[2][i+2]-=22*front;
  delta[2][i+1]+=9*front;
  if(fin){
   // Two orthogonal coefficients keep this a rotation even at mid-stroke.
   const blend=smooth(-311,-547,z);
   delta[3][i+1]-=(z+244)*blend;
   delta[3][i+2]+=(y+580)*blend;
   delta[4][i+1]+=(y+580)*blend;
   delta[4][i+2]+=(z+244)*blend;
  }
 }
 if(whale)shape(o,'Gliding fluke',delta[0],tail);
 shape(o,'Tension in the back',delta[1],back);
 shape(o,'Weight at the breast',delta[2],chest);
 if(whale||weed){
  shape(o,'Fin sweep',delta[3],f=>sin(rotation*turn(f)));
  shape(o,'Fin foreshortening',delta[4],f=>cos(rotation*turn(f))-1);
 }
 if(weed){
  // A free tip follows the root's course 24–48 frames later. Sample
  // delayed displacements along each blade. At the root the lag is zero.
  const timing=[1,25,49,73,97,121,145,165,180,190];
  for(let h=0;h<timing.length-1;h++){
   const f=timing[h],q=base.slice();
   for(let j=0;j<q.length/3;j++){
    const v=floor((j%30)/2)/14;
    if(!v)continue;
    const {delay,length}=weedOffset[floor(j/30)];
    const [x,y,z,fin]=roots[j];
    const early=f-delay*v;
    const late=sin(rotation*turn(early))-sin(rotation*turn(f));
    const fade=1-smooth(139,190,f);
    const dx=(drift(early)[0]-drift(f)[0])*1.09;
    const rise=(drift(early)[1]-drift(f)[1])*1.09;
    const lengthFactor=smooth(16,215,length);
    const drag=(.22+.78*lengthFactor)*v*fade;
    q[3*j+1]+=drag*(dx+13*v*lengthFactor+(fin?-(z+244)*late:0));
    q[3*j+2]+=drag*(rise+(fin?(y+580)*late:0)-7*lengthFactor*v);
   }
   shape(o,'Delayed wake '+f,q,g=>g<f?smooth(timing[h-1]??0,f,g):1-smooth(f,timing[h+1],g));
  }
 }
}
sc.frame_set(73);C.view_layer.update();
return {drift:drift(1),strandCount,end:sc.frame_end,rig:rig.delta_location.toArray(),members:Array.from(sc.objects).filter(o=>o.parent?.name===rig.name).length};
