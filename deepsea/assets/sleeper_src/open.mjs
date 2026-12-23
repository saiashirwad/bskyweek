// The Sleeper. Build the finished stone from deepsea/ with
// node assets/sleeper_src/open.mjs 1 1
// zsh run.sh astra_face assets/sleeper_src/clay.js sleeper_clay_final '"halo":true,"save":true,"view":1'
// ba --session astra_face session.shutdown
// For faster studies use a quality of .45, use 0 for the second argument to omit wear.
// Dense parametric carving, with much more stone allocated to the eyelids than the back.
// Horizontal courses are closed, bottom and crown capped, so even the hood is part of one solid.
import fs from 'node:fs';
import {noise3 as N, fbm, rng, smooth as S, clamp as C, lerp as L} from '../../lib/sleeper_face.js';
const {PI,abs:A,cos,sin,sqrt,exp,pow,atan2,hypot,min,max,floor,round}=Math;
const G=(x,w=1)=>exp(-x*x/(w*w)), sq=x=>x*x, fract=x=>x-floor(x), tau=2*PI;
const quality=+process.argv[2]||.4, age=+(process.argv[3]??0);
const samples=n=>round(n*quality/4)*4;
function curve(x, pts, i=1) {
  const n=pts.length-1;
  if(x<=pts[0][0])return pts[0][i];
  for(let j=1;j<=n;j++) if(x<pts[j][0]){
    const a=pts[j-1],b=pts[j],p=pts[max(0,j-2)],q=pts[min(n,j+1)],u=(x-a[0])/(b[0]-a[0]);
    const m=(b[i]-p[i])/(b[0]-p[0]),k=(q[i]-a[i])/(q[0]-a[0]);
    return L(a[i],b[i],u*u*(3-2*u))+(b[0]-a[0])*u*(1-u)*L(m,-k,u);
  }
  return pts[n][i];
}
// z, temple radius, face projection, depth to ear, hood radius, leading edge, rear radius.
const planes=[
  [-1.45,.385,.318,.42,1.17,.55,.89],[-1.21,.352,.292,.43,.995,.49,.87],
  [-1.064,.35,.307,.45,.923,.44,.86],[-1.029,.353,.448,.534,.904,.424,.86],
  [-.995,.356,.573,.636,.896,.41,.855],[-.955,.366,.645,.676,.882,.4,.85],
  [-.89,.401,.673,.69,.864,.384,.855],[-.8,.457,.656,.69,.85,.37,.86],
  [-.7,.498,.663,.69,.84,.36,.88],[-.58,.533,.681,.69,.825,.36,.9],
  [-.42,.57,.684,.69,.818,.378,.93],[-.215,.622,.678,.68,.827,.409,.96],
  [-.05,.628,.676,.68,.84,.445,.985],[.13,.62,.703,.68,.85,.493,.998],
  [.34,.646,.722,.69,.851,.599,.99],[.58,.648,.718,.705,.83,.709,.94],
  [.74,.628,.697,.73,.802,.757,.884],[.92,.53,.611,.68,.707,.69,.748],
  [1.09,.43,.44,.5,.499,.481,.541],[1.19,.25,.235,.31,.28,.241,.346],[1.23,.014,.013,.016,.016,.013,.016]
];
const nose=[ // ridge, bridge width and half-projection
  [-.461,0,.033],[-.443,.022,.036],[-.423,.112,.046],[-.405,.189,.06],[-.375,.222,.073],[-.34,.226,.076],[-.295,.212,.074],[-.21,.185,.074],[-.08,.145,.074],[.035,.111,.078],[.126,.078,.09],[.23,.043,.108],[.36,0,.116],[.43,0,.11]
];
function features(a,z,u,side){
  let y=0;
  // temples, buccal hollow, high sweeping zygomatic plane
  y+=.055*G(a-.414,.165)*G(z+.194-.28*(a-.33),.147)
      -.031*G(a-.385,.115)*G(z+.50,.152)
      +.032*G(a,.265)*G(z+.544,.221)
      -.015*G(a-.256,.068)*G(z+.418,.136)
      +.011*G(a,.19)*G(z+.879,.1);
  if(z>-.29&&z<.48){
    const t=(a-.301)/.194, w=A(t), b=.215-.087*sq((a-.288)/.268)+.018*t;
    const lid=-.058+.042*t*t+.035*t+.008*t*t*t, v=z-lid;
    const inner=S(.048,.17,a), brow=S(.026,.154,a)*S(.58,.405,a);
    y-=.099*G(a-.271,.222)*G(z-.043-.041*t,.145);
    y+=brow*(.048*G(z-b,.074)+.012*G(z-b+.005,.022));
    y-=.012*brow*G(z-b+.057,.038);
    y+=.022*G(a-.314,.23)*G(z+.134-.026*t,.074);
    // Rounded upper lid, planed down at its root. Outer canthus runs into a carved wing.
    const envelope=G(t,.89), top=.114-.063*t*t+.027*t, rim=S(-1.04,-.79,t)*S(1.29,.83,t);
    y+=.093*envelope*G(z-.005-.038*t,.119);
    y+=inner*S(1.17,.77,w)*(.022*S(-.012,.012,v)*S(top+.025,top-.016,z)-.012*G(z-top,.013)+.011*G(z-top-.027,.026));
    y+=rim*((.015+.00165*cos(t*83+5*t*t-47*v+1.5*sin(t*13)))*G(v-.013,.012)+.008*G(v+.024,.018)-.018*G(v+.002,.0056));
    if(side>0){
      const ridge=t*83+5*t*t-47*v+1.5*sin(t*13);
      y+=rim*(.0031*G(v-.009,.0038)-.0037*pow(.5-.5*cos(ridge),4)*G(v-.016,.013)
        -.0017*G(v-.026,.0034)+.001*G(v+.011,.0023));
    }
    y-=.006*rim*G(v+.066,.016);
  }
  if(z<.36&&z>-.49&&a<.38){
    const base=curve(z,nose),w=curve(z,nose,2);
    y+=base/(1+pow(a/w,2.68)) * S(.38,.24,a);
    y+=.048*G(hypot(a,.031)-.061,.079)*G(z+.293,.138)*S(-.49,-.422,z);
    // alar wings, nostril and columella
    const r=hypot((a-.104)/.059,(z+.37-.13*(a-.105))/.06);
    y+=.093*G(r,.91)-.012*G(r-1.1,.19)*S(.064,.13,a);
    y-=.066*G(a-.077,.031)*G(z+.409-.32*(a-.07),.015);
    y+=.029*G(a,.027)*G(z+.428,.026);
  }
  if(z<-.4&&z>-.876&&a<.36){
    const t=a/.236,v=z+.609, h=-.012*G(t,.21)+.006*G(t-.34,.26)-.018*t*t;
    const U=.064*(1-t*t)-.015*G(t,.142)+.007*G(t-.262,.18),B=-.084+.069*t*t;
    const f=S(1.035,.53,t),d=v-h;
    y+=(.009*G(a-.041+(.54+z)*.12,.022)-.007*G(a,.025))*S(.045,.082,v)*S(.189,.15,v);
    y+=f*(.038*G(v-.026,.055)*S(U+.016,U-.006,v)*S(-.009,.006,d)+.008*G(v-U+.006,.013)
         +.05*G(v+.038,.05)*S(B-.021,B+.009,v)*S(.011,-.015,d));
    y-=.026*S(1.065,.82,t)*G(d,.0068)+.017*G(t-.978,.10)*G(d,.024)+.023*G(t,.596)*G(v+.116,.035);
  }
  if(u>.47&&z<-.21&&z>-.98)for(let i=0;i<4;i++){
    const t=(z+.588-i*.028)/(.144+.018*i),d=u-(.808+.095*i+.175*t+.044*t*t);
    y+=S(1,.56,A(t))*(.015*G(d+.04,.038)-.042*G(d,.023));
  }
  return y;
}
// The kingdom inscribes concentric, partly open rings interrupted by staffs and pearls.
function script(u,v) {
  if(A(v)>.55)return 0;
  const i=floor(u),x=fract(u)-.5,r=hypot(x,v),ph=atan2(x,v);
  const h=fract(sin(i*457.7)*941.071),g=fract(sin(i*171.2)*751.88),k=fract(sin(i*118.67)*367.2);
  const gap=S(.89,.56,cos(ph-h*6.28)), line=(d,w=.038)=>G(d,w);
  let c=line(r-.364)*gap;
  if(h<.74)c=max(c,line(r-.192,.033)*S(.99,.7,cos(ph+g*6.28)));
  if(k<.56)c=max(c,line(x-.151*(g-.5),.031)*S(.46,.403,A(v))*S(-.24,.04,v));
  if(g<.32)c=max(c,line(v-.09,.031)*S(.46,.39,A(x)));
  if(g>.4)c=max(c,line(r,.07));
  return c;
}
// Fan-shaped lotus reliefs grow from the upper rail, tallest over the brow.
function diadem(a,b){
  const index=round(a*26/tau),u=a*26/tau-index,k=A(index),x=u*.21,v=b-.117;
  const H=.156+.086*G(k,3.2)+.013*cos(PI*k);
  const d=hypot(x/.103,v/H),thin=S(1.065,.94,d)*S(-.012,.023,v);
  const t=atan2(x,v),rib=pow(.5+.5*cos(23*t),.62);
  const ornament=.047+.032*(1-d*d)+.025*rib*S(.012,.11,v)+.019*G(d-.88,.055);
  return thin*ornament+.011*G(d-1.062,.049)*S(.005,.03,v)+.014*G(b-.132,.013);
}
function jewel(x,z){
  const v=z-.466,r=hypot(x,v),a=atan2(x,v),c=pow(.5+.5*cos(39*a),.4),h=.288+.019*c-.075*pow(A(a)/1.27,2);
  const shell=S(1.31,1.23,A(a))*S(h+.013,h-.006,r)*S(0,.045,r);
  const ribs=.019*c*S(.018,.162,r)+.012*G(r-h+.028,.008)+.005*G(r-h+.044,.005);
  const bead=.074*sqrt(max(0,1-sq(r/.071)))+.029*G(r-.076,.01)+.019*G(r-.098,.008);
  const rail=.044*G(r-.106,.008)*S(.01,-.08,v);
  return max(bead+rail+(.094*G(r,.12)),shell*(.082+.056*(1-sq(r/.33))+ribs));
}
// Hand-directed fault lines split into stepped subsidiary fractures. Keep the mouth intact.
const bins=Array.from({length:1024},()=>[]),RAND=rng(413);
function fault(route,intensity=1,width=1){
  const bin=x=>floor((x+1)*16);
  let [x,z]=route[0];
  for(let i=1;i<route.length;i++){
    const [X,Z]=route[i],ux=X-x,uz=Z-z,len=hypot(ux,uz),n=max(1,round(len/.014));
    const x0=x,z0=z;
    for(let j=1;j<=n;j++){
      const a=(j-.39+.78*RAND())/n,rough=(RAND()-.5)*.013;
      const xx=j===n?X:x0+a*ux-uz*rough/len,zz=j===n?Z:z0+a*uz+ux*rough/len;
      const seg=[x,z,xx-x,zz-z,(1-.88*sq((i-1+j/n)/ (route.length-1)))*intensity,width*(.82+.31*RAND())];
      for(let v=bin(min(z,zz)-.024);v<=bin(max(z,zz)+.024);v++)for(let u=bin(min(x,xx)-.024);u<=bin(max(x,xx)+.024);u++)bins[32*v+u]?.push(seg);
      x=xx;z=zz;
    }
  }
}
fault([[.347,-.047],[.354,-.115],[.32,-.168],[.325,-.225],[.386,-.295],[.394,-.341],[.465,-.391],[.477,-.448],[.529,-.488]]);
fault([[.325,-.225],[.27,-.256],[.232,-.245],[.187,-.278],[.158,-.267]],.7,.62);
fault([[.394,-.341],[.381,-.39],[.409,-.426],[.392,-.521],[.329,-.595]],.57,.57);
fault([[.32,-.168],[.396,-.184],[.425,-.168],[.478,-.196]],.74,.62);
fault([[.354,-.115],[.407,-.103],[.426,-.125]],.72,.5);
fault([[.207,-.058],[.209,-.013],[.181,.041],[.196,.091],[.161,.162],[.19,.215],[.169,.304],[.104,.357],[.089,.405],[.012,.479]],.97,.86);
fault([[.19,.215],[.267,.229],[.312,.278],[.396,.269],[.446,.316]],.71,.72);
fault([[.181,.041],[.253,.053],[.295,.104],[.346,.105]],.68,.5);
fault([[.491,.019],[.47,.082],[.532,.175],[.515,.227]],.78,.71);
fault([[-.378,-.04],[-.396,-.098],[-.361,-.155],[-.394,-.208],[-.453,-.242],[-.465,-.335],[-.516,-.397]],1,.93);
fault([[-.361,-.155],[-.317,-.186],[-.298,-.224],[-.234,-.25]],.53,.55);
fault([[-.332,-.048],[-.315,-.013],[-.322,.06],[-.296,.113],[-.31,.18],[-.285,.234],[-.208,.28],[-.22,.366],[-.174,.455]],.93,.81);
fault([[-.31,.18],[-.369,.221],[-.44,.22],[-.481,.256]],.56,.63);
fault([[-.196,-.058],[-.213,-.126],[-.196,-.169],[-.212,-.217]],.87,.68);
function stone(x,y,z,p,a0,fade){
  if(!age)return [x,y,z,0];
  const u=A(p),s=sin(p),c=cos(p),a=A(x);
  const skin=S(1.48,1.18,u)*S(.52,.399,z),atten=1-.63*skin;
  const n=N(x*6.4,y*6.4,z*6.4),peel=N(19*x,19*y,19*z),grain=N(53*x,53*y,53*z);
  const edge=S(-1.45,-1.33,z)*S(1.22,1.056,z);
  let cut=0,m=0;
  // Strata of dressed blocks, with the crown and bottom edge crossing the bedding planes.
  const Z=z+.0018*peel+.001*grain+.003*x;
  const hz=min(A(Z+.79),A(Z+.303),A(Z-.303),A(Z-.821)),slice=(Z<-.79?0:Z<-.303?1:Z<.303?2:Z<.821?3:4);
  const vz=A(fract(p*6/tau+[.301,.029,-.287,.289,.39][slice]+.012*peel+.003*grain+.081*z)-.5);
  const joint=min(hz,.65*vz);
  cut+=(.008+.004*n)*G(joint,.004)+.003*G(joint,.012);
  cut+=.013*S(.33,.74,peel+.26*grain)*G(joint,.027);
  if(u<1.23&&A(z)<.74){
    const segs=bins[32*floor((z+1)*16)+floor((x+1)*16)];
    let d=1,w=1,heat=0;
    for(let i=0;i<segs.length;i++){
      const b=segs[i],dx=x-b[0]+grain*.0013,dy=z-b[1]+peel*.0015,t=C((dx*b[2]+dy*b[3])/(b[2]**2+b[3]**2)),dist=sq(dx-t*b[2])+sq(dy-t*b[3]);
      if(dist<d){d=dist;w=b[5];heat=b[4];}
    }
    d=sqrt(d);
    if(d<.024){
      m=heat*S(.009*w,.0013,d)*S(1.23,.96,u)*S(.465,.386,z);
      cut+=(.014*w*G(d,.0043*w)+.005*G(d,.009*w)+.009*S(.22,.68,peel+grain*.3)*G(d,.018))*S(.024,.011,d)*S(1.23,.98,u)*S(.475,.418,z);
    }
    const t=(a-.301)/.194,v=z+.058-.042*t*t-.035*t-.008*t*t*t;
    m=max(m,S(.0065,.0008,A(v+.002))*S(1.18,.74,A(t)));
    // Spalls, where shallow shelves have lifted from the cheek and temple.
    const flake=min(hypot((x-.438)/.054,(z+.345-.4*(x-.438))/.034),hypot((x+.333)/.061,(z-.303+.33*(x+.333))/.025));
    cut+=.015*S(1.08,.723,flake+.29*peel+.18*grain);
  }
  if(x>0&&u<1.21&&A(z)<.34){
    const local=S(.34,.224,A(z))*S(1.21,.87,u)*S(0,.115,x);
    cut+=local*(.00058*N(126*x,39*y,109*z)+.0019*G(m-.59,.20)*S(.32,.78,m));
  }
  cut+=atten*(.009*n+.003*peel+.0016*grain+.014*S(.395,.744,peel+.37*grain)*S(-.26,.19,n));
  cut+=.0036*S(.48,.795,grain+.34*peel)*S(-.3,.3,n);
  const scale=S(1.407,1.254,u)+S(1.732,1.779,u),polar=S(1.84,2.014,u),v=cut*edge*L(scale,1,fade);
  const dx=L(L(.44*Math.sign(p)*S(1.54,1.67,u),s,polar),sin(a0),fade),dy=L(L(1,c,polar),cos(a0),fade);
  return [x-dx*v,y-dy*v,z,m];
}

function course(z){
  const w=curve(z,planes,1),front=curve(z,planes,2),dep=curve(z,planes,3),W=curve(z,planes,4),edge=curve(z,planes,5),back=curve(z,planes,6);
  const fade=S(.09,.591,z), he=.602-.064*S(.154,.62,z)+.063*S(-.66,-1.36,z);
  return function(p){
    const u=A(p),side=Math.sign(p),s=sin(u),c=cos(u);
    let x=w*s,y=front-dep*pow(1-c,1.18);
    if(u<1.45&&z<.52)y+=features(x,z,u,side)*S(1.41,1.2,u);
    if(z<-.995)y+=S(-1,-1.15,z)*.034*G(u-.656,.208);
    // Deep return behind the jaw, then up to the roll of the hood and over the flutes.
    const q=(u-1.38)/(PI-1.38), inner=(he+w*.987+.013+hypot(he-w*.987-.013,.03))*.5;
    if(q>0){
      const h=front-dep*pow(1-cos(1.38),1.18),i=w*sin(1.38),L0=inner+.074;
      const fold=[[0,i,h],[.038,i+.008,h-.037],[.077,inner+.014,h+.023],
        [.165,L0-.014,edge-.058],[.193,L0,edge+.006],[.214,L0+.042,edge+.028],
        [.237,L0+.076,edge-.018],[.259,L0+.097,edge-.075],[.4,W,edge*.16],[.56,W*.969,-back*.38],[.78,W*.632,-back*.848],[1,0,-back]];
      x=curve(q,fold);y=curve(q,fold,2);
      const r=q+.009*sin(4*z+side*.55+q*8);
      const flute=(.022*cos(53*r)+.006*sin(106*r))*S(.24,.32,q)*S(1,.86,q);

      const braid=G(q-.208,.014)*(.005*cos(143*z+97*q+sin(6*z))+.002*cos(275*z+198*q));
      const line=.012*G(q-.193,.0046)-.009*G(q-.201,.003)+.013*G(q-.212,.009)-.01*G(q-.226,.0034)+.014*G(q-.235,.006)+braid;
      x+=flute*sin(q*PI)+line*.52;y+=flute*cos(q*PI)+line;
    }

    const a=curve(u,[[0,0],[.72,.53],[1.38,.78],[1.82,1.06],[2.39,1.98],[PI,PI]]),ss=sin(a),cc=cos(a);
    x=L(x,W*ss,fade);y=L(y,(front+back)*.5*cc+(front-back)*.5,fade);
    if(z>.26){

      const b=z-.629-.095*(1-cc), v=A(b),rim=S(.142,.117,v);
      const dec=.015*script(32*Math.sign(p)*a/tau+45.5,b/.163)*S(.204,.245,a)*S(.09,.078,v);
      const r=.071*rim+.029*G(v-.109,.016)+.01*G(v-.08,.007)-dec+diadem(a,b);
      x+=ss*r;y+=cc*r;
      if(u<.75&&z<.91)y+=jewel(x,z)*S(.42,.32,x)*S(.26,.343,z);

    }
    return stone(side*x,y,z,p,a*side,fade);
  }
}
// Squared Euclidean distance transform in a narrow grid. Probe clearance along area-weighted
// outward normals. The coarse grid reaches .75 while a finer grid resolves the incisions.
function distanceGrid(m,h,pad){
  const d=m.data,lo=[1e5,1e5,1e5],hi=[-1e5,-1e5,-1e5];
  for(let i=0;i<m.n*7;i+=7)for(let j=0;j<3;j++){lo[j]=min(lo[j],d[i+j]);hi[j]=max(hi[j],d[i+j]);}
  const [X,Y,Z]=lo.map(v=>v-pad),nx=Math.ceil((hi[0]+pad-X)/h)+2,ny=Math.ceil((hi[1]+pad-Y)/h)+2,nz=Math.ceil((hi[2]+pad-Z)/h)+2,xy=nx*ny;
  const g=new Float32Array(xy*nz).fill(1e9);
  for(let i=0;i<m.n*7;i+=7)g[round((d[i]-X)/h)+nx*round((d[i+1]-Y)/h)+xy*round((d[i+2]-Z)/h)]=0;
  const n=max(nx,ny,nz),a=new Float64Array(n),u=new Int32Array(n),cut=new Float64Array(n+1);
  function line(o,s,len){
    let k=-1;
    for(let i=0;i<len;i++){
      const val=g[o+s*i];a[i]=val;if(val>1e8)continue;
      let p=-Infinity;
      while(k>=0){const j=u[k];p=.5*(i+j+(val-a[j])/(i-j));if(p>cut[k])break;k--;}
      k++;u[k]=i;cut[k]=k?p:-Infinity;
    }
    if(k<0)return;
    cut[k+1]=Infinity;k=0;
    for(let i=0;i<len;i++){while(cut[k+1]<i)k++;const j=u[k];g[o+s*i]=sq(i-j)+a[j];}
  }
  for(let i=0;i<xy*nz;i+=nx)line(i,1,nx);
  for(let k=0;k<nz;k++)for(let i=0;i<nx;i++)line(k*xy+i,nx,ny);
  for(let i=0;i<xy;i++)line(i,xy,nz);
  return (x,y,z,r)=>{
    x=(x-X)/h;y=(y-Y)/h;z=(z-Z)/h;
    const i=floor(x),j=floor(y),k=floor(z),q=i+j*nx+k*xy;
    x-=i;y-=j;z-=k;
    return C((sqrt(L(L(L(g[q],g[q+1],x),L(g[q+nx],g[q+nx+1],x),y),L(L(g[q+xy],g[q+xy+1],x),L(g[q+xy+nx],g[q+xy+nx+1],x),y),z))+.42)*h/r);
  };
}
function cavity(m,halo){
  const d=m.data,f=m.faces,nr=new Float32Array(m.n*3);
  for(let i=0;i<m.off;){
    const l=f[i],a=f.readInt32LE(i+1)*7,b=f.readInt32LE(i+5)*7,c=f.readInt32LE(i+9)*7,e=l===3?a:f.readInt32LE(i+13)*7;
    const ux=d[c]-d[a],uy=d[c+1]-d[a+1],uz=d[c+2]-d[a+2],vx=d[e]-d[b],vy=d[e+1]-d[b+1],vz=d[e+2]-d[b+2];
    const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
    for(let j=0;j<l;j++){let q=3*f.readInt32LE(i+1+j*4);nr[q]+=x;nr[q+1]+=y;nr[q+2]+=z;}
    i+=1+4*l;
  }
  const small=distanceGrid(m,halo?.024:.012,.179),large=distanceGrid(m,halo?.045:.026,.83);
  for(let i=0;i<m.n;i++){
    const j=i*7,k=i*3,inv=1/(hypot(nr[k],nr[k+1],nr[k+2])||1),a=nr[k]*inv,b=nr[k+1]*inv,c=nr[k+2]*inv,x=d[j],y=d[j+1],z=d[j+2];
    const r=.14,s=.75,t=.041;
    d[j+3]=small(x+r*a,y+r*b,z+r*c,r)*(.44+.56*small(x+t*a,y+t*b,z+t*c,t));
    d[j+4]=large(x+s*a,y+s*b,z+s*c,s);
  }
}
class Mesh{
  constructor(n){this.n=0;this.nf=0;this.off=0;this.data=new Float32Array(n*7);this.faces=Buffer.alloc((n+12000)*17);}
  point(x,y,z,m=0){let i=this.n++*7;const d=this.data;d[i]=x;d[i+1]=y;d[i+2]=z;d[i+3]=d[i+4]=1;d[i+5]=C((z+1.45)/2.68);d[i+6]=m;}
  quad(a,b,c,d){const f=this.faces,i=this.off;this.off+=17;this.nf++;f[i]=4;f.writeInt32LE(a,i+1);f.writeInt32LE(b,i+5);f.writeInt32LE(c,i+9);f.writeInt32LE(d,i+13);}
  tri(a,b,c){const f=this.faces,i=this.off;this.off+=13;this.nf++;f[i]=3;f.writeInt32LE(a,i+1);f.writeInt32LE(b,i+5);f.writeInt32LE(c,i+9);}
  save(name){
    if(name==='halo'){
      const d=this.data;
      let bottom=Infinity,top=-Infinity;
      for(let i=2;i<7*this.n;i+=7){bottom=min(bottom,d[i]);top=max(top,d[i]);}
      for(let i=2;i<7*this.n;i+=7)d[i+3]=(d[i]-bottom)/(top-bottom);
    }
    cavity(this,name==='halo');
    if(name==='lid')for(let i=0;i<this.n;i++)for(let j=0;j<3;j++)this.data[i*7+j]-=hinge[j];
    const f=fs.openSync('/tmp/astra_face_'+name+'.ply','w');
    fs.writeSync(f,`ply\nformat binary_little_endian 1.0\nelement vertex ${this.n}\nproperty float x\nproperty float y\nproperty float z\nproperty float da\nproperty float db\nproperty float dc\nproperty float dd\nelement face ${this.nf}\nproperty list uchar int vertex_indices\nend_header\n`);
    fs.writeSync(f,this.data,0,this.n*28);fs.writeSync(f,this.faces,0,this.off);fs.closeSync(f);console.log(name,this.n,this.nf);
  }
}
// Replace only the front-right orbital rectangle. Courses run along the actual lid
// and fold, leaving common coordinates on the seam of the lid and the stone socket.
const hinge=[.301,.555,-.023];
function pupilDepth(x,z){
  const d=x-.301;
  return .618-.394*d-2.07*d*d-4*d*d*d-1.9*sq(z+.038)-4.8*sq(max(0,z+.022));
}
function iris(){
  const n=samples(1372),h=samples(196),m=new Mesh(2*n*h+2);
  const center=.293,zc=-.039;
  for(let side=0;side<2;side++){
    const base=m.n;
    m.point(center,pupilDepth(center,zc)-(side?.045:0),zc);
    for(let j=1;j<=h;j++)for(let i=0;i<n;i++){
      const r=.234*j/h,phi=tau*i/n,dx=r*cos(phi),x=center+dx,z=zc+.16*dx+sin(phi)*r*.89;
      // A seven-fold aperture behind the valve. Nested, offset flutes terminate
      // at two tracks of pearled nodes. An interrupted gold rim surrounds the well.
      const angle=phi+.072*sin(14*r)+.014*sin(7*phi+11*r);
      const spoke=angle*49/tau,local=fract(spoke+.5)-.5;
      const ribIndex=floor(spoke+.5),lobe=cos(7*angle),fan=.5+.5*cos(49*angle);
      const inner=.022+.0029*lobe+.00098*cos(14*angle),outer=.107+.007*lobe+.004*fan;
      const range=S(inner+.003,inner+.007,r)*S(outer,outer-.012,r);
      const intensity=.71+.22*sin(1.795*ribIndex)+.07*cos(4.488*ribIndex);
      const channel=G(local,.145)+.41*G(A(local)-.283,.044);
      const arc=.068+.005*lobe+.002*fan;
      const beads=G(local,.155)*G(r-arc,.00162)+G(local,.1)*G(r-outer+.009,.0023);
      const ring=G(r-inner,.00148)+.68*G(r-inner-.004,.00074)
         +.79*G(r-outer-.003,.00112)+.35*G(r-outer-.008,.00081)
         +.44*G(r-arc-.004,.00074);
      const flute=range*channel*(.88+.12*sin(250*r+6*angle))*(1-.75*G(r-arc,.004));
      const y=pupilDepth(x,z)-(side?.043:.0021*flute+.0008*ring+.0032*G(r,.024)-.001*beads);
      const gold=side?0:C(1.54*intensity*flute+ring+1.36*beads+.038*range);
      const k=m.n,l=base+1+(j-1)*n+(i+1)%n;
      m.point(x,y,z,gold);
      if(j===1){if(side)m.tri(base,k,l);else m.tri(base,l,k);}
      else if(side)m.quad(k-n,k,l,l-n);else m.quad(k-n,l-n,l,k);
      if(side&&j===h)m.quad(k-base,l-base,l,k);
    }
  }
  m.save('eye');
}
const angleAt=(i,n)=>{const t=2*i/n-1;return Math.sign(t)*curve(A(t),[[0,0],[.18,.323],[.39,.751],[.56,1.24],[.63,1.57],[.76,1.87],[1,PI]])};
const zAt=(j,n)=>curve(j/n,[[0,-1.45],[.09,-.96],[.21,-.678],[.34,-.414],[.54,-.055],[.71,.254],[.9,.78],[.969,1.116],[1,1.23]]);
function rectangle(nx,nz){
  return [round(nx*.517),round(nx*.778),round(nz*.394),round(nz*.741)];
}
function socket(m,nx,nz,ix){
  const [il,ir,jl,jr]=rectangle(nx,nz);
  const width=(ir-il)*2,height=round((jr-jl)*1.68),bottom=round(height*.34),top=round(height*.64);
  const xmin=zAt(jl,nz),xmax=zAt(jr,nz);
  const P=i=>angleAt(il+i*.5,nx),tx=i=>(.628*sin(P(i))-.301)/.194;
  let left=0,right=width;
  while(tx(left)<-.986)left++;
  while(tx(right)>1.102)right--;
  const w=right-left,h=top-bottom,lid=new Mesh((w+1)*(h+1)*2+75000);
  const grid=new Int32Array((width+1)*(height+1)),id=(i,j)=>j*(width+1)+i;
  const lidId=(i,j)=>(j-bottom)*(w+1)+i-left;
  // Stack the stone, deep socket and movable shell from the same cut pattern.
  const seam=[],pit=[],lining=[];
  for(let j=0;j<=height;j++)for(let i=0;i<=width;i++){
    const p=P(i),t=tx(i),q=C(t,tx(left),tx(right)),start=-.06+.042*q*q+.035*q+.008*q*q*q;
    const end=.114-.063*q*q+.027*q;
    const span=.003+max(.002,end-start-.003)*S(tx(left),-.797,q)*S(tx(right),.935,q);
    const blend=S(0,left,i)*S(width,right,i);
    const z=L(zAt(L(jl,jr,j/height),nz),j<bottom?L(xmin,start,j/bottom):j>top?L(start+span,xmax,(j-top)/(height-top)):L(start,start+span,(j-bottom)/h),blend);
    const [x,y,zz,tag]=course(z)(p);
    const inside=i>=left&&i<=right&&j>=bottom&&j<=top;
    const edge=inside&&(i===left||i===right||j===bottom||j===top);
    if(!inside||edge){grid[id(i,j)]=m.n;m.point(x,y,zz,tag);}
    if(inside){
      const k=lidId(i,j);
      lid.point(x,y,z,tag);
      pit[k]=m.n; m.point(x,pupilDepth(x,z)-.08,z);
      if(edge)seam[k]=grid[id(i,j)];
      if(i>left&&j>bottom){
        const a=pit[k-w-2],b=pit[k-w-1],c=pit[k],d=pit[k-1];
        m.quad(a,d,c,b);lid.quad(k-w-2,k-1,k,k-w-1);
      }
    }
    if(i&&j&&!(i>left&&i<=right&&j>bottom&&j<=top))m.quad(grid[id(i-1,j-1)],grid[id(i-1,j)],grid[id(i,j)],grid[id(i,j-1)]);
  }
  // Lower return is cut back from the lash tips. Keep the back surface clear of the iris.
  for(let k=0;k<(w+1)*(h+1);k++){
    const x=lid.data[k*7],y=lid.data[k*7+1],z=lid.data[k*7+2],back=min(y-.008,pupilDepth(x,z)+.008);
    lining[k]=lid.n;lid.point(x,back,z);
    if(k>w&&k%(w+1))lid.quad(lining[k-w-2],lining[k-w-1],lining[k],lining[k-1]);
  }
  const path=[];
  for(let j=0;j<h;j++)path.push(j*(w+1));
  for(let i=0;i<w;i++)path.push(h*(w+1)+i);
  for(let j=h;j>0;j--)path.push(j*(w+1)+w);
  for(let i=w;i>0;i--)path.push(i);
  // Recessed socket walls with a rounded bevel. Split the return into enough
  // courses to cast a narrow contact shadow without a faceted cut at the fold.
  const steps=samples(24);
  let prev=seam,prevL=path;
  for(let t=1;t<=steps;t++){
    const u=t/steps,rim=[],lip=[];
    for(let i=0;i<path.length;i++){
      const a=path[i],x=lid.data[a*7],z=lid.data[a*7+2],y=lid.data[a*7+1],mask=lid.data[a*7+6];
      const at=a%(w+1),row=floor(a/(w+1)),direction=row===0?-1:row===h?1:0;
      const taper=S(0,w*.06,min(at,w-at));
      if(t===steps){rim[a]=pit[a];lip[i]=lining[a];continue;}
      const dy=pupilDepth(x,z)-.08-y;
      const bead=.001*G(u-.122,.044)+.0013*G(u-.24,.034);
      const inset=direction*taper*(.003*sin(PI*u)+bead);
      const phase=sq(u);
      rim[a]=m.n;m.point(x,y+dy*phase,z+inset,mask*G(u,.154));
      lip[i]=lid.n;lid.point(x,L(y,lid.data[lining[a]*7+1],u),z-.35*inset,mask*(.12+.88*G(u,.315)));
    }
    for(let i=0;i<path.length;i++){
      const j=(i+1)%path.length,a=path[i],b=path[j];
      m.quad(prev[a],prev[b],rim[b],rim[a]);lid.quad(prevL[j],prevL[i],lip[i],lip[j]);
    }
    prev=rim;prevL=lip;
  }
  // Zip the new perimeter into the unmodified stone using strips of triangles.
  function zip(A,B){
    A=A.map(i=>ix[i]);
    let j=0,k=0;
    while(j<A.length-1||k<B.length-1){
      if((j+1)*(B.length-1)<=(k+1)*(A.length-1)){m.tri(A[j],A[j+1],B[k]);j++;}
      else{m.tri(A[j],B[k+1],B[k]);k++;}
    }
  }
  const seq=(n,f)=>Array.from({length:n+1},(_,i)=>f(i));
  zip(seq(jr-jl+2,j=>(jl-1+j)*nx+il-1),seq(height,j=>grid[id(0,j)]));
  zip(seq(ir-il+2,i=>(jr+1)*nx+il-1+i),seq(width,i=>grid[id(i,height)]));
  zip(seq(jr-jl+2,j=>(jr+1-j)*nx+ir+1),seq(height,j=>grid[id(width,height-j)]));
  zip(seq(ir-il+2,i=>(jl-1)*nx+ir+1-i),seq(width,i=>grid[id(width-i,0)]));
  lid.save('lid');iris();
}

function head(){
  const nx=samples(1920),nz=samples(1336),m=new Mesh(nx*(nz+1)+1200000);
  const [il,ir,jl,jr]=rectangle(nx,nz);const ix=new Int32Array(nx*(nz+1));
  for(let j=0;j<=nz;j++){
    const z=curve(j/nz,[[0,-1.45],[.09,-.96],[.21,-.678],[.34,-.414],[.54,-.055],[.71,.254],[.9,.78],[.969,1.116],[1,1.23]]),section=course(z);
    for(let i=0;i<nx;i++){
      const t=2*i/nx-1,p=Math.sign(t)*curve(A(t),[[0,0],[.18,.323],[.39,.751],[.56,1.24],[.63,1.57],[.76,1.87],[1,PI]]);
      if(i>=il&&i<=ir&&j>=jl&&j<=jr)continue;
      ix[j*nx+i]=m.n;m.point(...section(p));
      
    }
  }
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    if(i>=il-1&&i<=ir&&j>=jl-1&&j<=jr)continue;
    const a=j*nx+i,b=j*nx+(i+1)%nx;m.quad(ix[a],ix[a+nx],ix[b+nx],ix[b]);
  }
  socket(m,nx,nz,ix);
  // The outline under the chin is concave. Clip ears to avoid folding the bottom cap
  // over the inner faces of the hood. The two course loops both run clockwise.
  for(let end=0;end<2;end++){
    const loop=Array.from({length:nx},(_,i)=>ix[end*nz*nx+i]),d=m.data;
    const cw=(a,b,c)=>(d[7*b+1]-d[7*a+1])*(d[7*c]-d[7*a])-(d[7*b]-d[7*a])*(d[7*c+1]-d[7*a+1]);
    let i=0,steps=0;
    while(loop.length>2){
      const n=loop.length,a=loop[(i+n-1)%n],b=loop[i],c=loop[(i+1)%n];
      let open=cw(a,b,c)>0;
      if(open)for(let k=0;k<n;k++){const x=loop[k];if(x!==a&&x!==b&&x!==c&&cw(a,b,x)>=0&&cw(b,c,x)>=0&&cw(c,a,x)>=0){open=false;break;}}
      if(open){if(end)m.tri(c,b,a);else m.tri(a,b,c);loop.splice(i,1);steps=0;}
      else if(++steps>n)throw Error('course crosses itself at cap');
      i=(i+1)%loop.length;
    }
  }
  m.save('head');
}
head();

// A cupped valve. Angular stations run continuously around the hinge, front, rim and back.
function halo(){
  const nx=samples(1680),nz=samples(610),nb=samples(182),bevel=samples(40),m=new Mesh((nx+1)*(nz+nb+1+bevel));
  const start=(nz+1)*(nx+1),last=nb*(nx+1)+start;
  function radius(a){
    const u=A(a),n=15;
    const crest=pow(.5+.5*cos(n*a*2),.415);
    let R=(2.86+.152*crest)*(1-.147*S(1.17,2.16,u));
    const split=1.89+.43*fbm(5.5*a,4,8,6)-.65*G(a+.99,.148)-.26*G(a+.64,.068)-.42*G(a+1.37,.09)+.25*fbm(31*a,2,1,5);
    const bite=2.79-.4*G(a-1.05,.066)-.28*G(a-1.24,.032)+.14*fbm(7*a,4,7,5);
    R=min(R,L(3.18,split,S(.37,.79,-a)*S(1.96,1.23,-a)),L(3.16,bite,S(.8,1,a)*S(1.49,1.25,a)));
    R-=.27*G(a+.33,.018)+.46*G(a-.463,.013)+.033*fbm(41*a,4,7,4);
    return R;
  }
  // Allocate extra angular samples where the broken outline cuts across the relief.
  const count=8192,budget=new Float64Array(count+1),angle=i=>(i/count-.5)*4.32;
  let prev=radius(angle(0));
  for(let i=1;i<=count;i++){
    const r=radius(angle(i));
    budget[i]=budget[i-1]+4.32/count+.102*A(r-prev);prev=r;
  }
  let q=1;
  for(let i=0;i<=nx;i++){
    const cost=i/nx*budget[count];while(q<count&&cost>budget[q])q++;
    const a=angle(q-1+(cost-budget[q-1])/(budget[q]-budget[q-1])),c=cos(a),s=sin(a),R=radius(a),crest=pow(.5+.5*cos(30*a),.415);
    for(let j=0;j<=nz+nb+1;j++){
      const front=j<=nz,t=front?j/nz:(j-nz-1)/nb,r=L(.34,R,t),x=r*s,z=r*c-.25;
      const f=.149*crest*S(.51,1.35,r)+.008*G(crest-.41,.124);
      const bow=-.747-.122*r+.077*r*r;
      const b=r-1.512,v=A(b);
      const ring=.041*G(v-.159,.025)+.017*G(v-.197,.012);
      const scriptCut=.024*script(44*a/tau+71.5,b/.301);
      const flutes=.006*G(crest-.814,.095)+.004*G(crest-.595,.084);
      let h=.078+f+flutes+.0015*cos(52*r-2*crest)+.0006*cos(121*r-4*crest);
      h=L(h,.206-scriptCut,S(.185,.151,v))+ring+.032*G(r-2.19-.06*crest,.022)+.018*G(r-2.241-.068*crest,.017);
      h+=.025*G(r-2.79-.104*crest,.021)+.019*G(r-1.091,.022);

      const border=G(r-R,.039),crack=A(fract(2.4*a+.046*fbm(13*x,13*z,9,3))-.5);
      h-=.023*G(crack,.009)+.024*S(.34,.77,N(9*x,9*z,8)+.36*N(26*x,26*z,9));
      h-=border*(.044+.053*fbm(11*x,11*z,2,4));
      const y=bow+(front?h:-.108+.32*f+.029*border)+.021*fbm(3*x,3*z,5,4)+.007*N(17*x,18*z,5);
      m.point(x,y,z);
      // Columns evaluated out of row order. Reorder after sampling.
    }
  }
  const tmp=new Float32Array(m.data.length);
  for(let i=0;i<=nx;i++)for(let j=0;j<=nz+nb+1;j++){
    const src=7*(i*(nz+nb+2)+j),dst=7*(j*(nx+1)+i);for(let k=0;k<7;k++)tmp[dst+k]=m.data[src+k];

  }
  m.data=tmp;
  for(let j=0;j<=nz+nb+1;j++){
    const k=j*(nx+1),d=nx+1;
    if(j!==nz&&j!==nz+nb+1){
      for(let i=0;i<nx;i++){
        const a=k+i;
        j<nz?m.quad(a,a+d,a+d+1,a+1):m.quad(a,a+1,a+d+1,a+d);
      }
    }
  }
  for(let i=0;i<nx;i++){
    m.quad(i,i+1,start+i+1,start+i);
  }
  // Skirt the eroded lip with a separate stack of bevel courses. Keep every radial
  // offset positive so none of the broken strata can fold back onto the valve.
  const lip=nz*(nx+1),strips=m.n;
  for(let j=1;j<bevel;j++){
    const t=j/bevel;
    for(let i=0;i<=nx;i++){
      const a=(lip+i)*7,b=(last+i)*7,x=tmp[a],z=tmp[a+2]+.25,r=hypot(x,z);
      const y=L(tmp[a+1],tmp[b+1],t);
      const depth=.026+S(0,8,min(i,nx-i))*(.011*N(8*x,13*y,8*z)+.005*N(46*x,44*y,46*z)+.009*G(t-.33,.067)+.003*sin(29*t));
      const scale=1+sqrt(4*t*(1-t))*depth/r;
      m.point(x*scale,y,z*scale-.25);
    }
  }
  const row=j=>j===0?lip:j===bevel?last:strips+(j-1)*(nx+1);
  for(let j=0;j<bevel;j++){
    const a=row(j),b=row(j+1);
    for(let i=0;i<nx;i++)m.quad(a+i,b+i,b+i+1,a+i+1);
    if(j){m.tri(lip,b,a);m.tri(lip+nx,a+nx,b+nx);}
  }

  // Fan each short strip to the sparser back course. Use triangles at density transitions.
  for(let side=0;side<2;side++){
    let j=0,k=0;
    while(j<nz||k<nb){
      const a=j*(nx+1)+side*nx,b=start+k*(nx+1)+side*nx;
      if((j+1)*nb<=(k+1)*nz){m.tri(...(side?[a,a+nx+1,b]:[a,b,a+nx+1]));j++;}
      else {m.tri(...(side?[a,b+nx+1,b]:[a,b,b+nx+1]));k++;}
    }
  }
  m.save('halo');
}
halo();
