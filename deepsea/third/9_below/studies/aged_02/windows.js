import bpy from 'bpy';
import {rng,material} from 'core.js';
// Divide each house into three smaller windows within the same facade.
// All panes retain their neighbours' orientation, colour and timing.
export function lanterns(p){
 const D=bpy.data,pane=D.objects.get('Homes | a light in every hand'),me=pane.data;
 const orig=new Float32Array(me.vertices.length*3),dat=new Float32Array(me.vertices.length*4);
 me.vertices.foreach_get('co',orig);me.attributes.get('dat').data.foreach_get('color',dat);
 const Q=rng(3029);
 let beacons=0;
 for(const row of [-1,1,0]){
  const house=row?pane.copy():pane;
  if(row){house.data=me.copy();bpy.context.scene.collection.objects.link(house);}
  const co=orig.slice(),powers=dat.slice();
  for(let i=0;i<co.length;i+=12){
   const x=orig[i],y=orig[i+1],z=orig[i+2],rim=Math.abs(Math.hypot(x,y-640)-195)<30,gate=Math.abs(y-390)<19&&Math.abs(x)<145;
   const window=(p.pane??.509)*Q.range(.88,1.11);
   const bright=(rim||gate)&&z>40&&row===0&&Q()<.011;
   const gain=bright?1.12:window;
   if(bright)beacons++;
   const flux=bright?14:(rim||gate?1.14:.93)*(p.power??1.88)*(.14+.44*Q()+4.8*Q()**6);
   const jitter=Q.range(.62,1.27)*row,offset=Q.range(-.31,.31)*row;
   for(let j=0;j<4;j++)powers[i/3*4+j*4+2]*=flux;
   for(let k=0;k<3;k++){
    const center=(orig[i+k]+orig[i+k+6])*.5;
    const walk=jitter*(orig[i+k+3]-orig[i+k])+.53*offset*(orig[i+k+9]-orig[i+k]);
    for(let j=i+k;j<i+12;j+=3)co[j]=center+walk+(orig[j]-center)*gain;
   }
  }
  house.data.attributes.get('dat').data.foreach_set('color',powers);
  house.data.vertices.foreach_set('co',co);house.data.update();
 }
 const air=material('Stone under the city lights',N=>{
  const [x,y,z]=N.sep(N.coord()),d=N.map(z,-16,126,.089,.89);
  const dust=N.noise(N.geom(),.021,4,.64).fac;
  const fog=N.mixc(N.times(d,dust),[.018,.023,.023],[.084,.048,.021]);
  N.out(N.emit(fog));
 });
 for(const ob of Array.from(bpy.context.scene.objects)){
  if(ob.type==='MESH'&&ob.material_slots[0]?.material?.name==='Dimmed by the water')ob.material_slots[0].material=air;
 }
 return [me.vertices.length/4*3,beacons];
}
