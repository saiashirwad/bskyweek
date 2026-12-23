import {pose,visitor} from './path.js';
import {pass} from './transit.js';
const sc=C.scene,c=sc.camera;
const update=(o,path,fn,index=-1,moveFrames=false)=>{
 const fc=o.animation_data.action.fcurve_ensure_for_datablock(o,path,index>=0?{index}:{});
 Array.from(fc.keyframe_points).forEach((k,i)=>{
   if(moveFrames){k.co[0]=pass.nose[i][0]; k.interpolation='LINEAR';}
   k.co[1]=fn((k.co[0]-1)/24,i);
 });
 fc.update();
};
const shadow=D.objects.get('Carrier | shadow above the rim');
update(sc,'["nose"]',(s,i)=>pass.nose[i][1],-1,true);
shadow.rotation_euler=[0,0,-Math.atan2(pass.sin,pass.cos)];
for(const [i,w,b] of [[0,pass.sin,pass.cos],[1,pass.cos,-pass.sin]])
  update(shadow,'location',(t,j)=>pass.nose[j][1]*w+pass.offset*b,i,true);
for(let i=0;i<3;i++){
 update(c,'location',s=>pose(s).eye[i],i);
 update(c,'rotation_euler',s=>pose(s).rotation[i],i);
 update(D.objects.get('Descent'),'location',s=>visitor(s)[i],i);
}
for (const [path,k] of [['lens','lens'],['shift_x','dx'],['shift_y','dy']])update(c.data,path,s=>pose(s)[k]);
const paths=[[6.48,.855,.6,4.4,.22,.67,.47],[7.85,.09,.62,3.1,.17,.63,.41],[9,.92,.68,3.5,.124,.52,.56]];
paths.forEach(([t,x,y,d,r,rise,rate],j)=>{
 const p=pose(t).place(x,y,d),phase=2*Math.PI*.31*j;
 for(let i=0;i<3;i++) update(D.objects.get('Swimmer 00'+j),'location',s=>p[i]+[
   .075*Math.sin(.85*s+phase),.093*Math.cos(.6*s+phase),rise*(s-t)-.052*Math.cos(rate*2*Math.PI*s+phase)][i],i);
});
const n=D.node_groups.get('DeepFog').nodes;
const edge=n.get('Map Range.004');
edge.inputs.get('From Min').default_value=-9.5;edge.inputs.get('From Max').default_value=9.5;
n.get('High water').inputs[1].default_value=[1.66,.56,.5];
sc.frame_set(195);C.view_layer.update();
const beat=[sc['nose'],shadow.location.toArray()];
sc.frame_set(1);
await ba.session.save({path:params.dir+'/scene.blend'});
return {beat,camera:c.location.toArray(),lens:c.data.lens};
