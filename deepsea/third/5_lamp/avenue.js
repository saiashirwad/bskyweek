import {weather} from './weather.js';
import bpy from 'bpy';
import {Geo,material,toObject,V,TAU,smooth,rng} from 'core.js';
import {setup,light,water,grade,snow} from 'sea.js';
import {keys,driftSnow} from 'motion.js';
import {stone,tower} from 'ruins.js';
const D=bpy.data,C=bpy.context;
const {PI,sin,cos,pow}=Math;
const call=(target,key,track)=>keys(target,key,track,{ease:'LINEAR'});
export function prop(key,track){
 C.scene[key]=.5;
 call(C.scene,'["'+key+'"]',track);
}
const gold=[1,.454,.099];
const first=[[1,0],[197,0],[198,.15],[199,.47],[201,.03],[204,.026],[205,.32],[206,.076],[209,.38],[213,1.18],[220,1],[231,.96],[246,1.05],[288,.987],[312,1]];
function spark(target,cue,energy,delay=0){
 call(target.data,'energy',cue.map(([f,k])=>[f+delay,k*energy]));
}
export async function avenue(opts){
 const sc=C.scene;
 sc.animation_data_clear();sc.frame_start=1;sc.frame_end=312;sc.frame_step=1;sc.frame_set(1);
 setup({width:1920,height:804,samples:8,gi:false,exposure:opts.exposure??-.90,fps:24});
 sc.eevee.use_fast_gi=false;sc.eevee.use_overscan=false;
 for(const o of Array.from(D.objects)){
  if(!/^Warden [0-9]+$/.test(o.name)&&o.name!=='Cam')D.objects.remove(o,{do_unlink:true});
 }
 for(const name of ['DeepFog','DeepColor'])D.node_groups.get(name).name='Former '+name;
 water({density:opts.density??.0095,start:46,top:[.004,.018,.029],high:[.005,.038,.055],mid:[.002,.009,.014],low:[.0007,.002,.005],
   glows:[{dir:[.06,.76,.65],color:[.003,.035,.061],power:7}],murk:[.44,1.31]});
 grade({bloom:.34,bloomSize:.62,threshold:.67,vignette:.42,disperse:0,sat:1.05});
 const block=stone('First basalt',{pale:[.243,.251,.25],dark:[.024,.038,.046],crustAmt:.15,siltAmt:.52,carved:true,spark:0});
 const away=material('Dark stone',N=>{
  const d=N.dat(),p=N.coord('Object');
  const k=N.times(N.times(N.map(d.a,0,1,.34,1),N.map(d.b,0,1,.33,1)),N.map(N.noise(p,3.1,3,.55).fac,.21,.83,.33,1));
  N.out(N.fog(N.bsdf({'Base Color':N.mixc(k,[.016,.028,.036],[.22,.245,.244]),Roughness:.81})));
 });
 const shell=material('In each hand',N=>{
  const rim=N.pow(N.facing(.57),1.31),q=N.noise(N.coord(),5.4,4,.64).fac;
  const lit=N.attr('["glow"]','OBJECT').fac;
  const glass=N.bsdf({'Base Color':[.009,.013,.014],Roughness:.36,'Coat Weight':.42,Normal:N.bump(q,.43,.018)});
  const fire=N.times(N.times(lit,N.map(q,.24,.76,3.3,8.2)),N.map(rim,0,1,1,.61));
  const edge=N.emit([.021,.089,.125],N.times(.56,rim));
  N.out(N.fog(N.adds(N.adds(glass,edge),N.emit(N.mixc(rim,[1,.54,.172],gold),fire))));
 });
 const veil=material('Gold in suspension',N=>{
  const x=N.abs(N.vmath('DOT_PRODUCT',N.geom('Normal'),N.geom('Incoming')));
  const fall=N.times(N.pow(x,10.2),N.times(N.clear(),N.attr('["glow"]','OBJECT').fac));
  N.out(N.adds(N.glass0(),N.emit(gold,N.times(.083,fall))));
 },{blend:true,shadow:false});
 const g=new Geo();g.sphere(0,0,0,.5,64,36);
 const fog=new Geo();fog.sphere(0,0,0,3.48,36,24);
 const orig=D.objects.get('Warden 000'),large=orig.data;
 large.materials.clear();large.materials.append(block);
 const broken=D.objects.get('Warden 002').data,headless=D.objects.get('Warden 008').data;
 let hero;
 const rise=opts.rise??.247;
 for(let j=0;j<9;j++){
  for(const side of [1,-1]){
   const i=2*j+(side>0?1:0),id=String(i).padStart(3,'0'),o=D.objects.get('Warden '+id),main=i===1;
   if(!i){D.objects.remove(o,{do_unlink:true});continue}
   o.animation_data_clear();o.hide_render=false;
   if(main)o.data=large;
   else if(i===3)o.data=broken;
   else if(i===5)o.data=headless;
   else if(i===8)o.data=D.objects.get('Warden 009').data;
   if(!main){
    const aged=stone('Salt worn '+id,{carved:true,spark:0,scale:1.17,pale:[.252,.276,.26],
     crustAmt:.36+.072*j,siltAmt:.49+.082*j,crust:[[.035,.086,.053],[.092,.111,.051],[.02,.049,.044]]});
    o.material_slots[0].link='OBJECT';o.material_slots[0].material=aged;o.visible_shadow=false;
   }
   const scale=main?4.14:4.03;
   const yaw=-side*(main?(opts.heroAngle??1.155):1.065)+PI;
   const y=-2+45*j,z=5.38+rise*45*j+Math.max(0,j-1)*1.57;
   o.location=[33*side,y,z];o.scale=[scale,scale,scale];const rake=[0,.026,-.012,.223,-.013,-.028,-.08,.065,-.07][j];
   const list=[0,.01,.038,.055,.119,.018,.06,.013,-.053][j];
   o.rotation_euler=[list,rake,yaw];
   if(j>0&&side>0)await weather(o,j);
   const local=(x,h,d)=>[33*side+scale*(x*cos(yaw)-h*sin(yaw)),y+scale*(x*sin(yaw)+h*cos(yaw)),z+d*scale];
   const tilted=(x,h,d)=>{
    const a=h*cos(list)-d*sin(list),b=d*cos(list)+h*sin(list);
    return local(x*cos(rake)+b*sin(rake),a,b*cos(rake)-x*sin(rake));
   };
   const pos=tilted(0,1.86,5.62),face=tilted(0,.94,i===5?6.42:8.53);
   if(main)hero={pos,face,local};
   const f=[198,222,239,252,262,270,276,281,285][j]+(side<0?4:0);
   const cue=i===9?[[1,0],[312,0]]:main?first:[[1,0],[f-1,0],[f+1,.14],[f+2,.063],[f+5,1.08],[f+10,1],[312,1]];
   const orb=await toObject(g,'Pearl '+id,{mats:[shell]});
   const gauze=await toObject(fog,'Penumbra '+id,{mats:[veil]});
   for(const q of [orb,gauze]){
    q.location=pos;q.scale=[scale,scale,scale];q.visible_shadow=false;
    q['glow']=.5;call(q,'["glow"]',cue.map(([f,k])=>[f,k*(main?1:1+j*.99)]));
   }
   if(i===9)continue;
   const pool=light('POINT','Through the hands '+id,pos,{color:[1,.46,.097],size:1.84,shadow:false,range:23});
   spark(pool,cue,main?(opts.watts??7800):10800);
   const cheek=light('SPOT','Face '+id,tilted(0,2.51,6.16),{to:face,color:[1,.405,.119],angle:i===5?90:57,blend:1,size:2,shadow:main,range:32});
   spark(cheek,cue,main?(opts.face??41000):29300,main?3:1);
  }
 }
 const key=light('SUN','Surface',[-14,7,67],{to:[16,-21,0],color:[.32,.69,.88],energy:1.03,size:.17});
 light('AREA','Reflected sky',[-27,-32,57],{to:hero.face,energy:32000,size:29,color:[.43,.69,.85],shadow:false});
 light('AREA','The rim of the fan',[63,15,58],{to:hero.face,energy:76000,range:67,size:21,color:[.27,.76,1],shadow:true});
 const drift={center:[-3,-13,23],size:[82,82,64]};
 const haze=await snow('Silt',{...drift,count:3800,r:[.002,.017],strength:.24,color:[.46,.68,.79],keepOut:[-6,-47,4],keep:5});
 driftSnow(haze,{...drift,vel:[.071,.024,-.053],wander:.38});
 return hero;
}
