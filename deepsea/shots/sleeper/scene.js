import {shrine} from './shrine.js';
import {TAU,V,clamp,lerp,smooth,rng,fbm,Geo,toObject,material,scatter,library,pad} from './core.js';
import {water,setup,camera,light,haze,snow,shafts,grade,beam} from './sea.js';
import {stone,arcadeMat,bay,tower,column,stair,rock} from './ruins.js';
import {fishLibrary,reefLibrary,growthMat} from './life.js';
import {keys,travel,swimFish,driftSnow,swayPlants} from './motion.js';
import {Vector,Matrix} from 'mathutils';
const {root,dir,samples=12}=params;
await ba.session.reset({width:1920,height:1080,fps:24});
setup({fps:24,samples,gi:false,volEnd:220});
const sc=C.scene;sc.frame_end=336;
const rad=Math.PI/180,rot=(d,a)=>Matrix.Rotation(d*rad,4,a);
const base=[27,162,37],M=Matrix.Translation(Vector(base)).matmul(rot(153,'Z')).matmul(rot(24,'X')).matmul(rot(-13,'Y')).matmul(Matrix.Diagonal(Vector([50,50,50,1])));
const at=p=>M.matmul(Vector(p)).toArray(),forward=V.norm(V.sub(at([0,1,0]),base));
const append=(asset,names)=>D.libraries.load(root+'/assets/'+asset+'.blend',{objects:names}).objects.map(o=>{sc.collection.objects.link(o);return o});
const names=D.libraries.load(root+'/assets/sleeper.blend').objects.filter(x=>x.startsWith('sleeper'));
const pieces=append('sleeper',names),head=D.objects.get('sleeper'),halo=D.objects.get('sleeper_halo'),lid=D.objects.get('sleeper_lid'),eye=D.objects.get('sleeper_eye');
// Keep the artist's hinge and the right-hand eye in front of the camera.
const rig=D.objects.new('Sovereign | local X reflected',null);sc.collection.objects.link(rig);
rig.matrix_world=M.matmul(Matrix.Diagonal(Vector([-1,1,1,1])));
for(const o of pieces)o.parent=rig;
const hinge=lid.location.toArray();
lid.rotation_mode='AXIS_ANGLE';lid.rotation_axis_angle=[0,...V.norm([1,-.63,.21])];
keys(lid,'rotation_axis_angle',[[1,0],[191,0],[193,.008],[198,0],[230,0],[232,.011],[237,0],[262,0],[265,.016],[269,0],[287,0],[291,.032],[295,.006],[297,.016],[300,0],[304,.012],[309,.055],[318,.204],[330,.362],[336,.39]],{index:0});
const sub=append('vessel',['vessel'])[0];
C.view_layer.update();
const pick=(x,z)=>{const xy=[-x,2,z],dir=Vector([0,-1,0]);
 const [hit,lp]=lid.ray_cast(Vector(V.sub(xy,hinge)),dir), [ok,hp]=head.ray_cast(Vector(xy),dir);
 const q=hit?V.add(lp.toArray(),hinge):hp.toArray();return at([-q[0],q[1],q[2]])};
const line=u=>-.06+.042*u*u+.035*u+.008*u*u*u;
const anchor=pick(-.301,-.04),lip=pick(0,-.68);
if(params.probe)return {geo:[...pieces,sub].map(o=>[o.name,o.data.vertices.length,o.dimensions.toArray(),o.data.materials.keys()]),forward,anchor,lip,points:[-1,-.5,0,.5,1].map(u=>pick(-.301-u*.194,line(u))),more:[[-.3,-.25],[0,-.35],[0,-.55],[0,-.6],[0,-.72],[0,-.8],[0,-.9],[-.42,-.64],[-.28,.2],[0,.5]].map(a=>[a,pick(...a)])};
const cold=[.42,.8,.95],warm=[1,.86,.66],gold=[1,.62,.26],R=rng(384);
const mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
const prop=(name,pairs)=>{sc[name]=.5;keys(sc,'["'+name+'"]',pairs)};
const anim=(o,path,fn)=>travel(o,1,336,(t,f)=>fn(f,t),{path,step:2});
const move=(o,fn)=>anim(o,'location',fn);
const track=(o,fn,axis='-Z')=>anim(o,'rotation_euler',(f,t)=>Vector(fn(f,t)).to_track_quat(axis,axis==='-Z'?'Y':'Z').to_euler().toArray());
const pulse=[[1,0],[169,0],[181,.03],[193,.47],[210,.10],[231,.73],[248,.21],[265,.9],[279,.44],[291,1],[300,.68],[310,.78],[336,1.1]];
const dawn=[[1,0],[300,0],[305,.016],[313,.18],[324,.73],[336,1]];
prop('heart',pulse);prop('open',dawn);prop('reach',[[1,-.08],[169,-.08],[193,.125],[213,.154],[231,.26],[250,.29],[265,.39],[291,.5],[336,.57]]);
const fpos=(f,t)=>{const k=t*t*(1.35-.35*t);return [lerp(-5,20,k),lerp(-38,88,.52*t+.48*k),lerp(3.8,38,k)]};
const target=(f,t)=>mix([3,131,36],[24.8,127,45.8],smooth(0,.73,t));
const cam=camera({from:fpos(1,0),to:target(1,0),lens:26.5,clip:900});
move(cam,fpos);track(cam,(f,t)=>V.sub(target(f,t),fpos(f,t)));
const station=f=>V.add(mix([7,96,27],[19.3,112.8,43.9],smooth(-35,215,f)),[.25*Math.sin(f*.019),-.8*smooth(274,336,f),.19*Math.sin(f*.033)+.6*smooth(295,336,f)]);
const aim=f=>mix(mix([3,102,7],[3,122,22],smooth(-21,81,f)),anchor,smooth(64,171,f));
const toward=f=>V.norm(V.sub(aim(f),station(f)));
move(sub,station);track(sub,toward,'Y');
const axis=V.norm(V.sub(fpos(336,1),anchor));
water({low:[.0006,.0015,.0021],low2:[.001,.004,.006],mid:[.003,.017,.025],high:[.006,.032,.048],top:[.01,.042,.056],
 density:.0073,start:10,ambient:.43,murk:[.58,1.22],eye:fpos(1,0),
 glows:[{dir:[-.55,.8,.76],color:[.011,.055,.062],power:10}],
 lamps:[{pos:[60,237,105],color:[.19,.69,.85],k:1.44,soft:55},{pos:anchor,color:gold,k:.056,soft:4,prop:'open'}]});
['eye_x','eye_y','eye_z'].forEach((name,i)=>prop(name,Array.from({length:68},(_,j)=>[5*j+1,fpos(5*j+1,j/67)[i]])));
const seams=(off)=>(N,sh,{d,fine})=>{
 const q=N.vmath('ADD',N.coord('Object'),off),[x,y,z]=N.sep(q),dist=N.vmath('LENGTH',N.comb(N.times(N.minus(x,.301),.74),0,N.plus(z,.057)));
 const a=k=>N.attr(k,'VIEW_LAYER').fac,gate=N.map(N.minus(a('reach'),dist),-.035,.025);
 const heat=N.times(N.times(gate,a('heart')),N.map(fine,.32,.65,.42,1.5)),core=N.pow(N.max(d.d,0),2.3);
 const wall=N.times(N.pow(N.max(d.d,0),.68),N.map(d.a,.95,.18,.08,1.26));
 return N.adds(sh,N.emit(N.mixc(core,[1,.28,.055],gold),N.times(heat,N.plus(wall,N.times(4.8,core)))));
};
const limestone={world:true,scale:.39,pale:[.36,.41,.39],dark:[.063,.085,.088],crustAmt:.29,siltAmt:.54,spark:0};
const faceMat=stone('Alabaster | basalt dust',{...limestone,carved:true,extra:seams([0,0,0])});
const shellMat=stone('Salt | fluted shell',{...limestone,scale:.23,carved:true});
const assign=(o,m)=>{o.data.materials.clear();o.data.materials.append(m)};
assign(lid,stone('Hinge | salt',{...limestone,carved:true,extra:seams(hinge)}));
assign(eye,material('Coronal iris | obsidian',N=>{
 const d=N.dat(),shine=N.attr('open','VIEW_LAYER').fac;
 const glow=N.times(N.map(shine,0,.88,1.2,19),N.pow(N.max(d.d,0),.88));
 N.out(N.fog(N.adds(N.bsdf({'Base Color':[.004,.008,.012],Roughness:.29,Metallic:.22}),N.emit(N.mixc(d.d,[1,.36,.06],gold),glow))));
}));
assign(head,faceMat);assign(halo,shellMat);
const sand=stone('Silt | lee of the cheek',{world:true,scale:.7,silt:[.16,.19,.17],crustAmt:.05,spark:0});
const block=stone('Weathered ashlar',{...limestone,scale:1.2});
const bed=(x,y)=>{
 let a=(x+9)*.026,b=(y-127)*.024,n=fbm(x*.035,y*.035,1,4);
 const bank=14*Math.exp(-(.25*a*a+b*b))+12*Math.exp(-(((x-48)/36)**2+((y-128)/30)**2))+5*Math.exp(-(((x+38)/23)**2+((y-118)/24)**2));
 const swell=.5+.5*Math.cos(.19*x+.1*y+4*fbm(.018*x,.018*y,3,3)),slope=1+2.7*smooth(8,48,Math.abs(x));
 return bank+slope*swell+2.06*n+.071*Math.sin(5.5*y+1.8*x+6*fbm(.14*x,.13*y,4,3))+.026*fbm(x*1.8,y*1.8,8,3);
};
{
const g=new Geo();
g.surf(550,690,(u,v)=>{let a=(u-.5)*2.15,r=4*Math.pow(105,v),x=-5+r*Math.sin(a),y=-41+r*Math.cos(a);return [x,y,bed(x,y)]},{flip:false});
await toObject(g,'Tidal basin',{mats:[sand]});
}
await shrine({bed,block,anchor,cold,limestone});
const lamp=light('SPOT','Searchlight',station(1),{color:warm,energy:46000,angle:61,blend:.84,size:.54,vol:.28});
move(lamp,f=>V.add(station(f),V.mul(toward(f),1.25)));track(lamp,toward);
keys(lamp.data,'energy',[[1,6800],[45,38000],[77,134000],[124,77000],[167,45500],[297,45500],[336,15500]]);
const beamOb=await beam('Diving lamps',[0,.9,.09],[0,1,0],{len:12,r0:.42,r1:4,color:warm,strength:.28,soft:2,fall:1.42,parent:sub});
light('SPOT','Ice | crest',[-30,89,195],{to:[12,132,64],color:cold,energy:1160000,angle:39,size:10,blend:1,vol:.08});
light('SPOT','Ice | far side',[54,233,205],{to:[20,181,90],color:cold,energy:3980000,angle:84,size:11,blend:.87,vol:.12});
light('SUN','Penumbra',[0,0,0],{color:cold,energy:.085,size:.38,vol:0}).rotation_euler=[-.52,-.72,0];
const spill=(name,p,size,energy,pairs,range,shadow=false)=>{let l=light('POINT',name,p,{energy:0,size,color:gold,shadow,vol:.32,range});keys(l.data,'energy',pairs.map(([f,v])=>[f,v*energy]));return l};
spill('Beneath the lid',V.add(anchor,[0,-2,-1]),2.7,560,pulse,13);
for(let u of [-.6,-.3,0,.3,.6])spill('Aperture '+u,V.add(pick(-.301-u*.194,line(u)),[0,-1.9,.55]),1.45,1230,dawn,24);
sc.eevee.volumetric_tile_size='8';sc.eevee.volumetric_samples=48;
await haze([0,92,50],[410,304,143],.0015,[.58,.86,.96],.42);
grade({bloom:.38,bloomSize:.66,threshold:.67,vignette:.49,disperse:0,sat:1.03});
for(const [f,v] of [[1,-5.3],[40,-3.5],[72,-.36],[105,0],[336,0]]){sc.view_settings.exposure=v;sc.view_settings.keyframe_insert('exposure',{frame:f})}
sc.frame_set(170);
if(params.save)await ba.session.save({path:dir+'/scene.blend'});
const check=[];
for(const f of params.frames??[72,170,330]){
 sc.frame_set(f);
 const out=await ba.render.frame({path:dir+'/look_'+String(params.n+check.length).padStart(2,'0')+'.png',width:params.w??800,height:(params.w??800)*9/16,samples:params.s??5});
 check.push([f,out.stats.mean_luma,out.render_ms]);
}
return {names,check,anchor,hinge,lip};
