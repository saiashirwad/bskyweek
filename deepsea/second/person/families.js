import {costume} from './costume.js';
import {Geo,smooth,TAU} from 'core.js';
// The source is organised by travelling party, not by a line of individuals.
// Index, number in the party, width, location of the shared lamp.
export const homes=[
 [1,.21,[0,.104,.268]],
 [1,.26,[.119,.062,.52]],
 [1,.24,[.079,-.149,.265]],
 [1,.26,[-.12,.056,.483]],
 [2,.416,[-.207,.059,.527]],
 [2,.65,[0,-.015,.265]],
 [1,.215,[0,.101,.254]],
 [1,.26,[.122,.048,.535]]
];
export function family(lod,id){
 const far=lod==='far',geo=new Geo(),labels=[],parts=[],lamp=homes[id][2];
 function member({x=0,h=1,bend=0,bare=false,free=false,tie=false,coat=0}){
  const start=geo.n,{geo:g,labels:tags}=costume(lod,{bare,free});
  while(labels.length<start)labels.push('prop');
  for(let i=0;i<g.n;i++){
    const [a,b,c]=g.p.slice(i*3,i*3+3),t=smooth(.18,.44,c),lean=t*bend;
    const u=c-.19;
    geo.vert(x+a*h,h*(b*Math.cos(lean)+u*Math.sin(lean)),h*(.19+u*Math.cos(lean)-b*Math.sin(lean)));
    labels.push(tags[i]);
  }
  for(let v of g.fv)geo.fv.push(start+v);
  for(let v of g.fs)geo.fs.push(v);
  for(let v of g.fm)geo.fm.push(v===0?coat:v);
  parts.push({start,end:geo.n,x,h});
  if(bare){
   const y=h*.21*Math.sin(bend),z=h*(.19+.21*Math.cos(bend));
   ell([x,y-.009*h,z+.012*h],[.032*h,.031*h,.028*h],9);
   if(tie){
    ell([x,y-.038*h,z+.02*h],[.019*h,.021*h,.02*h],9);
    if(!far)ell([x,y-.029*h,z+.019*h],[.014*h,.006*h,.017*h],2);
   }else{
    ell([x,y-.006*h,z+.005*h],[.036*h,.034*h,.022*h],coat);
    if(!far)ell([x,y-.009*h,z+.013*h],[.036*h,.034*h,.015*h],2);
   }
  }
 }
 function ell(p,r,mat){
  geo.mat=mat;geo.push(Geo.trs(p,[0,0,0],r));
  if(mat===4)geo.sphere(0,0,0,1,far?16:32,far?10:20);
  else geo.sphere(0,0,0,1,far?6:14,far?4:8);
  geo.pop();
 }
 function tube(pts,r,m){geo.mat=m;geo.tube(pts,Array.isArray(r)?((u,j)=>r[j]):r,far?5:9)}
 function arm(x,s,end,mat,h=1){
  const [a,b,c]=end;
  const e=[x+s*.085*h,.016*h,.24*h+(c-.24*h)*.24];
  tube([[x+s*.054*h,0,.31*h],e,[.25*e[0]+.75*a,.25*e[1]+.75*b,.25*e[2]+.75*c],end],[.033*h,.031*h,.026*h,.014*h],mat);
  ell(end,[.014*h,.015*h,.02*h],1);
 }
 function staff(x,s,m){
  const [a,b,c]=lamp;
  arm(x,s,[a,b,.277],m);
  tube([[a-.029*s,b,.084],[a,b,.28],[a,b,c-.025]],[.005,.005,.007],8);
  ell([a,b,c-.035],[.024,.024,.012],2);
 }
 function pack(x,z){
  ell([x,-.078,z],[.068,.049,.074],8);
  tube([[x-.066,-.088,z+.052],[x+.066,-.088,z+.052]],.027,2);
  if(!far)for(const s of [-1,1]){
   tube([[x+.035*s,.048,z-.01],[x+.043*s,0,z+.085],[x+.036*s,-.09,z+.079],[x+.036*s,-.122,z-.03],[x+.036*s,-.072,z-.068]],.005,3);
  }
 }
 if(id===0)member({coat:0});
 if(id===1||id===7){
  const m=id===1?5:7;
  member({bare:id===1,tie:true,free:true,coat:m,h:id===1?1.014:1.048});
  arm(0,-1,[-.09,.02,.175],m);staff(0,1,m);
  if(id===7)pack(0,.285);
 }
 if(id===2){
  member({h:.936,bend:.42,bare:true,free:true,coat:6});
  pack(0,.236);
  tube([[0,-.095,.30],[.074,-.149,.309],[.079,-.149,.265]],.004,2);
  arm(0,-1,[-.092,.099,.183],6);arm(0,1,[.071,.087,.24],6);
  tube([[-.092,.134,.001],[-.092,.099,.195],[-.084,.093,.213]],.006,8);
 }
 if(id===3){
  member({h:.956,coat:7,free:true,bare:true,tie:true});
  arm(0,1,[.056,.07,.252],7);
  staff(0,-1,7);
 }
 if(id===4){
  member({x:-.083,coat:6,free:true});staff(-.083,-1,6);
  member({x:.136,h:.62,bare:true,tie:true,coat:5,free:true});
  arm(-.083,1,[.041,.012,.188],6);arm(.136,-1,[.041,.012,.188],5,.62);
  arm(.136,1,[.19,.017,.105],5,.62);
 }
 if(id===5){
  for(const s of [-1,1]){
   const m=s===1?0:7;
   member({x:.215*s,h:s===1?.965:1.027,free:true,bare:s===1,tie:true,coat:m,bend:.106});
   arm(.215*s,-s,[.108*s,-.006,.183],m);
   arm(.215*s,s,[.31*s,.04,.188],m);
  }
  geo.mat=8;geo.box(0,-.005,.154,.173,.131,.12,{taper:1.17});
  tube([[-.134,0,.183],[.134,0,.183]],.008,3);
  ell([0,0,.214],[.097,.074,.026],2);
  if(!far)for(let i=0;i<5;i++)ell([0,-.005,.112+.018*i],[.088+i*.002,.067+i*.002,.006],2);
 }
 if(id===6)member({bare:true,tie:true,coat:5,h:.948});
 ell(lamp,[.04,.04,.04],4);
 while(labels.length<geo.n)labels.push('prop');
 // Per-vertex return from the family's lamp. Directional lighting on
 // the neighbouring cloth is added with moving point sources in crowd.js.
 for(let i=0;i<geo.n;i++){
  const [x,y,z]=geo.p.slice(i*3,i*3+3);
  geo.dat[4*i]=Math.pow(.051/Math.max(.052,Math.hypot(x-lamp[0],y-lamp[1],z-lamp[2])),2.4);
  geo.dat[4*i+1]=smooth(.12,.34,z);
 }
 return {geo,labels,parts};
}
