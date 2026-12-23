// Apply the same local camera to the different sets. Original scene
// properties retain their own animation except for explicitly replaced keys.
import bpy from 'bpy';
import {Vector} from 'mathutils';
import {keys} from 'motion.js';
import {take} from './take.js';
const D=bpy.data,C=bpy.context;
export function channel(o,path,rows,index=-1){
  const id=o.id_data??o;
  if(id.animation_data?.action){
    const fc=id.animation_data.action.fcurve_ensure_for_datablock(id,path,index<0?{}:{index});
    fc.keyframe_points.clear();
  }
  return keys(o,path,rows,{index,ease:'LINEAR'});
}
export function sceneKey(key,rows){
  // Baku sends integral numbers as integers. Seed a float so that the
  // first key (often 0 or 1) cannot quantise the entire animation.
  const first=rows[0][1];
  C.scene[key]=Number.isInteger(first) ? 0.5 : first;
  channel(C.scene,'["'+key+'"]',rows);
}
export function mount(parent,sub,first,last,offset=0,{focus=true,eye=true,scale=1,angle=0}={}){
  const sc=C.scene, cam=sc.camera;
  if(!parent||!cam)throw Error('Missing Kingdom or camera');
  C.view_layer.update();
  const world=parent.matrix_world.copy();
  for(const o of [cam,sub]){
    if(!o)continue;
    o.parent=parent;o.rotation_mode='XYZ';
    o.animation_data_clear();
  }
  cam.data.animation_data_clear();cam.data.shift_x=cam.data.shift_y=0;
  cam.data.sensor_width=36;cam.data.sensor_fit='HORIZONTAL';
  const poses=[];
  for(let f=first;f<=last;f++){
    const p=take((f+offset-1)/24);
    p.world=world.matmul(Vector(p.eye)).toArray();
    poses.push(p);
  }
  const pairs=fn=>poses.map((p,i)=>[first+i,fn(p,i)]);
  for(const [o,path,name] of [[cam,'location','eye'],[cam,'rotation_euler','rotation'],[sub,'location','sub'],[sub,'rotation_euler','subRotation']]){
    if(!o)continue;
    for(let i=0;i<3;i++){
      let prev;
      channel(o,path,pairs(p=>{
        let v=p[name][i];
        if(path==='rotation_euler'){
          if(o===sub&&i===0)v+=angle;
          while(v-prev>Math.PI)v-=2*Math.PI;
          while(v-prev< -Math.PI)v+=2*Math.PI;
        }
        return prev=v;
      }),i);
    }
  }
  channel(cam.data,'lens',pairs(p=>p.lens));
  if(focus&&cam.data.dof.use_dof)channel(cam.data,'dof.focus_distance',pairs(p=>p.focus*scale));
  if(eye)['eye_x','eye_y','eye_z'].forEach((k,i)=>sceneKey(k,pairs(p=>p.world[i])));
  sceneKey('haze_density',pairs(p=>p.density));
  sc.frame_start=first;sc.frame_end=last;sc.frame_step=1;sc.render.fps=24;
  sc.frame_set(first);C.view_layer.update();
  return {first,last,start:poses[0].world,end:poses[poses.length-1].world,sub:sub?.name};
}
export function wide(){
  const k=D.objects.get('Kingdom'),sc=C.scene;
  const o=D.objects.get('vessel');
  const scale=k.scale[0];
  sc.camera.data.clip_start=.15*scale;sc.camera.data.clip_end=30000*scale;
  return mount(k,o,391,1225,0,{scale});
}
