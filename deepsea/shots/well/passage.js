const sc=C.scene,ob=D.objects.get('Carrier | shadow above the rim');
const {angle=.36,offset=26,end=-55}=params;
const s=Math.sin(angle),c=Math.cos(angle);
const n=D.node_groups.get('DeepFog').nodes;
for(const [num,q] of [[20,c],[21,s],[23,offset],[25,s],[26,c]]){
 const node=n.get('Math.0'+num);node.inputs[1].default_value=q;
}
const nose=[187,187,79,79+(end-79)*17/23,end+(end-79)*9/23,end+(end-79)*24/23];
const set=(o,k,index,a)=>{
 const fc=o.animation_data.action.fcurve_ensure_for_datablock(o,k,index<0?{}:{index});
 Array.from(fc.keyframe_points).forEach((p,i)=>p.co[1]=a[i]);
 fc.update();
};
set(sc,'["nose"]',-1,nose);
set(ob,'location',0,nose.map(y=>y*s+offset*c));
set(ob,'location',1,nose.map(y=>y*c-offset*s));
ob.rotation_euler=[0,0,-angle];
sc.frame_set(216);
return [sc['nose'],ob.location.toArray()];
