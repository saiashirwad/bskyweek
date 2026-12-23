// All times on global film frames. Each movement has a single editable F-curve.
import bpy from 'bpy';
import {keys} from 'motion.js';
import {smooth,clamp} from 'core.js';
const D=bpy.data,C=bpy.context;
export function pupilMotion(ob,layer) {
 const m=ob.data, n=m.vertices.length, points=new Float32Array(n*3);
 m.vertices.foreach_get('co',points);
 ob.shape_key_add({name:'Rest'});
 for(let [name,dx,rows] of [
    ['Startle',-2.45,[[1201,0],[1414,0],[1418,1],[1421,.81],[1424,.88],[1439,.3],[1456,0]]],
    ['Dilate',18.45,[[1201,0],[1438,0],[1477,.056],[1533,.248],[1587,.635],[1623,.878],[1645,1]]]
 ]){
   const adj=points.slice(),k=ob.shape_key_add({name,from_mix:false});
   for(let i=0;i<3*n;i+=3){
     const x=points[i],y=points[i+1],r=Math.hypot(x,y);
     const dr=dx*clamp((37.6-r)/(37.6-9.2),0,1.04);
     adj[i]=x*(1+dr/r);adj[i+1]=y*(1+dr/r);
     adj[i+2]-=.0015*((r+dr)**2-r*r);
   }
   k.data.foreach_set('co',adj);
   keys(m.shape_keys,'key_blocks["'+name+'"].value',rows);
 }
 m.update();
 const pivot=D.objects.new('Abyss | fixation',null);C.scene.collection.objects.link(pivot);
 pivot.location=[0,0,-474];pivot.rotation_euler=[0,0,-.736];
 layer.parent=pivot;layer.location=[0,0,66];layer.rotation_euler=[0,0,.736];
 keys(pivot,'rotation_euler',[[1201,0],[1416,0],[1421,.020],[1426,.0164],[1441,.0174],[1506,.012],[1604,.0012],[1645,0]],{index:1});
}
