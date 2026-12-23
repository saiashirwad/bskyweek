import {V} from './core.js';
import {point} from './whaleback.js';
import {light} from './sea.js';
import {Vector} from 'mathutils';
const {dir,id}=params;
if(params.source)await ba.session.open({path:dir+'/'+params.source+'.blend'});
const sub=D.objects.get('vessel');
const pos=[-10,37,-6.72],hit=point(-3.65,1.127).slice(0,3);
sub.location=pos;sub.rotation_euler=Vector(V.sub(hit,pos)).to_track_quat('Y','Z').to_euler();
const lit=D.objects.get('Sounding light');
lit.data.energy=52800;lit.data.spot_size=.527;
const hull=D.objects.get('Glint on the hull');hull.location=[-1.56,-1.29,2.1];hull.data.energy=880;
light('SPOT','Shallow water',[-42,53,62],{to:[-17,24,-4],color:[.42,.8,.95],energy:273000,angle:45,blend:1,size:11,shadow:false,spec:0});
const times=(key,old,val)=>{
 for(const n of Array.from(D.materials.get(key).node_tree.nodes)){
  if(n.bl_idname!=='ShaderNodeMath'||n.operation!=='MULTIPLY')continue;
  for(const i of [0,1])if(!n.inputs[i].is_linked&&Math.abs(n.inputs[i].default_value-old)<.0001)n.inputs[i].default_value=val;
 }
};
times('Scattering in silt',.038,.059);
times('Sliding silt',.068,.119);
times('Beam Cone',.052,.063);
const lamp=D.objects.get('Votive');lamp.data.energy=18;
const cloud=D.objects.get('Lamp mist');cloud.scale=[1.17,1.17,1.17];
await ba.session.save({path:dir+'/soundings.blend'});
return {pos,hit};
