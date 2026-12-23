import bpy from 'bpy';
import {keys} from 'motion.js';
export function frame({eye=[-.5,-41,5],az=.427,pitch=.512,roll=0,lens=36,shift=0,move=[0,0,0]}){
 const sc=bpy.context.scene,cam=sc.camera,c=cam.data;
 cam.animation_data_clear();c.animation_data_clear();cam.parent=null;cam.rotation_mode='XYZ';
 for(const k of Array.from(cam.constraints))cam.constraints.remove(k);
 cam.location=eye;cam.rotation_euler=[Math.PI/2+pitch,0,-az];
 cam.delta_rotation_euler=[0,0,roll];
 c.sensor_fit='HORIZONTAL';c.sensor_width=36;c.lens=lens;c.shift_x=0;c.shift_y=shift;c.clip_start=.18;c.clip_end=1600;c.dof.use_dof=false;
 for(let i=0;i<3;i++)if(move[i])keys(cam,'location',[[1,eye[i]],[312,eye[i]+move[i]]],{index:i,ease:'LINEAR'});
}
