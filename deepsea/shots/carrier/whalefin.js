import {Geo,toObject,dsl,material,V,lerp,smooth,clamp,fbm,gauss,rng,TAU} from './core.js';
import {shape} from './longwave.js';
const {dir}=params,{sin,cos,max,abs,sqrt,PI}=Math;
await ba.session.open({path:dir+'/dense.blend'});
const fin=D.objects.get('Pectoral'),m=fin.data,n=m.vertices.length;
const dat=new Float32Array(n*4),q=new Float32Array(n*3),u=new Float32Array(n*3);
m.attributes.get('dat').data.foreach_get('color',dat);
const still=m.shape_keys.key_blocks.get('Still'),res=m.shape_keys.key_blocks.get('Resistance');
still.data.foreach_get('co',q);res.data.foreach_get('co',u);
const cuts=[[13.3,.51,.39],[19.24,.76,1.24],[20.2,.34,.53],[25.6,.38,.81],[31.81,.62,.69],[39,.69,1.38],[39.7,.43,.67],[46.2,.52,.67],[50.99,.86,.9],[58.2,.57,.68],[59.63,.43,.61],[67.7,.48,.75],[72.41,.55,1.03]];
for(let i=0,j=0;i<q.length;i+=3,j+=4){
 const length=q[i+1],side=dat[j+1],rim=dat[j+2],edge=smooth(.51,.965,side)*smooth(3,10,length)*smooth(88,72,length);
 let depth=0;
 for(const [s,w,h] of cuts)depth+=h*gauss(length-s+.57*rim,w);
 const dx=edge*(-depth+.35*fbm(length*1.2,rim*6,4,3));
 const dz=edge*(.41*fbm(length*.69,rim*4,11,4)-.41*depth);
 q[i]+=dx;q[i+2]+=dz;u[i]+=dx;u[i+2]+=dz;
}
m.vertices.foreach_set('co',q);still.data.foreach_set('co',q);res.data.foreach_set('co',u);m.update();
const nt=m.materials[0].node_tree,N=dsl(nt),node=Array.from(nt.nodes).find(a=>a.bl_idname==='ShaderNodeBsdfDiffuse');
const d=N.dat(),h=N.times(90,d.a),coord=N.comb(h,N.times(5,d.c),N.times(5,d.b)),p=N.noise(coord,.65,4,.63,.31).fac;
const wear=N.noise(coord,3.7,3,.62,.18).fac,rough=N.plus(p,N.times(wear,.67));
const origin=node.inputs.get('Color').links[0].from_socket;
const front=N.map(d.b,.25,.93);
let scar=0;
for(const [l,s,w] of [[22,1.54,.39],[22.94,1.36,.23],[33,-1.97,.51],[41.48,1.7,.39],[48.7,-2.1,.26],[49.51,-1.96,.27],[56.2,1,.91],[64.78,-2,.51]]){
 const x=N.plus(N.minus(h,l),N.plus(N.times(d.c,s),N.times(N.minus(p,.5),.87)));
 scar=N.max(scar,N.map(N.abs(x),w,.02));
}
const c=N.vmath('SCALE',origin,undefined,N.map(rough,.51,1.21,.33,1.54));
const hi=N.times(N.times(N.map(p,.19,.64,.17,.95),front),N.times(scar,N.attr('burial','VIEW_LAYER').fac));
N.put(node,'Color',N.mixc(hi,c,[.13,.161,.155]));
N.put(node,'Normal',N.bump(N.minus(rough,N.times(.47,scar)),.51,.23));
const R=rng(33334),g=new Geo();
const vtx=(x,y)=>{const k=3*(clamp(x,0,241)*76+(y+76)%76);return [q[k],q[k+1],q[k+2]]};
const at=(v,a)=>{
 const x=Math.floor(v),y=Math.floor(a),f=v-x,l=a-y;
 const mix=(m,n,t)=>V.add(m,V.mul(V.sub(n,m),t));
 return mix(mix(vtx(x,y),vtx(x+1,y),f),mix(vtx(x,y+1),vtx(x+1,y+1),f),l);
};
for(const [L,theta,size,num] of [[16.4,.11,1.4,35],[22,.28,.68,24],[29.8,.06,1.6,57],[31.4,.14,.7,23],[36,.23,.46,19],[43.9,.15,1.6,58],[44.6,-.11,.68,44],[51,.32,1.4,37],[54,.13,.7,41],[63.3,.061,1.29,67],[70,.27,.6,27],[76.48,.14,.44,19]]){
 for(let j=0;j<num;j++){
  const v=241*(L+.5*size*R.gauss())/90,a=(theta+.12*R.gauss())*76/TAU;
  const p=at(v,a),r=R.range(.046,.154);
  const surf=V.norm(V.cross(V.sub(at(v+.31,a),at(v-.31,a)),V.sub(at(v,a+.31),at(v,a-.31))));
  g.push(Geo.along(p,surf,r));g.lathe([[1.37,-.36],[1,.64],[.65,1.06],[.31,.96],[.27,.53]],7);g.pop();
 }
}
const shells=await toObject(g,'Acorn colonies | fin',{mats:[D.materials.get('Worn calcite')],sharp:40});
shells.parent=fin;shells.shape_key_add({name:'Still'});
const a=new Float32Array(g.p);for(let i=0;i<a.length;i+=3)a[i+2]+=10.1*(a[i+1]/90)**2;
const raised=t=>smooth(2.7,6.12,t)*(1-smooth(6.14,9.9,t));
shape(shells,'Resistance',a,t=>1.67*(raised(t-.63)-raised(t)));
C.scene.frame_set(133);
await ba.session.save({path:dir+'/whalefin.blend'});
return {shells:shells.data.vertices.length};
