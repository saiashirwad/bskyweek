import bpy from 'bpy';
import {V,Geo,toObject,rng,TAU,lerp} from 'core.js';
import {house,copy,samples} from './masonry.js';
import {workshop,fishingNet} from './everyday.js';
import {flames} from './hearth.js';
import {light} from 'sea.js';
const {PI,sin,cos,abs,max,floor}=Math;
const C=bpy.context,D=bpy.data;
const gold=[1,.444,.142];
export async function lane(mats){
 const rooms=[],goods=[],R=rng(5204);
 for(const lod of [0,1,2]){
  const list=[];
  for(let i=0;i<(lod===2?2:4);i++)list.push(await house(mats,i,lod));
  rooms.push(list);
 }
 for(let i=0;i<4;i++)goods.push(await workshop(mats,i));
 const ribs=new Geo();
 function place(x,y,z,a,turn,tilt,scale,type=0,lod=0,deck=true){
  const p=[x,y,z],rot=[0,turn*PI/2,a];
  const o=copy(rooms[lod][type%rooms[lod].length],'Room above waterless street',p,rot,scale);
  o.delta_rotation_euler=[tilt,0,0];o.visible_shadow=lod===0;
  if(deck){
   const prop=copy(goods[type%4],'Somebody lived here',p,rot,scale);
   prop.delta_rotation_euler=[tilt,0,0];prop.visible_shadow=lod===0;
  }
  if(lod===0){
   const [cx,cy,cz]=flames[type];
   const warm=light('POINT','Fire in the plaster',[cx,-1.5-cz,cy],{energy:16,color:gold,size:.23,range:2.43,shadow:false});
   warm.parent=o;
   const q=scale[1]*1.93;
   const lamp=[x+sin(a)*q,y-cos(a)*q*cos(tilt),z-cos(a)*q*sin(tilt)];
   light('POINT','Reflected hearth',lamp,{energy:38,color:gold,size:.63,shadow:false,range:2.51});
  }
 }
 // The near households project from continuous stone piers. Some open
 // sideways. The two lips at the canyon edge face one another vertically.
 place(-5.29,10.94,-.23,.67,0,.04,[1.04,1.075,1.08],0);
 place(-5.18,12.33,3.57,.84,1,.07,[.996,1.31,1.08],1);
 place(-6.27,12.38,-3.68,.86,3,-.16,[1.01,1.16,1.09],2);
 place(5.92,12.36,1.41,-1.046,2,-.112,[1.15,1.21,.89],3);
 place(5.13,11.01,-1.82,-.16,1,.09,[1.12,1.07,1.03],2);
 place(4.54,13.65,-5.12,-.49,2,.24,[1.3,1.28,1.22],1);
 place(2.47,13.98,4.33,-.25,0,-.39,[1.31,1.14,1.31],2);
 place(-3.03,14.62,-4.52,.45,2,.46,[1.16,1.27,1.13],1);
 place(-6.18,15.56,1.31,.86,2,.11,[1.07,1.12,1.28],3);
 place(7.68,16.17,2.48,-.87,1,.05,[1.42,1.13,1.08],1);
 place(6.61,16.74,-.64,-.69,0,-.02,[1.18,1.18,1.22],0);
 await fishingNet(mats,[-4.24,11.04,2.21],2.24,1.45,.64);
 await fishingNet(mats,[2.92,11.51,.42],1.81,1.48,-.14);
 // A succession of bays offset in plan. The street widens, then bends
 // away behind one bank. There is deliberately no surface beneath it.
 for(const s of [-1,1]){
  for(let k=0;k<12;k++){
   const y=19.75+4.31*k+(s<0?.91:0);
   const x=s*(7.28+1.24*cos(k*1.72+s)+.95*R()+(k>7?1.11:0))+1.1*sin(y*.126);
   const count=Math.ceil(.236*y/3.23);
   const dz=R.range(-1.55,1.55);
   const lod=k<2?1:2;
   ribs.mat=12;
   ribs.box(x+s*2.28,y,0,3.75,4.8,2*count*3.72);
   for(let i=-count;i<=count;i++){
    const z=i*3.35+dz;
    if(abs(z)>.35*y+1.7)continue;
    const lean=R.range(-.17,.17),side=R.range(.63,1.53);
    const step=R.range(-.92,.5);
    place(x+s*step,y+R.range(-.3,.3),z,-s*side,R.int(0,3),lean,[R.range(1,1.19),R.range(.94,1.18),R.range(1,1.22)],R.int(0,3),lod,k<2&&R()<.42);
    if(k>0&&abs(z)>y*.19&&R()<.39){
     place(x-s*2.79,y+.59,z,-s*.68,R.int(0,3),z>0?-.27:.27,[1.1,1.27,1.03],R.int(0,3),lod,false);
    }
   }
  }
  ribs.mat=0;
  for(let i=0;i<4;i++){
   const x=s*(7.44+.29*i),y=10+i*4.68;
   ribs.box(x+s*1.95,y,0,4.9,4.91,20.6);
   ribs.push(Geo.trs([x-s*.42,y-.94,0]));
   ribs.lathe([[.73,-11],[.73,11]],32,{mod:u=>1+.091*cos(u*13)});ribs.pop();
  }
 }
 await toObject(ribs,'The pillars continue down',{mats,sharp:37});
 const remote=new Geo();
 // Only the punctures of the lamps remain visible beyond the bend.
 for(let k=0;k<86;k++){
  const y=R.range(63,176),x=R.range(-.168,.168)*y;
  const a=R.range(2.48,5.44),start=R.range(-.32,.32)*y;
  let lo=start-R.range(8,37),hi=start+R.range(8,37);
  if(abs(x)<.08*y){
   if(start>0)lo=max(.035*y,lo);
   else hi=Math.min(-.033*y,hi);
  }
  if(hi<=lo)continue;
  remote.mat=12;remote.box(x,y,(lo+hi)/2,a,3.3,hi-lo);
  remote.mat=11;
  for(let z=lo+1;z<hi;z+=R.range(1.75,2.14)){
   if(R()<.17)continue;
   for(let h=-.34;h<=.35;h+=.226){
    const r=R.range(.055,.152),power=R.range(.13,1.18)*Math.exp((90-y)*.014);
    remote.surf(9,1,(u,v)=>[x+h*a+r*cos(TAU*u)*v,y-1.79,z+r*sin(TAU*u)*v,power,R(),0,0],{wrapU:true});
   }
  }
 }
 const far=await toObject(remote,'Along the curve of the street',{mats,smooth:false});far.visible_shadow=false;
 for(const obj of [...rooms.flat(),...goods])D.objects.remove(obj,{do_unlink:true});
}
