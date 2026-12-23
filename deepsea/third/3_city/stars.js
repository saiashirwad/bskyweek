import {dsl,smooth} from 'core.js';
import {keys} from 'motion.js';
const {dir,blue=.0093,tail=.19,peak=2.38}=params;
await ba.session.open({path:dir+'/pre_stars.blend'});
const skin=D.objects.get('Ridge').data,organs=D.objects.get('Constellations | light organs').data;
const read=(arr,key='co',w=3)=>{const a=new Float32Array(w*arr.length);arr.foreach_get(key,a);return a};
const P=read(skin.shape_keys.key_blocks.get('Rest').data),p=read(organs.shape_keys.key_blocks[0].data);
const dat=read(organs.attributes.get('dat').data,'color',4);
const pin=p.slice(),W=857,n=30,radii=new Float32Array(p.length/3),lum=new Float32Array(P.length/3);
if(skin.vertices.length!==318804||radii.length%n)throw Error('unexpected skin or organ topology');
// Reconstruct each gland's radius in rest space. Pool light on the actual folds,
// so the pool follows their deformation and can disappear behind neighbouring ridges.
let count=0,largest=0;
for(let i=0;i<p.length;i+=n*3){
 const x=p[i],y=p[i+1],z=(p[i+2]+p[i+3*(n-1)+2])*.5,r=z-p[i+2];
 if(!(r>0 && r<.17))throw Error('radius '+r);
 radii.fill(r,i/3,i/3+n);largest=Math.max(largest,r);
 // Tighten the surface of the lens as the camera pulls back, leaving
 // the entire original halo intact. The 3D base remains buried in its fold.
 const shrink=1/Math.sqrt(1+(r/.047)**2);
 for(let k=i;k<i+3*n;k+=3){
  pin[k]=x+(p[k]-x)*shrink;
  pin[k+1]=y+(p[k+1]-y)*shrink;
  pin[k+2]=z+(p[k+2]-z)*shrink;
 }
 if(r<.029)continue;
 let a=0,h=W-1;
 while(h-a>1){const m=(h+a)>>1;if(P[m*3]<x)a=m;else h=m}
 if(x-P[a*3]>P[h*3]-x)a=h;
 let best=1e6,b=0;
 for(let j=67;j<=218;j++){
  const k=3*(a+j*W),d=(P[k+1]-y)**2+(P[k+2]-z)**2;
  if(d<best){b=j;best=d}
 }
 const power=dat[4*(i/3)+1]*(r/.1)**1.24;
 const inv=1/(.145+2.7*r)**2;
 for(let j=b-6;j<=b+6;j++)for(let l=a-6;l<=a+6;l++){
  const id=l+j*W,k=id*3,d=((P[k]-x)**2+(P[k+1]-y)**2+(P[k+2]-z)**2)*inv;
  lum[id]+=power*(Math.exp(-1.45*d)+.134*Math.exp(-.272*d));
 }
 count++;
}
function attr(me,name,v){
 me.attributes.new({name,type:'FLOAT',domain:'POINT'}).data.foreach_set('value',v);me.update();
}
const key=D.objects.get('Constellations | light organs').shape_key_add({name:'Focus',from_mix:false});
key.data.foreach_set('co',pin);
keys(organs.shape_keys,'key_blocks["Focus"].value',Array.from({length:304},(_,i)=>[81+i,smooth(0,40,i)*(1-.47*smooth(55,298,i))]),{ease:'LINEAR'});
attr(organs,'gland_radius',radii);attr(skin,'photic_pool',lum);
// Keep the approved graze at full strength through frame 81. Both branches now
// light the folds and resolve to pinpoints. Keep the existing tide and halo.
function extend(me,fn){
 const nt=me.materials[0].node_tree,N=dsl(nt);
 const m=Array.from(nt.nodes).find(n=>n.type==='OUTPUT_MATERIAL').inputs[0].links[0].from_node;
 if(m.type!=='MIX_SHADER'||m.inputs[0].links[0].from_node.attribute_name!=='near_wall')throw Error('unexpected graze');
 const old=m.inputs[1].links[0].from_socket;
 N.put(m,1,fn(N,old));
}
const lens=C.scene.camera.data,lensPx=1920*lens.lens/lens.sensor_width;
extend(organs,(N,old)=>{
 const d=N.dat(),axis=N.abs(N.vmath('DOT_PRODUCT',N.geom('Normal'),N.geom('Incoming')));
 const px=N.over(N.times(lensPx,N.attr('gland_radius').fac),N.add('ShaderNodeCameraData').outputs.get('View Distance'));
 const tide=N.attr('tides','VIEW_LAYER').fac;
 const turn=N.plus(1,N.times(.17,N.sin(N.plus(N.times(d.d,11),N.times(1.62,tide)))));
 const power=N.map(px,2,6,2.8,5.91);
 const hot=N.times(N.map(px,1.1,6,.96,peak,'SMOOTHSTEP'),N.pow(axis,power));
 const value=N.plus(hot,N.plus(.068,N.times(tail,N.pow(axis,2.55))));
 const color=N.mixc(d.c,[.009,.22,.89],[.019,.86,.97]);
 const core=N.emit(color,N.times(turn,N.times(d.b,value)));
 return N.mixs(N.map(px,.83,2.05,0,1,'SMOOTHSTEP'),old,core);
});
extend(skin,(N,old)=>{
 const d=N.dat(),tissue=N.noise(N.comb(d.a,d.b,8),1.36,4,.61,.36).fac;
 const spill=N.map(N.attr("tides","VIEW_LAYER").fac,8,15,blue,.006,"SMOOTHSTEP");
 const pool=N.times(N.map(tissue,.24,.71,.41,1.32),N.times(spill,N.min(5,N.attr('photic_pool').fac)));
 return N.adds(old,N.emit([.006,.56,1],pool));
});
C.view_layer.update();
return {count,largest,lensPx,total:radii.length/n,frames:C.scene.frame_end};
