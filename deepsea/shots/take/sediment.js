// The offending point was identified by fitting the original driftSnow
// paths to the four observations in flake.mjs. Check by rest coordinate.
import bpy from 'bpy';
export function cleanWater(){
 const D=bpy.data;
 const swimmer=D.objects.get('Leviathan');
 if(swimmer)D.objects.remove(swimmer,{do_unlink:true});
 const snow=D.objects.get('Snow').data;
 const pos=new Float32Array(3*snow.vertices.length);
 snow.vertices.foreach_get('co',pos);
 let idx=-1;
 for(let i=0;i<pos.length;i+=3)
   if(Math.hypot(pos[i]+9.824012,pos[i+1]+73.80886,pos[i+2]-6.509608)<.001)idx=i/3;
 if(idx<0)throw Error('Silt seed changed');
 snow.attributes.get('scl').data[idx].vector=[0,0,0];
 snow.update();
 return idx;
}
