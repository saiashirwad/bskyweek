import {Geo,V,rng,TAU,noise3,smooth} from 'core.js';
const {sin,cos,abs,tanh,pow,sqrt,exp,PI}=Math;
const sample=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
// Four foliations of a deformed Hopf fibration. They pass through one another without sharing an orbit.
export function returnRecord(g,close){
 let rand=rng(3213);
 g.push(Geo.trs([0,0,0],[.35,-.83,.14],.95));
 for(let k=0;k<4;k++){
   let anchor=k*1.42;
   function fibre(u,s,d=0){
      let phi=u*TAU,theta=anchor+s*.39;
      let eta=.66+.43*sin(2.35*theta+.48)+d;
      let b=phi+theta,a=cos(eta),h=sin(eta);
      let w=1-.717*h*sin(b),r=.416/w;
      let x=r*a*cos(phi), y=r*h*cos(b), z=r*a*sin(phi);
      let e=noise3(4*x,4*y,4*z)*.026;
      return [x+e,y-.12*sin(4*z),z+.13*sin(3*x)+e];
   }
   let count=close?92:18;
   for(let j=0;j<count;j++){
      let s=j/(count-1)*2-1;
      let d=rand.gauss()*.002,phase=rand(),len=rand.range(.13,1);
      let main=j%28===0;
      g.mat=main?0:j%3===0?1:2;
      let pts=sample(close?162:46,u=>fibre(phase+u*(main?1:len),s,d));
      let radius=(main?.00172:rand.range(.00039,.00138))*(close?1:3.2);
      g.tube(pts,u=>radius*(.06+.94*sqrt(sin(PI*u)))*(.83+.16*sin(u*27+phase)),close?5:3);
      if(close)for(let i=0;i<26;i++){
         let p=fibre(rand(),s+rand.gauss()*.032,d+rand.gauss()*.033);
         g.mat=i%4?2:0;
         g.sphere(...p,rand.range(.00075,.0034)*(i%6?1:1.34),5,3);
      }
   }
   if(close) for(let j=0;j<82;j++){
      let u=j/82+.002*rand.gauss();
      g.mat=j%7?2:1;
      g.tube(sample(24,v=>fibre(u+.09*sin(v*3),v*2-1)),v=>.00068*(.4+.6*sin(v*PI)),3);
   }
 }
 g.pop();
 g.mat=0;g.sphere(.015,0,0,.037,32,18);
}
// Twenty dormant records. Near ones retain bundles and transverse filaments.
export const names=['Trefoil','Cinquefoil','Solomon link','Figure eight','Torus 5,3','Hopf pair','Seifert cable','Dipole','Enneper','Catenoid','Helicoid','Scherk','Costa necks','Dini swirl','Harmonic front','Period doubling','Bifurcation','Spreading fracture','Dendritic front','Inward lightning'];
export function record(g,k,hi){
 let rand=rng(822+k);
 if(k>=16){
    const fork=(p,d,r,n)=>{
      let q=V.add(p,V.mul(d,r)),m=V.add(V.mul(V.add(p,q),.5),V.mul([rand.gauss(),rand.gauss(),rand.gauss()],r*.085));
      g.tube([p,m,q],r*(hi?.064:.102),hi?5:3);
      if(n>0)for(let i=0;i<2+(k===18&&n%2);i++){
        let b=(k-15)*.36;
        let f=V.norm(V.add(d,V.mul([rand.gauss(),rand.gauss(),rand.gauss()],b)));
        fork(q,f,r*.68,n-1);
      }
    };
    for(let i=0;i<5;i++)fork([0,0,0],[cos(i*1.257),rand.range(-.38,.38),sin(i*1.257)],.226,hi?6:2);
    return;
 }
 function wire(u,v){
   let a=u*TAU,t=v*2-1;
   if(k<7){
     let p=[2,2,2,2,3,1,3][k],q=[3,5,4,3,5,2,7][k],b=a*q+v*.75;
     let r=.382+.162*cos(b)+t*.065;
     if(k===3)return [r*cos(2*a),.24*sin(4*a+v*.4),r*sin(2*a)];
     if(k===5)return v<.5?[r*cos(a)-.17,r*sin(a),t*.15]:[.17+r*sin(a),t*.15,r*cos(a)];
     return [r*cos(a*p),.232*sin(b)+t*.056,r*sin(a*p)]
   }
   if(k===7){let b=TAU*v,r=.69*sin(a)**2;return [r*sin(a)*cos(b),r*sin(a)*sin(b),r*cos(a)]}
   if(k===8){let x=t*1.21,y=(2*u-1)*1.21;return [.24*(x-x**3/3+x*y*y),.24*(x*x-y*y),.24*(y-y**3/3+y*x*x)]}
   if(k===9)return [.18*Math.cosh(1.62*t)*cos(a),.18*Math.cosh(1.62*t)*sin(a),.52*t];
   if(k===10)return [.46*t*cos(2*a),.46*t*sin(2*a),.82*(u-.5)];
   if(k===11){let x=1.44*t,y=2.88*(u-.5);return [.305*x,.305*y,.23*Math.log(cos(y)/cos(x))]}
   if(k===12){let r=.39+.119*sin(a*3+t);return [r*sin(a),r*cos(a),.18*t+.25*cos(a*3-t)]}
   if(k===13){let r=.57*(1-u)*sin(v*1.45);return [r*sin(a*2),r*cos(a*2),u-.57+.21*v]}
   let r=.43+.118*sin(a*(k-10)+3*t)*cos(7*t);
   return [cos(a)*r*cos(t),sin(a)*r*cos(t),r*sin(t)]
 }
 const n=hi?38:k<7?4:9;
 for(let i=0;i<n;i++){
    let v=i/(n-1);g.tube(sample(hi?128:34,u=>wire(u,v)),hi?(i%7?.00175:.0057):.016,hi?5:3);
 }
 if(hi)for(let j=0;j<64;j++)g.tube(sample(19,v=>wire(j/64,v)),.00134,3);
}
