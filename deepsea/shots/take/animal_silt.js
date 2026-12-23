import bpy from 'bpy';
import {Geo,rng,toObject,smooth,fbm,gauss} from 'core.js';
import {channel} from './rig.js';
export async function spall(K){
 const D=bpy.data,R=rng(732),g=new Geo(),{abs,sin,cos,max}=Math;
 const stats=[];
 // The last 280 blocks in palisade.js are loose stones from the demolished towers.
 const tower=D.objects.get('Broken towers'),mesh=tower.data;
 if(mesh.vertices.length!==54373)throw Error('Palisade vertex order changed');
 const rubble=new Float32Array(mesh.vertices.length*3);
 mesh.shape_keys.key_blocks.get('Rest').data.foreach_get('co',rubble);
 let buried=0;
 for(let j=3*47653;j<rubble.length;j+=72){
  const X=-10*(rubble[j+49]+rubble[j+55]),Y=340-10*(rubble[j+48]+rubble[j+54]);
  if(Y>5||Y<-450||X<-275||X>210)continue;
  for(let k=j;k<j+72;k+=3)rubble[k+2]-=2.85;
  buried++;
 }
 const buriedKey=tower.shape_key_add({name:'Buried spalls',from_mix:false});
 buriedKey.data.foreach_set('co',rubble);mesh.update();
 channel(mesh.shape_keys,'key_blocks["Buried spalls"].value',[[391,0],[439,0],[480,1],[685,1],[813,0]]);
 stats.push(['Buried spalls',buried]);
 for(const name of ['Rubble in the lanes','Outer wards | fallen stone']){
  const o=D.objects.get(name),m=o.data,n=m.vertices.length,old=name.startsWith('Rubble');
  const p=new Float32Array(n*3);(m.shape_keys?.key_blocks[0].data??m.vertices).foreach_get('co',p);
  if(n%24!==0)throw Error('Expected individual blocks on '+name);
  let changes=0;
  for(let j=0;j<p.length;j+=72){
   const x=(p[j+48]+p[j+54])*.5,y=(p[j+49]+p[j+55])*.5,z=(p[j+2]+p[j+50])*.5;
   const X=old?-20*y:x,Y=old?340-20*x:y,Z=old?(z-2.4)*20:z;
   if(Y>97||Y<-538||X<-318||X>204)continue;
   const unit=old?20:1,angle=R.range(0,6.28),q=R.range(.16,.49);
   for(let k=j;k<j+72;k+=3){
    const a=(p[k]-x)*unit,b=(p[k+1]-y)*unit,c=(p[k+2]-z)*unit;
    p[k+2]=z+(q*c-1.9+.28*sin(a+angle)+.19*cos(b+angle)+.13*a)/unit;
    p[k]=x+(.87*a+.55*sin(b+angle))/unit;
    p[k+1]=y+(.68*b+.32*cos(c+.54*a))/unit;
   }
   if(Z>-31&&Z<27&&R()<.72){
    const r=R.range(.37,1.45);
    for(let i=0;i<3;i++){
     g.push(Geo.trs([X+R.gauss()*1.29,Y+R.gauss()*1.77,Z-1.31+R.gauss()*.31],[R.gauss()*.32,R.gauss()*.28,angle+R.gauss()*.38]));
     g.box(0,0,0,3.2*r,1.68*r,.91*r,{taper:.43});g.pop();
    }
   }
   changes++;
  }
  if(!m.shape_keys)o.shape_key_add({name:'Rest'});
  const key=o.shape_key_add({name:'Worn fragments',from_mix:false});
  key.data.foreach_set('co',p);m.update();
  channel(m.shape_keys,'key_blocks["Worn fragments"].value',[[391,0],[440,0],[479,1],[873,1]]);
  stats.push([name,changes]);
 }
 g.surf(125,94,(u,v)=>{
  const x=-157+259*u,y=-339+230*v,a=fbm(x*.031,y*.041,9,4);
  const h=-8+5.71*a+1.7*fbm(.143*x,.12*y,2,3)+6*gauss(x+47+17*sin(y*.028),16);
  return [x,y,h-31*(smooth(.18,0,u)+smooth(.83,1,u)+smooth(.29,0,v)+smooth(.81,1,v)),x,y];
 },{});
 const o=await toObject(g,'Tidal quarter | alluvium',{mats:[D.materials.get('Brine | vesicular limestone')],sharp:38});
 o.parent=K;channel(o,'hide_render',[[391,1],[440,1],[441,0],[1100,0],[1101,1]]);
 channel(o,'location',[[391,-15],[440,-15],[480,0]],2);
 return stats;
}
