// Apply to the unmounted shot. The original Retract curve and both held poses stay intact.
import {dsl,TAU,smooth} from 'core.js';
import {keys} from 'motion.js';
if(params.source)await ba.session.open({path:params.dir+'/shaft.blend'});
else await ba.snapshot.restore({name:'before_tuck'});
const sc=C.scene;
if(params.source)await ba.snapshot.save({name:'before_tuck'});
const veil=D.objects.get('Abyss | veil'),m=veil.data,sk=m.shape_keys,points=m.vertices.length;
if(D.objects.get('Kingdom')||sk.key_blocks.get('Into the fold'))throw Error('Use the original unmounted shaft');
const rest=new Float32Array(3*points),end=new Float32Array(3*points),uv=new Float32Array(4*points);
sk.key_blocks.get('Sealed').data.foreach_get('co',rest);
sk.key_blocks.get('Retract').data.foreach_get('co',end);
m.attributes.get('dat').data.foreach_get('color',uv);
const {sin,cos,hypot,exp}=Math;
const tuck=veil.shape_key_add({name:'Into the fold',from_mix:false});
for(let i=0;i<points;i++){
 const k=i*3,a=TAU*uv[4*i],t=uv[4*i+1],x=cos(a),y=sin(a);
 const side=cos(a+.835),s=sin(a*3-.47);
 // Redirect the leading edge toward the descending groove behind the lip.
 // The trailing edge is already under the skin. Keep it planted there.
 const crease=exp(-t*4.1), gathered=sin(t*29+.6*sin(4*a)+.39*sin(7*a));
 const radius=hypot(end[k],end[k+1]),irregular=radius-(37.9+3*t);
 const dr=(-1.38-2.12*side+.31*s)*(1-t)*(1-t)-.68*irregular*crease;
 const dz=-.76-.56*end[k+2]-.85*(1-side)*.5+.59*gathered*exp(-t*2.5)+.59*crease;
 rest[k]+=dr*x;rest[k+1]+=dr*y;rest[k+2]+=dz;
}
tuck.data.foreach_set('co',rest);m.update();
keys(sk,'key_blocks["Into the fold"].value',[[1387,0],[1392,.23],[1398,.92],[1402,1],[1408,.52],[1415,0],[1417,0]]);
function prop(k,rows){sc[k]=.5;keys(sc,'["'+k+'"]',rows)}
prop('veil_cooling',[[1387,0],[1391,.17],[1395,.68],[1399,.991],[1401,1],[1412,1],[1417,0]]);
prop('veil_wet',[[1387,0],[1394,.57],[1401,1],[1409,.45],[1417,0]]);
function shade(name,fn){
 const tree=D.materials.get(name).node_tree,N=dsl(tree),out=Array.from(tree.nodes).find(n=>n.bl_idname==='ShaderNodeOutputMaterial');
 const src=out.inputs.get('Surface').links[0].from_socket;
 const shader=fn(N,src);
 N.put(out,'Surface',shader)
}
shade('Nictitating veil',(N,src)=>{
 const p=N.coord(),[x,y]=N.sep(p);
 const cool=N.attr('veil_cooling','VIEW_LAYER').fac;
 const side=N.map(N.minus(x,y),-35,35,1.24,.97);
 const w=N.noise(p,.62,5,.53,.24).fac;
 const crease=N.map(N.dat().b,0,.07,1,0);
 const amount=N.map(N.times(cool,side),0,.96,0,1,'SMOOTHSTEP');
 const dark=N.bsdf({'Base Color':N.mixc(w,[.004,.009,.012],[.019,.037,.039]),Roughness:.43,'Specular IOR Level':.22,Normal:N.bump(w,.4,.041)});
 const glint=N.emit([.25,.61,.69],N.times(N.map(w,.24,.76,.003,.022),N.plus(.28,crease)));
 return N.mixs(amount,src,N.adds(dark,glint));
});
shade('Limbus | hide',(N,src)=>{
 const t=N.dat().b,p=N.coord(),noise=N.noise(p,1.3,5,.58).fac;
 const fold=N.map(t,.016,.093,1,0,'SMOOTHSTEP');
 const slope=N.map(N.sep(N.geom('Normal'))[2],.05,.78,.18,1);
 const glint=N.times(N.map(noise,.25,.7,.32,1.35),N.plus(.0038,N.times(.016,slope)));
 const w=N.times(fold,N.attr('veil_wet','VIEW_LAYER').fac);
 return N.adds(src,N.emit([.22,.58,.68],N.times(w,glint)));
});
sc.frame_set(1201);await ba.snapshot.save({name:'handoff'});
return [points,sc.frame_start,sc.frame_end];
