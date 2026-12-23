import {pose,visitor} from './path.js';
const sc=C.scene;
sc.frame_set(1);C.view_layer.update();
const ward=Array.from(D.objects).filter(o=>o.name.startsWith('Warden ')).map(o=>{
 const pts=Array.from(o.bound_box).map(p=>o.matrix_world.matmul(Vector(p)).toArray());
 return [0,1,2].map(i=>[Math.min(...pts.map(v=>v[i])),Math.max(...pts.map(v=>v[i]))]);
});
const btop=Math.max(...Array.from(D.objects.get('Bridges').bound_box).map(p=>p[2]));
const jellies=[];
for(let i=0;i<5;i++){
 const m=D.objects.get('Ascent '+i).data,arr=new Float32Array(m.vertices.length*3);
 m.vertices.foreach_get('co',arr);
 for(let k=0;k<arr.length;k+=3)jellies.push([arr[k],arr[k+1]]);
}
const swimmers=[0,1,2].map(i=>{
 const o=D.objects.get('Swimmer 00'+i);
 return [0,1,2].map(index=>o.animation_data.action.fcurve_ensure_for_datablock(o,'location',{index}));
});
let statues=1e5,bridges=1e5,school=1e5,swimmer=1e5;
for(let f=1;f<=240;f++){
 const p=pose((f-1)/24).eye;
 for(const bb of ward)statues=Math.min(statues,Math.hypot(...bb.map(([lo,hi],i)=>Math.max(lo-p[i],0,p[i]-hi))));
 bridges=Math.min(bridges,p[2]-btop);
 for(const [x,y] of jellies)school=Math.min(school,Math.hypot(x-p[0],y-p[1])-15);
 for(const fc of swimmers)swimmer=Math.min(swimmer,Math.hypot(...fc.map((c,i)=>c.evaluate(f)-p[i])));
}
if(statues<1||bridges<1||school<1||swimmer<1.5)throw Error(JSON.stringify({statues,bridges,school,swimmer}));
await ba.session.save({path:params.dir+'/scene.blend'});
return {statues,bridges,school,swimmer};
