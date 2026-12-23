// Front extension to the original 460 x 620 avenue bed. The first ring
// shares every vertex with its exposed edge. All coordinates are local.
import {Geo,fbm,lerp,smooth,rng,toObject} from 'core.js';
export async function apron(kingdom,bed,road){
  const me=bed.data,co=new Float32Array(3*me.vertices.length);
  me.vertices.foreach_get('co',co);
  if(Math.abs(co[1]+62)>.1)throw Error('Expected the original Seabed mesh');
  const soil=new Geo(),stone=new Geo(),q=rng(273);
  soil.surf(460,94,(u,v,i)=>{
    const x=co[3*i],a=Math.abs(x),h=co[3*i+2],d=540*v**1.8;
    const dune=fbm(x*.036,d*.048,5,4)*2.7+fbm(x*.14,d*.14,2,3)*.65;
    const roll=smooth(15,89,a)*(4+12*fbm(x*.011,d*.016,23,5));
    const floor=-.14+roll+dune*(.23+.77*smooth(13,32,a))-.092*Math.min(42,Math.max(0,d-13));
    const z=lerp(h,floor,smooth(0,35,d))-smooth(74,450,d)*31;
    return [x,-62-d,z,0,0,0,0];
  },{flip:true});
  // A landing in front of the broken paving. Silt eats the lower steps.
  for(let j=0;j<8;j++){
    const width=25+j*1.4,z=-.08-.38*j;
    for(let i=0;i<7;i++){
      const x=(i-3)*width/7;
      if(j>3&&q()<.19)continue;
      stone.push(Geo.trs([x,-77.5-j*2.38,z+q.range(-.12,.09)], [q.range(-.045,.045),q.range(-.04,.04),q.range(-.029,.029)]));
      stone.box(0,0,-1.16,width/7-.045,2.43,2.32,{id:.32});stone.pop();
    }
  }
  stone.box(0,-69,-2.1,22,15,4,{id:.21});
  const ground=await toObject(soil,'Road | lee bank',{mats:[bed.data.materials[0]]});
  const stair=await toObject(stone,'Road | drowned landing',{mats:[road.data.materials[0]],smooth:false});
  ground.parent=kingdom;stair.parent=kingdom;
}
