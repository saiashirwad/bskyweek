import {fresh,place,sub} from 'sea_frame.js';
import {wake,stone} from 'city_wake.js';
import {Geo,material,toObject,fbm,noise3,smooth,V,rng} from 'core.js';
import {proof} from 'proof.js';
import {keys} from 'motion.js';
const sc=await fresh(264,{bloom:params.bloom??.72,bloomSize:.56,threshold:.46,exposure:params.ev??0,sky:[.004,.033,.045]});
const shell=stone(),basalt=stone('Hide',true);
const names=['Shell Gate','Gate stair','Saddle | mantle','Road','Outer wards | exposed rooms','Outer wards | fallen stone','Outer wards | broken keeps','Near | domes','Near | columns','Near | cloisters','Great cistern | breastwork','Great cistern | ambulatory',...Array.from({length:18},(_,i)=>'Warden '+String(i).padStart(3,'0')+' | distant')];
const imported=D.libraries.load(params.dir+'/source.blend',{objects:names}).objects;
let count=0;
for(const o of imported){
 if(!o)continue;
 sc.collection.objects.link(o);o.parent=null;o.animation_data_clear();
 o.hide_render=false;o.hide_viewport=false;
 if(o.name.startsWith('Near'))o.location=[0,0,0];
 if(o.data.shape_keys){o.data.shape_keys.animation_data_clear();for(const k of Array.from(o.data.shape_keys.key_blocks))k.value=0;}
 o.data.materials.clear();o.data.materials.append(shell);
 count++;
}
const skin=new Geo();
skin.surf(440,322,(u,v)=>{
 const y=v*3800-1590,x=(u-.5)*2600;
 const a=x/810,b=(y-280)/2110,r=Math.hypot(a,b);
 const u1=x+.00008*(y-340)**2+19*noise3(x*.001,y*.003,4);
 const theta=u1*.082+2.91*noise3(x*.007,y*.005,8)+1.28*noise3(x*.018,y*.009,13);
 const ripple=7*Math.sin(theta)+3.9*Math.sin(2*theta+.32)+1.8*Math.sin(3*theta-.08);
 const radius=Math.hypot(x/392,(y-300)/986);
 const bed=-22-33*radius*radius-427*Math.max(0,radius-1)**1.58;
 const z=Math.max(-56-401*r*r,bed)+ripple+19*fbm(x*.019,y*.011,8)+23*fbm(x*.005,y*.003,5);
 return [x,y,z-230*smooth(209,175,Math.hypot(x,y-640))];
});
const hide=await toObject(skin,'The long back',{mats:[basalt]});
hide.shape_key_add({name:'Rest'});
const lift=hide.shape_key_add({name:'One stroke',from_mix:false});
const bend=new Float32Array(skin.p);
for(let i=0;i<bend.length;i+=3){
 const x=bend[i],y=bend[i+1],k=80*smooth(955,1700,y)+42*smooth(-465,-1320,y);
 bend[i+2]+=k+32*smooth(-295,-680,x);
 bend[i]+=k*.34;
}
lift.data.foreach_set('co',bend);
keys(hide.data.shape_keys,'key_blocks["One stroke"].value',[[1,0],[45,.09],[156,1],[264,.23]]);
const made=await wake({boost:params.boost??.96,scale:params.scale??1});
const target=params.to??[0,211,24],offset=params.offset??[2200,-765,1350];
const cam=place(V.add(target,offset),target,params.lens??39,264,V.mul(offset,-.145));
const curtain=material('Pressure',N=>{
 const [u,v]=N.sep(N.coord('Window'));
 const p=N.comb(N.plus(u,N.times(.146,v)),N.times(.05,v),3);
 const rays=N.noise(p,17,4,.48,.22).fac;
 const scatter=N.noise(N.coord(),.00048,5,.48).fac;
 const light=N.times(N.map(v,.03,.98,.075,1),N.times(N.map(scatter,.2,.74,.48,1.08),N.map(rays,.1,.89,.59,1.07)));
 N.out(N.emit(N.mixc(light,[.001,.009,.014],[.022,.093,.125])));
});
const back=new Geo();
back.box(-2340,851,0,3,13500,12000);
await toObject(back,'Water over the far slope',{mats:[curtain]});
const ship=await sub(params.root,10,124);
ship.location=[-71,45,147];ship.rotation_euler=[-.28,0,-.09];
keys(ship,'location',[[1,15],[264,224]],{index:1,ease:'LINEAR'});
keys(ship,'location',[[1,170],[264,224]],{index:2});
const result=await proof(params,217);
return {result,made,count};
