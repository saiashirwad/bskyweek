// Keep the old tide and all of the city's reflected light. Convert its value
// at each pane's half-bright point to time, so even the fast rim gets a slow rise.
import {Geo,dsl,material,toObject,rng,clamp,V} from 'core.js';
import {keys} from 'motion.js';
const {dir,gain=.013}=params;
const folder=dir+'/../6_alive/';
await ba.session.open({path:folder+'before_wave.blend'});
const sc=C.scene,glass=D.objects.get('Homes | a light in every hand').data;
const f=sc.animation_data.action.fcurve_ensure_for_datablock(sc,'["tide_of_light"]');
const samples=Array.from({length:264},(_,i)=>f.evaluate(i+1));
const T=Array.from({length:10001},(_,i)=>{
 const v=i/10000;
 let j=1;while(j<263&&samples[j]<v)j++;
 return j+(v-samples[j-1])/(samples[j]-samples[j-1]);
});
function moment(v){
 if(v<0)return 1+27*(v+.04)/.087;
 if(v>1)return Math.min(214,205+9*(v-.956)/.114);
 return T[Math.round(10000*v)];
}
const dat=new Float32Array(glass.vertices.length*4),pos=new Float32Array(glass.vertices.length*3);
glass.attributes.get('dat').data.foreach_get('color',dat);glass.vertices.foreach_get('co',pos);
const timings=new Float32Array(dat.length),R=rng(24891);
const pools=new Map();
let count=0,flickers=0,minStart=264,maxFinish=0,total=0;
for(let i=0;i<glass.vertices.length;i+=4){
 const when=dat[i*4],rate=R.range(14.6,21.4),pulse=R()<.053?R.range(.18,.45):0;
 const permanent=when<=-1;
 const onset=permanent?-64:Math.max(1,Math.min(214-rate,moment(when+.0145)-rate/2));
 for(let l=0;l<4;l++)timings.set([onset,rate,pulse,0],4*(i+l));
 if(permanent)continue;
 count++;if(pulse>0)flickers++;total+=rate;
 minStart=Math.min(minStart,onset);maxFinish=Math.max(maxFinish,onset+rate);
 const x=pos[3*i],y=pos[3*i+1],z=pos[3*i+2];
 if(z<-50)continue;
 const k=Math.floor(x/76)+' '+Math.floor(y/78);
 if(!pools.has(k))pools.set(k,{x:0,y:0,z:0,t:0,n:0});
 const p=pools.get(k);p.x+=x;p.y+=y;p.z+=z;p.t+=onset+rate*.5;p.n++;
}
glass.attributes.new({name:'rise',type:'FLOAT_COLOR',domain:'POINT'}).data.foreach_set('color',timings);
glass.update();sc['elapsed']=1.01;
keys(sc,'["elapsed"]',[[1,1],[264,264]],{ease:'LINEAR'});
const clock=N=>N.attr('elapsed','VIEW_LAYER').fac;
const nt=glass.materials[0].node_tree,N=dsl(nt);
const old=Array.from(nt.nodes).find(n=>n.type==='MAP_RANGE'&&Math.abs(n.inputs.get('From Max').default_value-.029)<.00001);
if(!old)throw Error('Missing pane ramp');
const [start,len,pulse]=N.sep(N.attr('rise').color);
const phase=N.over(N.minus(clock(N),start),len);
const ramp=N.map(phase,0,1,0,1,'SMOOTHERSTEP');
const glint=N.times(N.map(phase,0,.125,0,1,'SMOOTHSTEP'),N.map(phase,.125,.31,1,0,'SMOOTHSTEP'));
const brightness=N.plus(ramp,N.times(glint,pulse));
const connections=Array.from(old.outputs[0].links).map(l=>l.to_socket);
if(connections.length!==2)throw Error('Expected opacity and emission links '+connections.length);
for(const input of connections)nt.links.new(brightness,input);
// Short-lived suspended glow around the advancing neighbourhoods, including
// unlit water just above the roofs. Nothing remains once the wave has passed.
const air=material('Reflections | amber water',M=>{
 const d=M.dat(),time=clock(M),age=M.minus(time,d.a);
 const on=M.map(age,-15,6,0,1,'SMOOTHSTEP'),trail=M.map(age,5,54,1,0,'SMOOTHSTEP');
 const fall=M.map(time,184,214,1,0,'SMOOTHSTEP');
 const rho=M.plus(M.times(d.b,d.b),M.times(d.c,d.c));
 const haze=M.pow(M.max(0,M.minus(1,rho)),3.3);
 const ripple=M.map(M.noise(M.geom('Position'),.012,3,.61).fac,.21,.77,.79,1.13);
 const glow=M.times(M.times(on,trail),M.times(M.times(haze,d.d),M.times(ripple,fall)));
 M.out(M.adds(M.glass0(),M.emit([1,.346,.066],glow)));
},{blend:true});
const clouds=new Geo(),view=V.norm([2200,-765,1350]),side=V.norm(V.cross([0,0,1],view)),up=V.cross(view,side);
for(const p of pools.values()){
 const center=[p.x/p.n,p.y/p.n,p.z/p.n],t=p.t/p.n;
 const a=V.add(center,V.mul(view,60));a[2]+=38;
 const radius=R.range(176,235),value=gain*clamp(Math.sqrt(p.n/220),.36,1.24);
 const base=clouds.n;
 for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
  const xyz=V.add(a,V.add(V.mul(side,radius*u),V.mul(up,radius*.78*v)));
  clouds.vert(...xyz,t,u,v,value);
 }
 clouds.face(base,base+1,base+2,base+3);
}
const cloud=await toObject(clouds,'The passing warmth',{mats:[air],smooth:false});cloud.visible_shadow=false;
keys(cloud,'hide_render',[[1,0],[213,0],[214,1]],{ease:'CONSTANT'});
sc.frame_set(97);C.view_layer.update();
return {count,flickers,mean:total/count,minStart,maxFinish,neighbourhoods:pools.size,clock:sc['elapsed']};
