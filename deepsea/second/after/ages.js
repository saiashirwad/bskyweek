import bpy from 'bpy';
import {Geo,toObject,material,rng,TAU,dsl,fbm} from 'core.js';
import {keys} from 'motion.js';
const {cos,sin,PI,max,min,abs}=Math;
export async function ages(objects){
 const R=rng(8901),g=new Geo(),w=new Geo(),bands=[];
 const history=material('Reef | chimney sponges',N=>{
  const d=N.dat(),n=N.noise(N.geom('Position'),9,3).fac;
  const albedo=N.mixc(n,[.04,.019,.012],[.17,.121,.059]);
  const tip=N.map(d.b,.76,.94,.55,1.2);
  N.out(N.fog(N.add('ShaderNodeBsdfDiffuse',{}, {Color:N.vmath('SCALE',albedo,undefined,tip),Normal:N.bump(n,.42,.005)}).outputs[0]));
 });
 const veil=material('Reef | black streamers',N=>{
  const d=N.dat();
  N.out(N.fog(N.add('ShaderNodeBsdfDiffuse',{}, {Color:N.mixc(d.b,[.009,.018,.014],[.07,.121,.049])}).outputs[0]));
 });
 for(const [i,o] of objects.entries()){
  const m=o.data,n=m.vertices.length,p=new Float32Array(n*3),a=new Float32Array(n*3);
  m.vertices.foreach_get('co',p);m.vertices.foreach_get('normal',a);
  const T=o.matrix_world.toArray(),asHead=i===2;
  for(let k=0;k<(asHead?130:580);k++){
   const j=3*R.int(0,n-1),x=p[j],y=p[j+1],z=p[j+2];
   const v=T.slice(0,3).map(([X,Y,Z,t])=>X*x+Y*y+Z*z+t);
   const normal=T.slice(0,3).map(([X,Y,Z])=>(X*a[j]+Y*a[j+1]+Z*a[j+2])/2.93);
   if(v[2]<.49||!asHead&&z>7.45&&y>.24||asHead&&v[1]<-50&&v[2]<2.16)continue;
   const r=R.range(.047,.127)*(asHead?.65:1.35);
   if(normal[2]>.21){
    for(let f=0;f<6;f++){
     const h=r*R.range(.47,2.34),u=r*R.range(.28,.95),b=R()*TAU;
     g.push(Geo.along([v[0]+R.gauss()*r,v[1]+R.gauss()*r,v[2]-.16*r],normal));
     g.lathe([[u*1.4,-h*.64],[u,.17*h],[u*.71,h*.93],[u*.56,h],[u*.45,h*.9],[u*.42,h*.4]],8);g.pop();
    }
   }
   if(normal[2]<-.13&&R()<.54){
    for(let f=0;f<4;f++){
     const len=R.range(.29,3.42)*(asHead?.29:1),u=R.range(.03,.113),b=R()*TAU;
     w.surf(2,16,(s,t)=>{
      const wave=.21*t*sin(4.7*t+b),h=(s-.5)*u*(.14+sin(t*PI)**.4);
      bands.push([t,b,len]);
      return [v[0]+h*cos(b+3*t)+len*(wave+.14*t),v[1]+h*sin(b+3*t)+.066*sin(t*7+b),v[2]-.86*len*t,s,t,0,0];
     });
    }
   }
  }
 }
 const clumps=await toObject(g,'Crust | old reefs',{mats:[history]});clumps.visible_shadow=false;
 const fronds=await toObject(w,'Weed | ribbons on the arms',{mats:[veil]});fronds.visible_shadow=false;
 fronds.shape_key_add({name:'Hanging'});
 for(let i=0;i<2;i++){
  const k=fronds.shape_key_add({name:'Wash '+i,from_mix:false}),p=new Float32Array(w.p);
  bands.forEach(([t,b,len],j)=>p[3*j]+=.21*t*t*len*sin(i*PI/2+b*.26-3.3*t));
  k.data.foreach_set('co',p);k.slider_min=-1;
  keys(fronds.data.shape_keys,'key_blocks["'+k.name+'"].value',Array.from({length:36},(_,j)=>[1+j*12,sin(.32*j+i*PI/2)]),{ease:'LINEAR'});
 }
 for(const name of ['Head stone','Warden stone']){
  const tree=bpy.data.materials.get(name).node_tree,N=dsl(tree);
  const p=N.geom('Position'),n=N.noise(p,1.57,5,.71).fac;
  const up=N.sep(N.geom('Normal'))[2],settle=N.map(N.plus(up,N.times(.83,N.minus(n,.51))),.26,.81,0,1,'SMOOTHSTEP');
  const silt=N.mixc(n,[.059,.062,.048],[.164,.176,.131]);
  for(const shader of Array.from(tree.nodes).filter(k=>k.type==='BSDF_PRINCIPLED')){
   const col=shader.inputs[0];
   if(col.is_linked)N.put(shader,0,N.mixc(settle,col.links[0].from_socket,silt));
  }
 }
 return g.n;
}
export function distantGate(){
 const D=bpy.data,g=D.objects.get('Shell Gate');
 g.scale=[.791,.791,.791];
 const stone=material('Scallop | beyond the haze',N=>{
  const z=N.sep(N.geom('Position'))[2];
  const h=N.map(z,2,226,.57,1.2);
  const rake=N.abs(N.vmath('DOT_PRODUCT',N.geom('Normal'),[.41,.22,.78]));
  const relief=N.map(rake,.15,.95,.82,1.19);
  const cloud=N.map(N.noise(N.geom('Position'),.016,4).fac,.23,.72,.76,1.24);
  N.out(N.emit([.009,.033,.041],N.times(h,N.times(relief,cloud))));
 });
 g.material_slots[0].link='OBJECT';g.material_slots[0].material=stone;
 const back=D.objects.get('Beyond');
 back.hide_render=false;
 back.material_slots[0].material=material('Passage | flooded',N=>{
  const n=N.noise(N.geom('Position'),.041,3).fac;
  N.out(N.emit([.009,.035,.043],N.map(n,.3,.71,.83,1.18)));
 });
}
