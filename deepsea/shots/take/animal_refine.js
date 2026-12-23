// Last rough pass, after animal_tune. The wide and the two joins share the same scene.
import {wide,sceneKey,channel} from './rig.js';
import {keys} from './motion.js';
import {Geo,material,dsl,smooth,lerp,fbm,rng,gauss,TAU,clamp,toObject} from './core.js';
import {bay} from './ruins.js';
const {dir}=params;
if(params.reload)await ba.session.open({path:dir+'/animal_tune.blend'});
const sc=C.scene,obj=n=>D.objects.get(n),K=obj('Kingdom'),S=K['units_per_carrier'],R=rng(1656);
const {hypot,min,max,abs,sin,cos,PI}=Math;
const wall=D.materials.get('Drowned ashlar'),basalt=D.materials.get('Silt | wet basalt'),stone=D.materials.get('Marl');
const attach=async(g,n,mats=[wall],settings={})=>{const o=await toObject(g,n,{mats,...settings});o.parent=K;return o;};
// Marine sediment rises around the settlement. All shape keys receive the same margin.
const pile=(x,y,z)=>{
 if(abs(x)>54||z< -16)return 0;
 const a=-S*y,b=(17-x)*S,d=hypot(a,b-640),r=hypot(a/382,(b-300)/979);
 if(d<179||r>1.15||r<.31)return 0;
 const n=fbm(x*.23,y*.48,3,3),q=.045*sin(x*.29)+.047*n;
 const w=smooth(.37,.64,r+q)*(1-smooth(.71,1.12,r+q))*smooth(-16,-7,z)*smooth(185,242,d);
 const h=1.34+.54*sin(.71*x+.27*y)+.87*n+.62*fbm(.141*x,.365*y,61,4)+.42*cos(1.24*x-.62*y);
 const head=1.36*gauss(d-226,49);
 return max(0,(h+head-.94*z))*w;
};
for(const n of ['Ridge','Fouling','Alluvium','Cloudlets']){
 const o=obj(n),m=o.data,keys=m.shape_keys.key_blocks,N=m.vertices.length;
 const raw=new Float32Array(3*N),q=new Float32Array(3*N),z=new Float32Array(N);keys.get('Rest').data.foreach_get('co',raw);
 for(let i=0;i<N;i++)z[i]=pile(raw[i*3],raw[i*3+1],raw[i*3+2]);
 for(const data of [m.vertices,...Array.from(keys).map(k=>k.data)]){
  data.foreach_get('co',q);
  for(let i=0;i<N;i++)q[i*3+2]+=z[i];
  data.foreach_set('co',q);
 }
 m.update();
}
// Small, discontinuous inhabited ledges run down into the last visible rolls.
const out=new Geo();
for(const [x,y,z,h,count] of [[32,-491,-13,32,14],[-53,-472,-16,48,8],[29,1112,-52,36,14],[-110,1029,-49,62,11],[-124,955,-33,37,12],[147,1013,-57,49,9]]){
 for(let i=0;i<count;i++){
  const a=x+R.gauss()*36,b=y+R.gauss()*38,q=h*R.range(.41,1.53),l=R.range(11,22);
  out.push(Geo.trs([a,b,z],[R.gauss()*.041,R.gauss()*.08,R()*.52]));
  for(let j=0;j<4;j++){
   const k=q*R.range(.25,1.02);
   out.push(Geo.trs([0,0,0],[0,0,PI*.5*j]));
   out.box(0,l/2,k*.5-29,l+2,3,k+58,{taper:.86});
   out.box(l*.46,l*.5,k*.5-9,l*.31,5,k+30,{taper:.65});out.pop();
  }
  out.pop();
 }
}
await attach(out,'Ridge | last ramparts',[wall],{smooth:false});
// Restore the dark mud of the opening, with wet highlights only on what lies proud of it.
const mud=material('Avenue | settled basalt',N=>{
 const pos=N.coord('Object'),a=N.noise(pos,.08,5,.63).fac,b=N.noise(pos,.52,4,.56).fac;
 const h=N.plus(a,N.times(.17,b));
 const col=N.mixc(N.map(h,.35,.79),[.0045,.008,.009],[.024,.03,.026]);
 N.out(N.fog(N.add('ShaderNodeBsdfDiffuse',{}, {Color:col,Normal:N.bump(h,.26,.025),Roughness:.96}).outputs[0]));
});
for(const n of ['Seabed','Road | lee bank'])obj(n).data.materials[0]=mud;
// Thin the protruding tunnel and rebuild its rear stonework. The original front silhouette and engraved band are untouched.
const gate=obj('Shell Gate'),m=gate.data,q=new Float32Array(m.vertices.length*3);
for(const data of [m.vertices,...Array.from(m.shape_keys.key_blocks).map(k=>k.data)]){
 data.foreach_get('co',q);
 for(let i=0;i<q.length;i+=3)if(q[i+1]>0&&abs(hypot(q[i],q[i+2])-34)<.05)q[i+1]*=.112;
 data.foreach_set('co',q);
}
m.update();
const dark=material('Shell | inner wall',N=>{
 const n=N.noise(N.coord(),.142,3).fac;
 const col=N.mixc(N.map(n,.31,.72),[.004,.009,.012],[.023,.032,.039]);
 N.out(N.fog(N.add('ShaderNodeBsdfDiffuse',{}, {Color:col,Normal:N.bump(n,.24,.08),Roughness:.94}).outputs[0]));
});
const rear=new Geo();
rear.surf(196,18,(u,v)=>{
 const t=TAU*u,spoke=cos(t*26),r=44+79*v;
 const y=414.6+2.5*sin(PI*v)-8*v*v-3.2*spoke*v+1.23*fbm(r*.096,sin(t)*3,9,2);
 return [r*sin(t),y,78+r*cos(t)];
},{wrapU:true,flip:true});
for(const r of [46,51,69,93]){
 const pts=[];for(let j=0;j<=128;j++){const a=j*TAU/128;pts.push([r*sin(a),414.7-.00061*(r-46)**2,78+r*cos(a)]);}
 rear.tube(pts,r<52?2.1:1.4,8,{cap:false});
}
for(let i=-8;i<=8;i++){
 const a=i*TAU/26,r=52;
 rear.push(Geo.trs([r*sin(a),415.2,78+r*cos(a)],[.06,a,0]));
 rear.box(0,0,27,4.9,5,54,{taper:.26});rear.pop();
}
await attach(rear,'Shell | recessed archivolt',[dark],{sharp:43});
const gateMat=m.materials[0],nt=gateMat.node_tree,ng=dsl(nt),outNode=Array.from(nt.nodes).find(n=>n.bl_idname==='ShaderNodeOutputMaterial');
const source=outNode.inputs[0].links[0].from_socket;
const side=ng.map(ng.attr('eye_x','VIEW_LAYER').fac,2.2,4.6);
ng.put(outNode,0,ng.mixs(side,source,ng.fog(ng.add('ShaderNodeBsdfDiffuse',{}, {Color:[.014,.022,.026,1],Roughness:.94}).outputs[0])));
sceneKey('portal_power',[[301,6.85],[325,5.86],[369,3.57],[469,2.6],[589,2.18],[666,1.32],[728,.29],[744,.19]]);
sceneKey('sun_disc',[[301,1.34],[325,1.21],[372,.57],[425,.16],[469,.06],[589,.048],[711,.026],[751,0]]);
for(const [j,[n,loc,size,col,power,k]] of [
 ['Shine',[0,355,78],[91,31,91],[1,.57,.215],4.5,.48],
 ['Vault',[0,310,100],[222,48,214],[1,.69,.37],3.6,.179],
 ['Spill',[0,233,83],[356,56,276],[.24,.66,.78],1.5,.055],
 ['Shaft',[0,640,-63],[137,137,89],[1,.51,.15],2,.049]
].entries()){
 const mat=material('Backscatter | '+n,N=>{
  const f=N.pow(N.max(0,N.minus(1,N.facing(.43))),power);
  const b=N.times(f,j===3?N.times(k,N.attr('throat','VIEW_LAYER').fac):N.times(k,N.attr('sun_disc','VIEW_LAYER').fac));
  N.out(N.adds(N.glass0(),N.emit(col,N.times(b,N.clear()))));
 },{blend:true});
 const g=new Geo();g.sphere(0,0,0,1,46,32);
 const o=await attach(g,'Haze | '+n,[mat]);o.location=loc;o.scale=size;o.visible_shadow=false;
}
sceneKey('throat',[[301,.01],[619,.15],[727,1],[755,1],[790,.01]]);
const report=wide();
const shot=(n,rows)=>channel(sc,'["'+n+'"]',rows);
const before=[sc['surface_path'],sc['haze_density'],sc['portal_power'],sc['far_light']];
shot('far_light',[[301,.48],[325,.64],[392,.82],[469,1.14],[589,1.08],[730,.58]]);
// Keep the long bodies of the two ends submerged and the shaft crisp. Attenuation varies along the axis.
const fog=D.node_groups.get('DeepFog'),F=dsl(fog),mix=fog.nodes.get('Mix Shader');
const x=F.sep(F.geom('Position'))[0],fade=F.map(F.abs(x),39,101,1,.045,'SMOOTHERSTEP');
F.put(mix,0,F.times(mix.inputs[0].links[0].from_socket,fade));
sceneKey('clear_water',[[301,.998],[325,.998],[400,.885],[462,.665],[589,.68],[645,.805],[724,1]]);
F.put(fog.nodes.get('Math.024'),0,F.times(-S,F.attr('clear_water','VIEW_LAYER').fac));
channel(sc.view_settings,'exposure',[[301,.36],[325,.31],[385,.03],[469,-.04],[589,-.09],[733,.04],[793,.08]]);
for(const [n,E,k] of [['Pale shaft',615750,1.79],['Shoulder',241280,1.96],['Shallow water',161330,1.45],['Refraction',.177,1.45],['Under ice',.93,1.24]]){
 const l=obj(n).data;channel(l,'energy',[[301,E*.76],[325,E*.78],[399,E*1.07],[459,E*k],[593,E*k],[708,E*.85]]);
}
sc.frame_set(469);C.view_layer.update();
await ba.session.save({path:dir+'/animal_refine.blend'});
return {report,before,after:[sc['surface_path'],sc['haze_density'],sc['portal_power'],sc['far_light'],sc['clear_water']],at:sc.camera.location.toArray(),validation:await ba.scene.validate({})};
