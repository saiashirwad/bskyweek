import {tide} from './eye_tide.js';
import {TAU,V,rng,noise3,fbm,smooth,clamp,lerp,Geo,toObject,material,dsl,scatter,library} from 'core.js';
import {light} from 'sea.js';
import {keys,swimFish,swayPlants,driftSnow} from 'motion.js';
import {pupilMotion} from './eye_motion.js';
import {take,local} from './take.js';
const {dir,id}=params,{sin,cos,exp,abs,hypot,max,min,pow}=Math,R=rng(9843),gauss=x=>exp(-x*x);
if(params.fresh)await ba.session.open({path:params.root+'/shots/well/scene.blend'});
else await ba.snapshot.restore({name:'well_base'});
const sc=C.scene;
if(params.fresh)await ba.snapshot.save({name:'well_base'});
for(let nm of ['Seal','Seal bezel'])D.objects.get(nm).hide_render=true;
const layer=D.objects.new('Abyss | globe',null);sc.collection.objects.link(layer);layer.location=[0,0,-408];
async function mesh(g,name,m,parent=layer){
 let o=await toObject(g,'Iris | '+name,{mats:[m]});o.parent=parent;return o
}
function importMesh(name,m){
 bpy.ops.wm.ply_import({filepath:dir+'/eye_'+name+'.ply',forward_axis:'Y',up_axis:'Z',import_attributes:true});
 const ob=C.view_layer.objects.active,me=ob.data,n=me.vertices.length;
 const data=new Float32Array(4*n),v=new Float32Array(n);
 ['da','db','dc','dd'].forEach((k,i)=>{let a=me.attributes.get(k);a.data.foreach_get('value',v);for(let j=0;j<n;j++)data[4*j+i]=v[j];me.attributes.remove(a)});
 me.attributes.new({name:'dat',type:'FLOAT_COLOR',domain:'POINT'}).data.foreach_set('color',data);me.shade_smooth();me.update();me.materials.append(m);
 ob.name='Abyss | '+name;ob.parent=layer;return ob
}
const prop=(k,rows)=>{sc[k]=.5;keys(sc,'["'+k+'"]',rows)};
const attr=(N,k)=>N.attr(k,'VIEW_LAYER').fac;
const pol=(a,r,h)=>[r*cos(a),r*sin(a),h],n=(a,m,t)=>noise3(m*cos(a),m*sin(a),t);
prop('eye_tide',[[1201,0],[1357,0],[1443,6.28],[1520,12.56],[1600,18.84],[1645,23]]);
prop('eye_clear',[[1201,1],[1560,1],[1585,.76],[1609,0],[1645,0]]);
['x','y','z'].forEach((c,i)=>prop('eye_lamp_'+c,Array.from({length:75},(_,j)=>[1201+j*6,local(take(50+j/4).sub)[i]])));
const stone=material('Uvea | chromatophores',N=>{
 const d=N.dat(),p=N.coord(),q=N.noise(p,2.2,6,.63).fac,grain=N.noise(p,14,3).fac;
 const strand=N.times(N.map(q,.32,.7,.41,1.26),N.map(grain,.28,.65,.4,1.24));
 const tip=N.pow(N.max(d.b,0),.7);
 const depth=N.times(N.map(d.a,.05,.97,.006,1.24),strand);
 const albedo=N.mixc(d.c,[.007,.021,.023],[.075,.046,.019]);
 const wave=N.sin(N.minus(N.plus(N.times(d.b,15),N.times(q,1.3)),attr(N,'eye_tide')));
 const fire=N.times(N.times(depth,d.d),N.plus(N.times(N.pow(N.minus(1,tip),2.7),N.map(wave,-1,1,1.21,4.1)),.016));
 const col=N.mixc(N.map(d.b,0,.64,0,1),N.mixc(d.a,[.87,.135,.009],[1,.57,.154]),[.16,.59,.49]);
 const wet=N.bsdf({'Base Color':albedo,Roughness:.26,'Coat Weight':.27,'Coat Roughness':.135,Normal:N.bump(grain,.28,.028)});
 N.out(N.adds(N.mixs(N.map(d.a,.016,.42,.016,1),N.emit([0,0,0],0),wet),N.emit(col,fire)));
});
const stroma=importMesh('iris',stone);
const pit=material('Aperture',N=>N.out(N.emit([0,0,0],0)));
let pupil=new Geo();pupil.surf(480,6,(u,t)=>pol(u*TAU,t*39,-11),{flip:true,wrapU:true});await mesh(pupil,'Void',pit);
const hide=material('Limbus | hide',N=>{
 const d=N.dat(),n=N.noise(N.coord(),1.7,7,.65).fac;
 N.out(N.bsdf({'Base Color':N.mixc(n,[.003,.005,.008],[.016,.031,.027]),Roughness:N.map(n,.29,.73,.38,.66),'Specular IOR Level':.33,'Coat Weight':.047,'Coat Roughness':.4,Normal:N.bump(N.plus(n,N.times(N.noise(N.coord(),11,4).fac,.28)),.56,.135)}))
});
const skin=importMesh('hide',hide);skin.parent=null;skin.location=[0,0,-408];
pupilMotion(stroma,layer);
await tide(skin);
const clear=material('Cornea | water film',N=>{
 // Mirror rays reflected off the outer surface intersect the bright shaft courses and the sub's lamp.
 const r=N.vmath('REFLECT',N.vmath('SCALE',N.geom('Incoming'),undefined,-1),N.geom('Normal'));
 const p=N.geom('Position'),q=N.coord(),[x,y,z]=N.sep(r);
 const l=N.comb(...['x','y','z'].map(k=>attr(N,'eye_lamp_'+k)));
 const to=N.vmath('NORMALIZE',N.vmath('SUBTRACT',l,p)),dist=N.vmath('DISTANCE',to,r);
 const lamp=N.times(attr(N,'lampPower'),N.plus(N.times(9,N.map(dist,.005,.039,1,0)),N.times(.34,N.map(dist,.025,.21,1,0))));
 const angle=N.math('ARCTAN2',y,x),spec=N.noise(r,4,4).fac;
 const edge=N.vmath('LENGTH',N.comb(x,y,0));
 const ridge=N.plus(edge,N.times(.039,spec));
 const lim=N.map(N.vmath('LENGTH',q),33,37,1,0);
 const lit=N.times(N.map(spec,.45,.68,.018,1),N.map(N.sin(N.times(angle,49)),-1,1,.38,1));
 const ring=(v,w)=>N.map(N.abs(N.minus(ridge,v)),0,w,1,0);
 const glint=N.times(lit,N.plus(N.times(.15,ring(.469,.024)),N.plus(N.times(.062,ring(.417,.012)),N.times(.051,ring(.518,.03)))));
 const a=N.times(attr(N,'eye_clear'),lim);
 N.out(N.adds(N.glass0(),N.adds(N.emit([.39,.77,1],N.times(a,glint)),N.emit([1,.87,.64],N.times(a,lamp)))));
},{blend:true,shadow:false});
const globe=new Geo();globe.surf(448,138,(u,t)=>pol(TAU*u,t*38,4.02-.006*t*t*38*38),{wrapU:true,flip:true});
let film=await mesh(globe,'Cornea',clear);film.visible_shadow=false;
const veil=material('Nictitating veil',N=>{
 const p=N.coord(),d=N.dat(),coarse=N.noise(p,.32,6,.58,.24).fac;
 const r=N.vmath('LENGTH',p),rim=N.map(r,10,36,1,.087);
 const thin=N.map(d.b,.001,.031,1,0),vein=N.map(d.d,.08,.94,1,.18);
 const strength=N.times(vein,N.plus(N.times(rim,N.map(coarse,.19,.77,.28,.89)),N.times(thin,1.28)));
 const pigment=N.mixc(d.d,N.mixc(coarse,[.88,.33,.064],[1,.72,.31]),[.77,.221,.036]);
 const wet=N.bsdf({'Base Color':[.018,.012,.008],Roughness:.33,'Specular IOR Level':.24,Normal:N.bump(coarse,.28,.025)});
 const transmission=N.map(N.minus(r,N.times(d.b,39)),.4,10,.044,.64);
 const pass=N.times(N.times(vein,transmission),N.map(d.b,.005,.062,.15,1));
 N.out(N.mixs(pass,N.adds(N.emit(pigment,strength),wet),N.glass0([1,.84,.64,1])));
},{blend:true,shadow:false});
const membrane=importMesh('veil',veil);membrane.visible_shadow=false;
const count=membrane.data.vertices.length,coords=new Float32Array(count*4),out=new Float32Array(count*3);
membrane.data.attributes.get('dat').data.foreach_get('color',coords);
for(let i=0;i<count;i++){
 const a=TAU*coords[4*i],t=coords[4*i+1],delta=coords[4*i+2],w=sin(a*27+7*delta+2*t);
 const s=37.9+t*3+1.84*n(a,4,0)+.58*delta+.26*w;
 out.set(pol(a,s,-.46+.8*gauss((t-.018)/.031)+.83*w+.75*delta+.32*sin(a*13+4*delta)),i*3);
}
membrane.shape_key_add({name:'Sealed'});
const folded=membrane.shape_key_add({name:'Retract',from_mix:false});
folded.data.foreach_set('co',out);
keys(membrane.data.shape_keys,'key_blocks["Retract"].value',[[1201,0],[1357,0],[1364,.024],[1387,.5],[1417,1],[1645,1]]);
// The gold reaches only the base of the shaft. Let wet hide fall away into black seawater.
{
 const tree=D.node_groups.get('DeepFog'), N=dsl(tree);
 const go=Array.from(tree.nodes).find(n=>n.bl_idname==='NodeGroupOutput'),shader=go.inputs.get('Shader').links[0].from_socket;
 const p=N.geom('Position'),[x,y,z]=N.sep(p);
 const edge=N.map(N.vmath('LENGTH',N.comb(x,y,0)),28,49);
 const shade=N.times(edge,N.map(z,-331,-386,0,.91,'SMOOTHSTEP'));
 N.put(go,'Shader',N.mixs(shade,shader,N.emit([.00092,.0038,.005],1)));
}
const set=(name,rows)=>{const l=D.lights.get(name);l.animation_data_clear();keys(l,'energy',rows)};
set('Heart',[[1201,145000],[1300,81000],[1357,40800],[1417,9800],[1645,8800]]);
set('Heart high',[[1201,39000],[1357,3500],[1417,1200]]);
light('AREA','Abyss | blue catch',[-28,29,-383],{to:[0,0,-408],energy:18100,size:13,color:[.35,.78,.95],range:65,shadow:false});
light('AREA','Abyss | amber catch',[10,-18,-400],{to:[0,0,-408],energy:2320,size:4,color:[1,.55,.23],range:32,shadow:false});
// The strobe is still readable against the light of the iris.
for(const name of ['Charcoal enamel','Rubber','Canopy','Running light']){
 const mat=D.materials.get(name);if(!mat)continue;
 const tree=mat.node_tree,N=dsl(tree),out=Array.from(tree.nodes).find(n=>n.bl_idname==='ShaderNodeOutputMaterial');
 const src=out.inputs.get('Surface').links[0].from_socket,z=N.sep(N.geom('Position'))[2];
 N.put(out,'Surface',N.mixs(N.map(z,-350,-399,0,.72),src,N.emit([.002,.006,.008],1)));
}
sc.frame_start=1201;sc.frame_end=1645;sc.frame_set(1201);sc.eevee.taa_render_samples=16;sc.render.resolution_x=1280;sc.render.resolution_y=720;
if(params.save)await ba.session.save({path:dir+'/shaft.blend'});
return {points:stroma.data.vertices.length,frame:sc.frame_current};
