// The cut between pictures 4 and 5. World units, bottom of the lamp at roadZ.
import bpy from 'bpy';
export const eye=[0,-76,.68],roadZ=.28,lamp=[0,-68.8,.32],aspect=1920/804,focus=1.60,horizon=.812;
export function project([x,y,z]){
 const d=focus/(y-eye[1]);return [.5+d*x/aspect,horizon-d*(z-eye[2])];
}
export function camera(last=384){
 const sc=bpy.context.scene,cam=sc.camera,c=cam.data;
 sc.frame_start=1;sc.frame_end=last;sc.frame_set(1);sc.render.fps=24;
 sc.render.resolution_x=1920;sc.render.resolution_y=804;sc.render.resolution_percentage=100;
 sc.render.pixel_aspect_x=1;sc.render.pixel_aspect_y=1;
 cam.animation_data_clear();c.animation_data_clear();cam.parent=null;
 for(const k of Array.from(cam.constraints))cam.constraints.remove(k);
 cam.location=eye;cam.rotation_mode='XYZ';cam.rotation_euler=[Math.PI/2,0,0];
 c.sensor_fit='HORIZONTAL';c.sensor_width=36;c.lens=36*focus/aspect;
 c.shift_x=0;c.shift_y=(horizon-.5)/aspect;c.clip_start=.025;c.clip_end=1800;c.dof.use_dof=false;
 return cam;
}
// The surviving Warden is the original Warden 000. Its plinth, robe, head
// and shell are a single mesh. The opposite Warden is mirrored in world X.
export function frontPair(intact=true){
 const get=n=>bpy.data.objects.get(n),left=get('Warden 000');
 const scale=2.93,turn=Math.atan2(-.5,1)-Math.PI/2;
 const z=roadZ+1.52*scale;
 const pair=[];
 for(let i=0;i<2;i++){
  const sign=i?-1:1,id='00'+i,w=get('Warden '+id),o=get('Orb '+id);
  if(i&&intact)w.data=left.data;
  w.location=[-33*sign,-2,z];w.rotation_euler=[0,0,turn*sign];w.scale=[scale*sign,scale,scale];
  const p=[sign*(-33-Math.sin(turn)*1.86*scale),-2+Math.cos(turn)*1.86*scale,z+5.62*scale];
  if(o){o.location=p;o.scale=[scale,scale,scale]}
  const l=get('Lamp '+id);if(l)l.location=p;
  pair.push({warden:w,orb:o,light:l,center:p,scale});
 }
 bpy.context.view_layer.update();return pair;
}
