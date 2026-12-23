import {take,project} from './take.js';
import {channel,wide} from './rig.js';
import {smooth,lerp,gauss,dsl,clamp} from './core.js';
const {dir}=params;
if(params.reload)await ba.session.open({path:dir+'/animal_return.blend'});
const sc=C.scene,obj=n=>D.objects.get(n),K=obj('Kingdom'),S=K['units_per_carrier'],{abs,min,max,hypot,PI}=Math;
const path=Array.from({length:193},(_,i)=>take(12.5+i/48).eye);
const positions=[[19,-4.71],[21.6,5.59],[23,5.36],[26,3.09],[29.5,-2.92]];
const desired=[[19,-4.71],[23.35,6.55],[28.4,9.93],[26.5,-1.05],[29.5,-2.92]];
const cameraDistance=(x,y,z)=>{
 let best=1e5;for(const a of path){
  if(abs(a[1]-y)>best)continue;
  best=min(best,hypot(x-a[0],y-a[1],z-a[2]));
 }
 return best;
};
const clear=[];
for(const n of ['Broken towers','Drowned arcade','Rooms without roofs','Rubble in the lanes','Windrows of silt','Outer wards | exposed rooms','Outer wards | fallen stone','Outer wards | broken keeps']){
 const o=obj(n),m=o.data,old=o.parent?.name==='Carrier',p=new Float32Array(m.vertices.length*3),tower=n==='Broken towers';
 m.vertices.foreach_get('co',p);let nearest=1e5;const parts=[1e5,1e5,1e5,1e5,1e5];
 for(let i=0;i<p.length;i+=3){
  let x=old?-S*p[i+1]:p[i],y=old?340-S*p[i]:p[i+1],z=old?S*(p[i+2]-2.4):p[i+2];
  if(y>10||x>235||y< -635)continue;
  let j=-1;
  if(tower){
   let d=Infinity;
   for(let k=0;k<positions.length;k++){
    const [a,b]=positions[k],dd=hypot(p[i]-a,p[i+1]-b);
    if(dd<d){j=k;d=dd}
   }
   const [a,b]=positions[j],[c,e]=desired[j];x-=S*(e-b);y-=S*(c-a);
   if(j===2)z-=9;
  }else if(x<65&&y< -58){
   let u=1e5;for(let k=0;k<path.length;k+=3){const dx=x-path[k][0],dy=y-path[k][1];if(dy>100)break;u=min(u,dx*dx+dy*dy);}
   const f=1-smooth(42,92,Math.sqrt(u));
   if(z>9)z=lerp(z,9,f);
  }
  p[i]=old?17-y/S:x;p[i+1]=old?-x/S:y;p[i+2]=old?2.4+z/S:z;
  if(x<126&&y< -45){
   const d=cameraDistance(x,y,z);nearest=min(nearest,d);if(j>=0)parts[j]=min(parts[j],d);
  }
 }
 m.vertices.foreach_set('co',p);
 if(m.shape_keys)m.shape_keys.key_blocks.get('Rest').data.foreach_set('co',p);m.update();
 clear.push([n,nearest,tower?parts:[]]);
}
// Slow thrust around the shoulder, with a half-second of lag at the tip.
const fin=obj('Pectoral'),time=Array.from({length:136},(_,i)=>301+4*i);
const lift=f=>smooth(466,588,f)*(1-smooth(593,699,f));
const pairs=fn=>time.map(f=>[f,fn(f)]);
const rot=f=>-.261799+(.747*lift(f))+.177*smooth(468,519,f)*(1-smooth(519,586,f));
channel(fin,'rotation_euler',pairs(rot),0);
channel(fin,'rotation_euler',pairs(f=>-.3358-.116*lift(f)),1);
channel(fin,'rotation_euler',pairs(f=>.8+.126*lift(f)),2);
for(const n of ['Pectoral','Acorn colonies | fin']){
 const m=obj(n).data.shape_keys;
 channel(m,'key_blocks["Resistance"].value',pairs(f=>3.35*(rot(f-15)-rot(f))));
}
// Avoid a hard edge in the pool of backlight when the camera is low in the street.
for(const [n,depth] of [['Shine',91],['Vault',225],['Spill',305]]){
 const o=obj('Haze | '+n),prev=o.scale[1];
 channel(o,'scale',[[301,depth],[325,depth],[370,.77*depth],[440,prev],[740,prev]],1);
}
const report=wide();sc.frame_set(469);C.view_layer.update();
await ba.session.save({path:dir+'/animal_flight.blend'});
return {clear,report,validation:await ba.scene.validate({})};
