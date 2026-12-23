import bpy from 'bpy';
import {channel} from './rig.js';
const {min,max}=Math;
function time(f,natural){
 // Undo animal_retime's earlier 36-frame ease on the original camera-dependent
 // actions, then use the approved speed of the new camera below the rim.
 let x=f;
 if(!natural){
  for(let i=0;i<12;i++){
   const t=max(0,min(1,(x-961)/204));
   x=f-36*t*t*(3-2*t);
  }
 }
 if(x<1085)return x;
 if(x<=1105)return 1085+.9*(x-1085);
 return 1103+1.4524*(x-1105);
}
export function descent(){
 const D=bpy.data,sc=bpy.context.scene;
 let count=0;
 for(const a of Array.from(D.actions)){
  if(!a.users||/^(Cam|vessel|Tide \||Drift \||Tidal quarter)/.test(a.name))continue;
  for(const fc of Array.from(a.layers[0].strips[0].channelbags[0].fcurves)){
   const p=fc.data_path,k=fc.keyframe_points,n=k.length;
   if(!n||k[n-1].co[0]<=961||/eye_[xyz]|haze_density|tide_seconds|flank_|garden_light|plankton|Surge|Undertow|Drift|Trailing current|Contraction|shore_visible|sea_life/.test(p))continue;
   const natural=/Pectoral motion|Shallows \| leading edge/.test(a.name)||/Lift|Travel|Resistance|Release|eddies|burial/.test(p);
   const fields=['co','handle_left','handle_right'].map(name=>{
    const v=new Float32Array(2*n);k.foreach_get(name,v);
    for(let j=0;j<2*n;j+=2)if(v[j]>961)v[j]=time(v[j],natural);
    return [name,v];
   });
   for(const [name,v] of fields)k.foreach_set(name,v);
   fc.update();count++;
  }
 }
 // The camera used to enter a luminous sphere. Transfer the light to
 // the actual shaft before the near face reaches the camera.
 const fc=sc.animation_data.action.fcurve_ensure_for_datablock(sc,'["throat"]');
 const rows=Array.from(fc.keyframe_points).map(pt=>pt.co.toArray()).filter(([f])=>f<1077);
 channel(sc,'["throat"]',[...rows,[1077,4.51],[1101,2.05],[1125,.68],[1141,.18],[1157,0],[1225,0]]);
 return count;
}
