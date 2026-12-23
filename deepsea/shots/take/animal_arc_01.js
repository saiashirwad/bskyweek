// The shoulder is anchored to the travelling wave of the flank. Maintain
// arc length as the wrist straightens. All distances are in kingdom units.
const {sin,cos,hypot,max,min,PI}=Math;
const add=(a,b)=>a.map((x,i)=>x+b[i]), mul=(a,k)=>a.map(x=>x*k);
const unit=v=>mul(v,1/hypot(...v)),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
function spline(t,keys){
 let j=1;
 while(j<keys.length-1&&keys[j][0]<t)j++;
 const p=keys[j-1],q=keys[j],a=keys[max(j-2,0)],b=keys[min(j+1,keys.length-1)];
 const dt=q[0]-p[0],r=max(0,min(1,(t-p[0])/dt));
 return p.slice(1).map((x,i)=>{
  i++;
  const m=dt*(q[i]-a[i])/(q[0]-a[0]),n=dt*(b[i]-p[i])/(b[0]-p[0]);
  return x+(q[i]-x)*r*r*(3-2*r)+r*(1-r)*(m*(1-r)-n*r);
 });
}
export function stroke(t){
 const [x,y,z,roll]=spline(t,[
  [34,-1090,-636,-228,0.28],
  [34.5,-1110,-606,-194,0.28],
  [35,-1100,-567,-156,0.286],
  [35.5,-1060,-526,-113,0.304],
  [36,-1000,-484,-61,0.33],
  [36.5,-917,-441,-6,0.363],
  [37,-805,-399,45,0.4],
  [37.5,-679,-357,99,0.44],
  [38,-550,-317,158,0.48],
  [38.5,-430,-279,227,0.517],
  [39,-325,-242,306,0.55],
  [39.5,-236,-208,391,0.576],
  [40,-172,-182,480,.594],
  [40.5,-137,-151,562,.60],
  [41,-117,-158,575,.56],
  [41.5,-96,-156,557,0.52],
  [42,-76,-125,528,0.48],
  [42.5,-53,-71,486,0.44],
  [43,-29,-6,437,0.4],
  [43.5,2,56,386,0.36],
  [44,36,110,331,0.32],
  [44.5,75,155,269,0.28],
  [45,126,183,189,0.24],
  [45.5,188,187,89,0.2]
 ]);
 const root=[-340,-700,-48+20*(-23.3+6*cos(.023*52-((t-15.5-16.65)-5.76)*.62))];
 const chord=add([x,y,z],mul(root,-1)),span=hypot(...chord),axis=unit(chord);
 const out=[-1,-.61,.22],bow=unit(add(out,mul(axis,-dot(out,axis)))),edge=unit(cross(bow,axis));
 const len=1540;
 let lo=0,hi=PI;
 for(let i=0;i<32;i++){
  const h=.5*(lo+hi);if(sin(h)/h>span/len)lo=h;else hi=h;
 }
 const radius=span/(2*sin(hi));
 return (v,chord=0,depth=0)=>{
  const a=(2*v-1)*hi,c=cos(a),s=sin(a);
  const p=add(root,add(mul(axis,radius*(s+sin(hi))),mul(bow,radius*(c-cos(hi)))));
  const twist=roll+.23*sin(PI*v)-.09*v;
  const side=chord*cos(twist)-depth*sin(twist),thick=chord*sin(twist)+depth*cos(twist);
  return add(p,add(mul(edge,side),mul(add(mul(bow,c),mul(axis,s)),thick)));
 };
}
