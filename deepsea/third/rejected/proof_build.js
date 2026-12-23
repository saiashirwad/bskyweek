import bpy from 'bpy';
import {Geo,rng,toObject,material,dsl,TAU,fbm} from 'core.js';
import {setup,water,camera,light,grade,snow} from 'sea.js';
const root='/Users/texoport/.t3/projects/bskyweek', dir=root+'/deepsea/third', D=bpy.data,C=bpy.context, R=rng(83017);
await ba.session.reset({width:1280,height:536,fps:24});
const sc=C.scene;
setup({width:1280,height:536,fps:24,samples:24,exposure:1.15,gi:false,volEnd:2400});
water({top:[.006,.019,.038],mid:[.01,.035,.052],low:[.015,.028,.04],density:.00105,start:10,ambient:.24,murk:[.76,1.15],glows:[{dir:[0,0,1],color:[.006,.012,.02],power:3}],lamps:[]});
sc.frame_start=1;sc.frame_end=216;sc.render.image_settings.file_format='PNG';sc.eevee.shadow_pool_size='1024';
// The carrier is not a whale silhouette: an annular, pressure-grown living rim with folded membranes.
const skin=material('Abyssal collagen',N=>{const p=N.coord(),grain=N.noise(p,3.8,5,.57).fac;const col=N.mixc(grain,[.045,.105,.13],[.12,.25,.30]);const bump=N.bump(grain,.2,.18);N.out(N.bsdf({'Base Color':col,'Roughness':.54,'Subsurface Weight':.14,Normal:bump}));});
const stone=material('Mineral chambers',N=>{const p=N.coord(),g=N.noise(p,7.5,4,.63).fac;const col=N.mixc(g,[.18,.24,.25],[.42,.49,.47]);N.out(N.bsdf({'Base Color':col,'Roughness':.74,Normal:N.bump(g,.22,.085)}));});
const living=material('Bioluminescent pulse',N=>{const p=N.coord(),g=N.noise(p,4,3,.65).fac;const c=N.mixc(g,[.018,.095,.14],[.06,.32,.41]);N.out(N.adds(N.bsdf({'Base Color':c,'Roughness':.35}),N.emit([.025,.17,.24],N.map(g,.35,.72,.09,.42))));});
// Broad flattened mantle, hidden beneath the settlement; no ring-like outline.
{
 bpy.ops.mesh.primitive_uv_sphere_add({segments:96,ring_count:48,radius:1,location:[0,0,-150]});
 const body=C.object;body.name='The Carrying Mantle';body.scale=[900,670,145];body.data.materials.append(skin);C.view_layer.update();
 for(const p of Array.from(body.data.polygons))p.use_smooth=true;
 for(let i=0;i<body.data.vertices.length;i++){const v=body.data.vertices[i],z=v.co.z;const a=Math.atan2(v.co.y,v.co.x);const n=.04*Math.sin(5*a+z*6)+.018*Math.sin(13*a-z*9);v.co.x*=1+n;v.co.y*=1+n;v.co.z+=.018*Math.sin(7*a+z*13);}
 body.data.update();body.scale=[1,1,1];C.view_layer.update();
}
// Folded radial membranes: long load-bearing ridges, not flippers or fins.
{
 const g=new Geo();
 for(let k=0;k<18;k++){const u=TAU*k/18,phase=R()*TAU,pts=[];for(let q=0;q<=18;q++){const t=q/18,r=400+220*t,z=-90+175*Math.sin(t*Math.PI)+13*Math.sin(phase+t*8);pts.push([r*Math.cos(u+.045*Math.sin(t*TAU+phase)),r*Math.sin(u+.045*Math.sin(t*TAU+phase)),z]);}g.tube(pts,t=>.9+2.3*Math.sin(Math.PI*t),8);}
 await toObject(g,'Pressure Folds',{mats:[skin],smooth:true});
}
// Broad inhabited reef-city: distributed neighbourhood clusters on a living mantle, not a ring or scaffolding.
{
 const g=new Geo();
 // Uneven city bands are separated by broad open-water avenues; each cluster has several linked homes.
 for(let row=0;row<5;row++)for(let i=0;i<17;i++){
  const x=-600+i*75+(row%2?27:-12), y=[-370,-205,-40,125,290][row]+R.range(-22,22);
  const edge=Math.sqrt(Math.max(.08,1-(x/760)**2-(y/520)**2)), z=44+82*edge+R.range(-14,18);
  const w=R.range(13,24),h=R.range(19,34),tw=R.range(-.38,.38), cx=x,cy=y;
  g.push(Geo.trs([cx,cy,z],[R.range(-.12,.12),R.range(-.16,.16),tw]));
  g.sphere(0,0,0,w,20,14,{sz:h/w});
  // One broad aperture opens into the common current; smaller side vents imply connected rooms.
  g.sphere(0,w*.78,h*.06,w*.47,16,10,{sz:.82});
  for(let q=0;q<2;q++){const side=q?1:-1;g.tube([[side*w*.6,w*.24,-h*.18],[side*w*.86,w*.28,h*.02],[side*w*1.08,w*.34,h*.16]],1.15,6);}
  g.pop();
  // mineral root foot, attached rather than resting on an Earth-like street
  g.tube([[cx,cy,z-h*.42],[cx+R.range(-5,5),cy+R.range(-8,8),z-h*.85],[cx*.96,cy*.96,-36]],R.range(1.1,2.2),6);
 }
 // Irregular large communal reservoirs and nursery pockets occupy the open avenues.
 for(let i=0;i<14;i++){
  const x=R.range(-430,430),y=R.range(-300,300),z=R.range(115,245),r=R.range(25,48);
  g.sphere(x,y,z,r,20,14,{sz:1.35});
  for(let j=0;j<5;j++){const a=j*TAU/5;g.tube([[x+r*.7*Math.cos(a),y+r*.7*Math.sin(a),z-r],[x+r*1.4*Math.cos(a),y+r*1.4*Math.sin(a),z-r*1.7],[x+r*1.9*Math.cos(a),y+r*1.9*Math.sin(a),z-r*2.4]],1.2,5);}
 }
 await toObject(g,'Living Reef City',{mats:[stone],smooth:true});
}
// Sparse living conduits expose communication through physical light, not readable symbols.
{
 const g=new Geo();for(let k=0;k<144;k++){const u=R()*TAU,r=R.range(438,610),z=R.range(-18,155),n=R.range(8,32),pts=[];for(let q=0;q<=5;q++){const t=q/5;pts.push([r*Math.cos(u)+n*t*Math.sin(u*3),r*Math.sin(u)+n*t*Math.cos(u*2),z+t*R.range(8,22)]);}g.tube(pts,R.range(.45,1.4),5);}
 await toObject(g,'Cyan Conduction Veins',{mats:[living],smooth:true});
}
// Resonance cables braid between communities and into the carrier ribs; pulse is an authored acoustic path.
{
 const g=new Geo();for(let i=0;i<44;i++){const a=TAU*i/44,r=R.range(240,560),x=r*Math.cos(a),y=r*Math.sin(a),z=R.range(24,175);const len=R.range(70,260), sag=R.range(14,45);g.tube([[x,y,z],[x*.55,y*.55,z-sag],[x*.18,y*.18,z+R.range(-10,35)],[x*.04,y*.04,z+len*.2]],.32,5);}
 await toObject(g,'Resonance Cords',{mats:[living],smooth:true});
}
// Suspended silicate motes and an extremely distant ray make the structure feel submerged.
{
 const g=new Geo();for(let i=0;i<3500;i++){const r=R.range(80,1150),u=R()*TAU,z=R.range(-320,440),s=R.range(.35,1.3);g.sphere(r*Math.cos(u),r*Math.sin(u),z,s,s,s,6,4);}await toObject(g,'Silicate Snow',{mats:[material('Mote',N=>N.out(N.emit([.13,.23,.28],.035)))]});
}
// Survey vessel, tiny against the life and city.
const vessel=D.libraries.load(root+'/deepsea/assets/vessel.blend',{objects:['vessel']}).objects[0];sc.collection.objects.link(vessel);vessel.name='Survey Sub';vessel.location=[20,-760,30];vessel.scale=[7,7,7];vessel.rotation_euler=[.04,0,.52];
const beam=light('SPOT','Survey Beam',[20,-748,32],{to:[0,-250,8],color:[1,.78,.53],energy:12000,size:16,angle:38,blend:.9,shadow:false});
const pulse=light('POINT','Carrier acknowledges',[0,0,140],{color:[.04,.4,.55],energy:140000,size:80,shadow:false,range:1800});
// Orthographic-feeling long-lens frame: back, habitation, and survey craft all read at once.
const cam=camera({from:[70,-2100,420],to:[0,0,40],lens:42,focus:1800,fstop:5.6,clip:3500});
light('AREA','Cold skin rim',[-500,-900,950],{to:[0,0,0],color:[.16,.38,.48],energy:4e5,size:500,shadow:false});
light('AREA','Deep bounce',[800,400,-80],{to:[0,0,0],color:[.28,.19,.1],energy:2.8e5,size:420,shadow:false});
grade({bloom:.24,bloomSize:.68,threshold:1.15,vignette:.38,disperse:.001,sat:.83});
sc.frame_set(1);C.view_layer.update();
await ba.session.save({path:dir+'/settlement_proof.blend'});
const out=await ba.render.frame({path:dir+'/settlement_proof.png',width:1280,height:536,samples:24});
return {objects:D.objects.length,materials:D.materials.length,stats:out.stats,validation:await ba.scene.validate({})};
