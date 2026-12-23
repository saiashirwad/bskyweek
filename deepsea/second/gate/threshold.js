// Last households at the near end of the staircase. Work from the approved
// street so the distant cast, light cues and traveller remain untouched.
import bpy from 'bpy';
import {people} from 'crowd.js';
import {homes} from 'families.js';
import {TAU,smooth,dsl} from 'core.js';
import {light} from 'sea.js';
import {keys} from 'motion.js';
import {height,top,run} from 'layout.js';
const D=bpy.data,C=bpy.context;
const {sin,cos,abs,PI,max,min}=Math;
const frames=Array.from({length:49},(_,j)=>1+2*j);
const sample=(fn)=>frames.map(f=>[f,fn((f-1)/24)]);
function shape(ob,id,fn){
 keys(ob.data.shape_keys,'key_blocks["'+id+'"].value',sample(fn),{ease:'LINEAR'});
}
function glance(ob){
 // Interpolate several angles on the arc to keep the child's head round.
 // The shared hand stays planted. Turn the shoulders before the neck.
 const v=ob.data.vertices.length*3,base=new Float32Array(v);
 ob.data.vertices.foreach_get('co',base);
 const look=t=>smooth(.42,1.02,t)*(1-smooth(1.64,2.16,t));
 for(let k=1;k<=5;k++){
  const id='Look back '+k,pose=ob.shape_key_add({name:id,from_mix:false});
  const p=new Float32Array(base);
  for(let i=0;i<v;i+=3){
   const x=base[i]-.136,y=base[i+1],z=base[i+2];
   if(z<.12||x<-.081)continue;
   const part=smooth(-.081,-.035,x),neck=smooth(.205,.233,z);
   const u=part*k/5,turn=-u*(.74*smooth(.123,.214,z)+1.63*neck);
   const tilt=u*neck*.31,lean=.044*u*smooth(.121,.226,z);
   const a=x*cos(turn)-y*sin(turn),b=y*cos(turn)+x*sin(turn);
   p[i]=.136+lean+a;
   p[i+1]=b*cos(tilt)-(z-.228)*sin(tilt);
   p[i+2]=.228+b*sin(tilt)+(z-.228)*cos(tilt)+.012*u*neck;
  }
  pose.data.foreach_set('co',p);pose.value=0;
  shape(ob,id,t=>max(0,1-abs(look(t)*5-k)));
 }
}
// x across the landing as seen by camera, family, distance from crest,
// scale, pace, gait offset, slight inward turn.
const rows=[
 [-1.38,7,-.053,1.02,.327,.09,-.08],
 [-1.08,2,-.137,1.01,.31,.58,-.04],
 [ -.57,5,-.166,1.03,.34,.32,-.03],
 [ -.09,3, .046,.96,.32,.71,.05],
 [  .335,4,-.303,1.04,.316,.27,.035],
 [  .83,2, .007,.96,.31,.49,.045],
 [ 1.18,4,-.148,.98,.33,.86,.10]
];
function flight(){
 // Leave the six treads reached by the main traveller intact. Pitch the
 // next seven down into a landing that rejoins the old flight below.
 const mesh=D.objects.get('The descent').data,xyz=new Float32Array(mesh.vertices.length*3);
 mesh.vertices.foreach_get('co',xyz);
 const step=run/885;
 for(let i=0;i<xyz.length;i+=72){
  const y=(xyz[i+1]+xyz[i+16])/2;
  if(xyz[i+2]<32)continue;
  const n=Math.round((top-y)/step-.5)-5;
  if(n<=0||n>=28)continue;
  const drop=min(.80*n,.28*(28-n))*step;
  for(let j=i+2;j<i+72;j+=3)xyz[j]-=drop;
 }
 mesh.vertices.foreach_set('co',xyz);mesh.update();
 // Let the water take over beyond the last walker, before the edge
 // of the background slab becomes visible in the warm haze.
 const tree=mesh.materials[0].node_tree,N=dsl(tree);
 const surface=Array.from(tree.nodes).find(n=>n.bl_idname==='ShaderNodeOutputMaterial').inputs.get('Surface');
 const coast=N.map(N.sep(N.geom('Position'))[1],-132,-267,0,1,'SMOOTHSTEP');
 const material=N.mixs(coast,surface.links[0].from_socket,N.glass0());
 tree.links.remove(surface.links[0]);tree.links.new(material,surface);
}
export function threshold(root){
 const cast=people(root),crest=top-6*run/885;
 flight();
 let count=0;
 for(const [j,[x,id,start,h,speed,phase,yaw]] of rows.entries()){
  const name='On the steps '+j,ob=D.objects.new(name,cast.source('middle',id).data.copy());
  C.scene.collection.objects.link(ob);count+=homes[id][0];
  ob.rotation_euler=[0,0,PI+yaw];ob.scale=[h,h,h];
  const cycle=t=>phase+t*speed/.452;
  for(let m=0;m<12;m++)shape(ob,'Step'+m,t=>{
   const d=cycle(t)*12-m;return max(0,1-abs(d-12*Math.round(d/12)));
  });
  if(j===4)glance(ob);
  const s=t=>start+speed*t;
  // The first steep flight is hidden by the lip. Ease the descent at
  // each footfall, then let the next foot take the weight.
  const position=t=>{
   const d=s(t),y=crest-d,step=sin(TAU*2*cycle(t));
   const drop=max(0,d-.017*step)*.80;
   return [-x+sin(yaw)*speed*t,y,height(y)-drop+.004];
  };
  for(let k=0;k<3;k++){
   keys(ob,'location',sample(t=>position(t)[k]),{index:k,ease:'LINEAR'});
   keys(ob,'scale',[[1,h],[94,h],[96,.00001]],{index:k,ease:'LINEAR'});
  }
  const [lx,ly,lz]=homes[id][2],power=id===4?1.53:.97;
  const lamp=light('POINT',name+' bounce',[lx,ly,lz],{size:.052,energy:power,range:.91,
   color:[1,.52,.19],shadow:false,vol:0});
  lamp.parent=ob;
  keys(lamp.data,'energy',sample(t=>power*(1-smooth(lz*h-.10,lz*h+.045,.756*max(0,s(t))))),{ease:'LINEAR'});
 }
 // A little of the receding gate light finds the turned cheek.
 const rim=light('POINT','Gate return',[-.63,478.41,35.37],{size:.084,range:.39,energy:1.7,
  color:[1,.58,.25],shadow:false,vol:0});
 keys(rim.data,'energy',[[1,0],[16,.13],[28,.58],[37,1.6],[45,2.1],[55,0]]);
 return count;
}
