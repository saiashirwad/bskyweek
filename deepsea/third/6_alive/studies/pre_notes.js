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
skin.surf(340,220,(u,v)=>{
 const y=v*3800-1590,x=(u-.5)*2600;
 const a=x/810,b=(y-280)/2110,r=Math.hypot(a,b);
 const ridge=.5+.5*Math.sin(x*.058+6*noise3(x*.003,y*.003,7)+y*.007);
 const z=-28-392*r*r+25*fbm(x*.022,y*.013,8)+36*fbm(x*.005,y*.002,5)+18*ridge*ridge;
 return [x,y,z-230*smooth(209,175,Math.hypot(x,y-640))];
});
await toObject(skin,'The long back',{mats:[basalt]});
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
const specks=new Geo(),R=rng(1334);
const sand=material('Silt in the searchlight',N=>{const d=N.dat();N.out(N.emit([.26,.58,.61],d.c));});
for(let i=0;i<1480;i++){
 const a=R.range(.11,.94),x=a*2050,y=R.range(-1360,1360)-x*.31,z=R.range(-555,550)+x*.61;
 const radius=R.range(.12,.9)*(1.3-a),k=specks.n,l=.014+.13*R()**4;
 for(const [u,v] of [[-1,-1],[1,-1],[0,1]])specks.vert(x+v*radius*.5,y+u*radius,z+v*radius,0,0,l);
 specks.face(k,k+1,k+2);
}
const snow=await toObject(specks,'Falling salt',{mats:[sand]});
keys(snow,'location',[[1,0],[264,-20]],{index:2,ease:'LINEAR'});
const result=await proof(params,217);
return {result,made,count};
