// Work from the approved scene to preserve all original animation channels.
import {Geo,lerp,noise3,smooth,toObject} from 'core.js';
import {light} from 'sea.js';
import {keys} from 'motion.js';
const {dir}=params,{abs,min,max,round,sin,cos,PI}=Math;
await ba.session.open({path:dir+'/stage_04.blend'});
const sc=C.scene;sc.frame_set(1);
const stone=D.objects.get('Witness 0 | Keeper').data.materials[0];
for(const [lod,index,end] of [['near',0,86612],['far',1,3084]]){
 const m=D.objects.get('Witness '+index+' | Keeper').data,n=m.vertices.length;
 bpy.ops.wm.ply_import({filepath:dir+'/head_'+lod+'.ply',forward_axis:'Y',up_axis:'Z',import_attributes:true});
 const temp=C.view_layer.objects.active,src=temp.data;
 const co=new Float32Array(n*3),ref=new Float32Array(n*3);
 m.vertices.foreach_get('co',ref);src.vertices.foreach_get('co',co);
 for(let i=end*3;i<co.length;i++)if(abs(ref[i]-co[i])>1e-5)throw Error('Body moved at '+i);
 m.vertices.foreach_set('co',co);
 const attr=m.attributes.get('dat'),a=new Float32Array(n),d=new Float32Array(4*n);
 attr.data.foreach_get('color',d);
 for(const [k,name] of ['da','db','dc','dd'].entries()){
  src.attributes.get(name).data.foreach_get('value',a);
  for(let j=0;j<end;j++)d[j*4+k]=a[j];
 }
 attr.data.foreach_set('color',d);m.update();D.objects.remove(temp,{do_unlink:true});
}
// The first component of the front Warden in shot 5 is a two-sided fluted
// slab. Read the original relief on both sides and retain its aged ridges.
const ref=D.libraries.load(dir+'/avenue_05.blend',{objects:['Warden 001']}).objects[0];
const m=ref.data,n=m.vertices.length,xyz=new Float32Array(n*3),dat=new Float32Array(n*4);
m.vertices.foreach_get('co',xyz);m.attributes.get('dat').data.foreach_get('color',dat);
const sheet=421*157,top=156*421+210;
if(abs(xyz[top*3])>.22||xyz[top*3+2]<10.1||xyz[3*(top+sheet)+1]<xyz[3*top+1])
 throw Error('Front Warden layout differs. '+JSON.stringify([n,...[0,210,top,top+sheet].map(i=>[xyz[i*3],xyz[i*3+1],xyz[i*3+2]])]));
D.objects.remove(ref,{do_unlink:true});
function scallop(kind){
 const g=new Geo(),nu=kind===0?210:105,nv=kind===0?78:26;
 const rows=Array.from({length:nu+1},(_,i)=>{
  const u=i/nu,a=(u-.5)*3.31;
  const tooth=.042*sin(61*a)+.039*noise3(21*a,4,kind);
  if(kind===2)return min(1,.97-.445*smooth(.13,.29,u)*smooth(.58,.45,u)+tooth);
  if(kind===3)return min(1,max(.23,.29+.77*smooth(.41,.595,u)+tooth*1.36));
  if(kind===4)return min(1,max(.28,.35+.75*smooth(.62,.38,u)+tooth*1.5));
  return 1;
 });
 const W=nu+1,H=nv+1,N=W*H;
 for(let k=0;k<2;k++)for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const f=156*rows[i]*j/nv,lo=Math.floor(f),a=k*sheet+lo*421+round(420*i/nu),b=lo===156?a:a+421;
  const pos=[0,1,2].map(h=>lerp(xyz[3*a+h],xyz[3*b+h],f-lo));
  const attr=[0,1,2,3].map(h=>lerp(dat[4*a+h],dat[4*b+h],f-lo));
  const p=g.vert(...pos,...attr);
  if(i&&j)k?g.face(p-W-1,p-1,p,p-W):g.face(p-W-1,p-W,p,p-1);
 }
 // Close both the unbroken outline and the broken ends of each flute.
 const edge=(a,b)=>g.face(a,a+N,b+N,b);
 for(let i=0;i<nu;i++){edge(i,i+1);edge(nv*W+i+1,nv*W+i)}
 for(let j=0;j<nv;j++){edge((j+1)*W,j*W);edge(j*W+nu,(j+1)*W+nu)}
 return g;
}
const shapes=[];
for(let k=0;k<5;k++)shapes.push(await toObject(scallop(k),'Avenue | scallop '+k,{mats:[stone],sharp:46}));
const live=new Set(),types=[0,2,1,3,1,1,4,1,2,1,1,1,3,1,1,1,2,1,4,1,1,2,1,4];
for(const [i,k] of types.entries()){
 const o=live.has(k)?D.objects.new('Crest',shapes[k].data):shapes[k];
 if(live.has(k))sc.collection.objects.link(o);live.add(k);
 o.parent=D.objects.get('Witness '+i);o.name='Witness '+i+' | shell';
 const a=(params.lean??.477)+.049*sin(3.47*i),s=params.size??1.04;
 o.rotation_euler=[-a,0,0];o.scale=[s,s,s];
 // Rotate about the buried hinge behind the shoulders, never the plinth.
 o.location=[0,.05+s*(.832*cos(a)-6.605*sin(a)),6.24-s*(.832*sin(a)+6.605*cos(a))];
}
const loc=(x,y,h)=>[x,y,h-404];
for(const [x,y,p] of [[12,52,21200],[-14,52,13600],[36,35,14800]]){
 const rim=light('AREA','Early blue | '+x,loc(x,y,28),{to:loc(x-7,y-9,15),color:[.35,.78,1],size:9,energy:p,range:38,shadow:true});
 keys(rim.data,'energy',[[1,p],[53,p*.87],[93,p*.46],[121,0],[336,0]],{ease:'LINEAR'});
}
sc.frame_set(1);C.view_layer.update();
const check=await ba.scene.validate({});if(!check.ok)throw Error(JSON.stringify(check));
await ba.session.save({path:dir+'/stage.blend'});
return {n,apex:xyz[3*top+2],figures:types.length,check};
