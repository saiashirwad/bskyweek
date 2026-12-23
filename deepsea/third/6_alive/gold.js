import {dsl,TAU} from 'core.js';
const {dir,width=2.23,gain=.232,falloff=4.82,tone=[1,.55,.153],lift=16}=params;
await ba.session.open({path:dir+'/before_gold.blend'});
const s=C.scene,cloud=D.objects.get('The passing warmth'),m=cloud.data;
cloud.animation_data_clear();cloud.hide_render=false;
const data=new Float32Array(m.vertices.length*4),co=new Float32Array(m.vertices.length*3);
m.attributes.get('dat').data.foreach_get('color',data);
m.vertices.foreach_get('co',co);
let first=Infinity,last=-Infinity;
for(let j=0;j<m.vertices.length;j+=4){
 const t=data[j*4];first=Math.min(first,t-15);last=Math.max(last,t+6);
 for(let axis=0;axis<3;axis++){
  const k=3*j+axis,mid=.5*(co[k]+co[k+6]);
  for(let i=k;i<k+12;i+=3)co[i]=mid+width*(co[i]-mid)+(axis===2?lift:0);
 }
}
m.vertices.foreach_set('co',co);m.update();
const nt=m.materials[0].node_tree;nt.nodes.clear();
const N=dsl(nt),d=N.dat(),time=N.attr('elapsed','VIEW_LAYER').fac;
const age=N.minus(time,d.a);
// Keep the original arrival schedule. Each area reaches its maximum at
// age six, then settles to a long-lived breathing halo over two seconds.
const on=N.map(age,-15,6,0,1,'SMOOTHSTEP');
const decay=N.map(age,6,54,0,1,'SMOOTHERSTEP');
const phase=N.plus(N.times(TAU/203,time),N.times(.014,d.a));
const tail=N.times(.65,N.plus(1,N.times(.05,N.sin(phase))));
const power=N.times(on,N.plus(1,N.times(decay,N.minus(tail,1))));
// Gaussian scattering with a zero-slope fade over the outermost skirt.
// White transparency transmits the entire incoming scene. Only light is added.
const r2=N.plus(N.times(d.b,d.b),N.times(d.c,d.c));
const field=N.times(N.exp(N.times(-falloff,r2)),N.map(r2,.60,1,1,0,'SMOOTHERSTEP'));
const ripples=N.map(N.noise(N.geom('Position'),.006,3,.61).fac,.22,.78,.91,1.09);
const value=N.times(N.times(gain,d.d),N.times(power,N.times(ripples,field)));
N.out(N.adds(N.glass0(),N.emit(tone,value)));
s.frame_set(1);C.view_layer.update();
return {clusters:m.vertices.length/4,first,last,start:Math.floor(first)+1};
