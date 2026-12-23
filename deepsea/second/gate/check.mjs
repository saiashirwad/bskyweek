// Offline staging checks in pixels. This script has no Blender dependency.
import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
const values=read('layout.js').replaceAll('export ','');
const core=read('../../lib/core.js').split('const P = new')[0].split('export const TAU')[1].replaceAll('export ','');
const march=read('march.js');
const homes=read('../person/families.js').split('export const homes=')[1].split(';')[0];
const scene=new Function('const homes='+homes+';\n'+values+'\nconst TAU'+core+'\nconst R=rng(21425);const {sin,cos,PI,max,min}=Math;'+march.slice(march.indexOf('const tail='),march.indexOf('const river='))+march.slice(march.indexOf('const pts='),march.indexOf('for(let k=0;k<4;k++)'))+'return {pts,items,eye,lens,fall,depth}')();
const {eye,lens,fall,depth,pts,items}=scene,focus=1920*lens/36;
const project=(x,y,z)=>[960-focus*x/(eye[1]-y),402-focus*(fall+(z-eye[2])/(eye[1]-y))];
const wall=804*.48;
console.log({people:items.reduce((n,q)=>n+JSON.parse(homes.replaceAll('\.','0.'))[q.i][0],0),lamps:items.length,origin:project(0,eye[1]-depth,eye[2]-depth*fall),radius:wall,first:items.at(0),last:items.at(-1)});
for(const [f,x,y,z,a] of pts){
 if((f-1)%24)continue;
 const foot=project(x,y,z),head=project(x,y,z+.45),lamp=project(x-.104*Math.sin(a),y+.104*Math.cos(a),z+.268);
 console.log((f-1)/24,foot.map(Math.round),head.map(Math.round),lamp.map(Math.round),Math.round(Math.hypot(lamp[0]-960,lamp[1]-402)-wall),Math.round((foot[1]-head[1])/8.04)+'%');
}
