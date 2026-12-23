import {Vector} from 'mathutils';
import {V,dsl,smooth,clamp,lerp} from 'core.js';
import {camera,ob,aim,row,track,cue,seaLights,snow} from 'world.js';
import {craft,lights} from 'lantern.js';
const {dir,id,focus=34,stars=.86,weight=1}=params;
await ba.session.open({path:dir+'/sleeping.blend'});
// One travelling shot, tangent-continuous through the crest.
function curve(rows,t){
 let i=1;while(i<rows.length-1&&rows[i][0]<t)i++;
 const a=rows[Math.max(0,i-2)],p=rows[i-1],q=rows[i],b=rows[Math.min(i+1,rows.length-1)];
 const dt=q[0]-p[0],u=clamp((t-p[0])/dt),k=u*u*(3-2*u);
 return p.slice(1).map((x,j)=>{
   j++;return lerp(x,q[j],k)+dt*u*(1-u)*((1-u)*(q[j]-a[j])/(q[0]-a[0])-u*(b[j]-x)/(b[0]-p[0]));
 });
}
const stations=[
 [0,-12,48,-24], [4.8,-25,63,-14.7], [8.3,-43,75,-1.8], [12,-61,77,12.8], [16,-77,69,24.8]
];
const look=[
 [0,1,23,-18.2], [4.8,.5,20,-10.9], [8.3,-1,12,-4.6], [12,-3,4,.57], [16,-2,0,1.72]
];
const route=[
 [0,-1,34,-19], [4.8,-3,32,-10.7], [8.3,-7,28,-4.18], [12,-9,24,.29], [16,-10.4,21,4]
];
const arr=Array.from({length:384},(_,j)=>j/24);
const rows=f=>arr.map((t,j)=>[j+1,f(t)]);
const initial=route[0].slice(1);
camera(stations[0].slice(1),look[0].slice(1),focus,384);seaLights(384);
const cam=C.scene.camera;
track(cam,'location',rows(t=>curve(stations,t)));
track(cam,'rotation_euler',rows(t=>aim(curve(stations,t),curve(look,t))));
const sub=await craft({at:initial,scale:.285,direction:2.45,throwLen:36,radius:5.8,shine:.68,watts:620,fade:false});
track(sub,'location',rows(t=>curve(route,t)));
track(sub,'rotation_euler',rows(t=>curve([[0,.24,0,2.07],[5,.32,0,2.19],[10,.29,0,2.27],[16,-.16,0,2.78]],t)));
const stats=await lights({center:initial,brightness:stars,wide:108});
cue('tides',[[1,0],[384,16]]);cue('silence',[[1,-5],[384,-4]]);
cue('attenuation',rows(t=>.89+.46*smooth(4,14,t)));
await snow(384,[-27,46,-5],[72,43,51],4500);
const nt=C.scene.world.node_tree,N=dsl(nt);
const bg=Array.from(nt.nodes).find(n=>n.type==='BACKGROUND');
const dirRay=N.vmath('NORMALIZE',N.coord('Generated'));
const through=N.vmath('DOT_PRODUCT',dirRay,[.767,-.635,-.094]);
const veil=N.times(N.pow(N.max(0,through),8),N.map(N.noise(N.vmath('MULTIPLY',dirRay,[5,4,1.75]),2.6,5,.57,.35).fac,.25,.75,.66,1.18));
const tint=N.vmath('SCALE',[.008,.092,.117],undefined,N.times(veil,weight));
const col=bg.inputs[0].links[0].from_socket,strength=bg.inputs[1].links[0].from_socket;
N.put(bg,0,N.vmath('ADD',N.vmath('SCALE',col,undefined,strength),tint));
nt.links.remove(bg.inputs[1].links[0]);bg.inputs[1].default_value=1;
C.scene.frame_set(337);C.view_layer.update();
return {stats,view:cam.location.toArray(),sub:sub.location.toArray()};
