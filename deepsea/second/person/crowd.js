// Origin at the road surface, +Y nose, +Z up. All frame numbers local.
import bpy from 'bpy';
import {scatter,library,rng,lerp,TAU,clamp} from 'core.js';
import {light} from 'sea.js';
import {keys} from 'motion.js';
import {CENTER,DOWN,sway} from './poses.js';
import {homes} from './families.js';
const D=bpy.data,C=bpy.context;
export {CENTER,DOWN};
const sample=(rows,f)=>{
 if(typeof rows==='number')return rows;
 if(f<=rows[0][0])return rows[0][1];
 for(let j=1;j<rows.length;j++){
  const [a,x]=rows[j-1],[b,y]=rows[j];
  if(f<=b)return lerp(x,y,(f-a)/(b-a));
 }
 return rows[rows.length-1][1];
};
function frames(a,b,step){
 const v=[];for(let f=a;f<b;f+=step)v.push(f);v.push(b);return v;
}
function shape(ob,name,rows){
 const k=ob.data.shape_keys.key_blocks.get(name);
 if(typeof rows==='number'){k.value=rows;return}
 keys(k,'key_blocks["'+name+'"].value',rows,{ease:'LINEAR'});
}
function animate(ob,{mode='walk',phase=0,period=2,first=1,last=C.scene.frame_end,walk=mode==='walk'?1:0,bow=0,kneel=0,empty=0}){
 const cycle=f=>(f-first)/(24*period)+phase;
 if(walk!==0){
  const times=frames(first,last,2);
  for(let j=0;j<12;j++){
   const w=times.map(f=>{
    const d=12*cycle(f)-j;
    return [f,Math.max(0,1-Math.abs(d-12*Math.round(d/12)))*sample(walk,f)];
   });
   shape(ob,'Step'+j,w.filter((p,i)=>i===0||i===w.length-1||p[1]||w[i-1][1]||w[i+1][1]));
  }
 }
 if(ob.data.shape_keys.key_blocks.get('Bow')){
  shape(ob,'Bow',bow);shape(ob,'Kneel',kneel);shape(ob,'Empty',empty);
  shape(ob,'Float',mode==='float'?1:0);
 }
 shape(ob,'Current',frames(first,last,10).map(f=>[f,(mode==='float'?.83:.24)*Math.sin(f*.061+phase*TAU)]));
 return f=>sway(cycle(f)).map((v,i)=>lerp(CENTER[i],DOWN[i],sample(kneel,f))+v*sample(walk,f));
}
function polyline(path){
 if(!path||path.length<2)throw Error('Need at least two 3D positions');
 const d=[0];
 for(let j=1;j<path.length;j++)d.push(d[j-1]+Math.hypot(...path[j].map((v,i)=>v-path[j-1][i])));
 const point=(s,offset=0)=>{
  let lo=0,hi=path.length-1;
  while(hi-lo>1){const j=(lo+hi)>>1;if(d[j]<s)lo=j;else hi=j;}
  const a=path[lo],b=path[hi],q=(s-d[lo])/Math.max(.000001,d[hi]-d[lo]);
  const angle=Math.atan2(a[0]-b[0],b[1]-a[1]);
  return {p:[lerp(a[0],b[0],q)+offset*Math.cos(angle),lerp(a[1],b[1],q)+offset*Math.sin(angle),lerp(a[2],b[2],q)],angle};
 };
 return {length:d[d.length-1],point};
}
export function people(root){
 const templates={};
 function get(name){
  if(!templates[name]){
   const ob=D.libraries.load(root+'/second/person/person.blend',{objects:[name]}).objects[0];
   ob.location=[0,0,0];templates[name]=ob;
  }
  return templates[name];
 }
 const source=(lod='far',id=0)=>get('Walker '+(id&&lod==='near'?'middle':lod)+(id?' '+id:''));
 function person(options={}){
  const {name='Traveller',lod='near',glow=1,first=1,last=C.scene.frame_end,power=.85,position=[0,0,0],yaw=0,height=.45,lampKeys=true}=options;
  const link=o=>{C.scene.collection.objects.link(o);return o};
  const body=link(D.objects.new(name,null));
  body.empty_display_size=.045;body.location=position;body.rotation_euler=[0,0,yaw];body.scale=Array(3).fill(height/.45);
  const robe=link(D.objects.new(name+' | cloth',get('Pilgrim '+lod).data.copy()));robe.parent=body;
  const carry=animate(robe,options);
  const lamp=link(D.objects.new(name+' | lamp',get('Seed lamp').data));lamp.visible_shadow=false;lamp.parent=body;
  lamp.location=CENTER;
  if(lampKeys&&(options.kneel||options.walk||!options.mode||options.mode==='walk')){
   const t=frames(first,last,2);
   for(let i=0;i<3;i++)keys(lamp,'location',t.map(f=>[f,carry(f)[i]]),{index:i,ease:'LINEAR'});
  }
  const ember=power?light('POINT',name+' | light',[0,0,0],{color:[1,.50,.164],energy:power,size:.039,range:.71,vol:.12,shadow:false}):null;
  if(ember)ember.parent=lamp;
  lamp['glow']=.5;
  if(typeof glow==='number'){
   lamp['glow']=glow;if(ember)ember.data.energy=power*glow;
  }else{
   keys(lamp,'["glow"]',glow,{ease:'LINEAR'});
   if(ember)keys(ember.data,'energy',glow.map(([f,g])=>[f,power*g]),{ease:'LINEAR'});
  }
  return {body,robe,lamp,ember,carry};
 }
 function procession({name='Leaving',lod='far',path,count=60,width=1.8,speed=.27,seed=41,first=1,last=C.scene.frame_end,start=0,end,items=null,step=8,phases=8,lights=12}){
  const track=polyline(path),R=rng(seed),distance=speed*(last-first)/24;
  const stop=end??track.length-distance;
  if(!items&&stop<start)throw Error('Path shorter than walking distance');
  const collection=library(name+' | families');
  phases=Math.max(8,phases);
  for(let i=0;i<phases;i++){
   const variant=D.objects.new(name+' | step '+('00'+i).slice(-3),source(lod,i%8).data.copy());
   collection.objects.link(variant);animate(variant,{phase:(i*.38+R()*.15)%1,period:.54/Math.max(.01,speed),first,last});
  }
  const rows=items??[];
  if(!items){
   // Redistribute over the specified length, leaving the spacing irregular.
   let d=0,c=0,k=0;
   const mix=[0,1,1,2,3,3,4,4,5,6,7,7,7];
   for(let n=0;n<count;){
    if(k<=0){k=R.int(2,6);c=R.range(-.28,.28)*width;d+=R.range(.8,2.9)}
    let i=mix[R.int(0,mix.length-1)];
    if(n+homes[i][0]>count||homes[i][1]>width)i=1;
    rows.push({s:d,x:c+R.range(-.21,.21)*width,i});d+=R.range(.51,1.34);k--;n+=homes[i][0];
   }
   const base=rows[0].s,max=Math.max(.01,rows[rows.length-1].s-base);
   for(const item of rows)item.s=start+(stop-start)*(item.s-base)/max;
   for(let i=1;i<rows.length;i++){
    const q=rows[i];
    const clearance=x=>{
     let closest=1;
     for(let j=i-1;j>=0&&q.s-rows[j].s<.37;j--)
      closest=Math.min(closest,Math.hypot((x-rows[j].x)/(.52*(homes[q.i][1]+homes[rows[j].i][1])),(q.s-rows[j].s)/.36));
     return closest;
    };
    let best=clearance(q.x);
    for(let trial=0;trial<16&&best<1;trial++){
     const x=R.range(-.49,.49)*width,d=clearance(x);
     if(d>best){q.x=x;best=d}
    }
   }
  }
  const pos=(q,f)=>track.point(q.s+(f-first)*(q.speed??speed)/24,q.x??0);
  const entries=rows.map(q=>{
   const h=q.scale??R.range(.895,1.054);
   return {p:pos(q,first).p,r:[0,0,pos(q,(first+last)/2).angle+R.range(-.09,.09)],s:[h*R.range(.88,1.06),h,h],i:q.i??R.int(0,phases-1),t:R()};
  });
  const ob=scatter(name,entries,collection);
  ob.shape_key_add({name:'Basis'});
  const times=frames(first,last,step);
  // A small set of moving lights reaches across to the next family.
  const n=Math.min(lights,entries.length);
  for(let i=0;i<n;i++){
   const j=Math.floor((i+.5)*entries.length/n),q=rows[j],e=entries[j];
   const [x,y,z]=homes[e.i%8][2].map((v,k)=>v*e.s[k]),a=e.r[2];
   const offset=[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),z];
   const sun=light('POINT',name+' | reflected '+i,offset,{size:.06,energy:1.7,color:[1,.42,.102],vol:0,shadow:false,range:.83});
   sun.parent=ob;
   for(let axis=0;axis<3;axis++)keys(sun,'location',times.map(f=>[f,pos(q,f).p[axis]+offset[axis]]),{index:axis,ease:'LINEAR'});
  }
  for(let i=1;i<times.length;i++){
   const f=times[i],key='March '+f,k=ob.shape_key_add({name:key,from_mix:false});
   const p=new Float32Array(rows.length*3);
   for(let j=0;j<rows.length;j++)p.set(pos(rows[j],f).p,3*j);
   k.data.foreach_set('co',p);
   const cue=[[times[i-1],0],[f,1]];
   if(i<times.length-1)cue.push([times[i+1],0]);
   shape(ob,key,cue);
  }
  return ob;
 }
 return {person,source,procession};
}
