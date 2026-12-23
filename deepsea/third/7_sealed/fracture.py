from pathlib import Path
build=Path('build_07.js').read_text().replace('two crossing bars inside the jamb','three stone beams set well inside the jamb')
a=build.index('function shrine(')
build=build[:a]+"""const icon=D.libraries.load(params.dir+'/avenue_source.blend',{objects:['Warden 004']}).objects[0];
sc.collection.objects.link(icon);C.view_layer.update();
const bounds=Array.from(icon.bound_box,v=>v[2]),base=min(...bounds),height=max(...bounds)-base;
if(!(height>0))throw new Error('Missing Warden bounds');
icon.data.materials.clear();icon.data.materials.append(mats[0]);
sc.collection.objects.unlink(icon);
"""+build[a:]
a=build.index(' j.mat=1;j.lathe',build.index('function shrine('))
b=build.index(' j.pop();j.pop();',a)
build=build[:a]+""" const m=j.xf,s=1.35*r/height;
 const miniature=D.objects.new('Sealed | Household Warden',icon.data);
 sc.collection.objects.link(miniature);
 miniature.scale=[s,s,s];miniature.rotation_euler=[0,0,PI-.24];
 miniature.location=world(m[3],m[7]-.00278*m[3]**2,m[11]-base*s);
"""+build[b:]
build=build.replace("rock('The drift',[.069,.076,.072],[.39,.38,.34])","""rock('The drift',[.069,.076,.072],[.39,.38,.34]),
 rock('Seals | cleaved stone',[.012,.008,.006],[.152,.128,.086]),
 material('Seals | basalt beams',N=>{
  const grain=N.noise(N.geom('Position'),8,4,.57).fac;
  const shell=N.bsdf({'Base Color':N.mixc(grain,[.001,.0009,.0007],[.009,.006,.004]),Roughness:.94,'Specular IOR Level':.05,Normal:N.bump(grain,.33,.051)});
  N.out(N.fog(shell));
 })""")
Path('build.js').write_text(build)
s=Path('apartments_07.js').read_text()
a=s.index(' const cx=');b=s.index(' g.mat=1;',a)
s=s[:a]+""" const cx=broken?-.53:0,cz=broken?2.39:(h+w)*.5;
 // Rays from the break meet the sides of a single sheared-out flake.
 // A common outline keeps the chipped reveal welded to the face.
 const lip=[[-.72,-.25],[-.54,-.48],[-.56,-.77],[-.26,-.91],[.07,-.84],
  [.31,-.96],[.42,-.59],[.64,-.43],[.58,-.14],[.77,.18],[.48,.42],
  [.55,.62],[.21,.71],[.03,.97],[-.38,.85],[-.47,.47],[-.64,.39],[-.57,.14]];
 for(const p of path){
  const a=atan2(p.Z-cz,p.X-cx),u=cos(a),v=sin(a);
  let r=.021;
  if(broken){
   for(let i=0;i<lip.length;i++){
    const [x,z]=lip[i],[X,Z]=lip[(i+1)%lip.length];
    const k=(x*v-z*u)/((Z-z)*u-(X-x)*v);
    if(k>=0&&k<=1){r=hypot(lerp(x,X,k),lerp(z,Z,k));break}
   }
   r+=.027*R.gauss()+.057*noise3(5*u,5*v,4.8);
  }
  p.a=a;p.aX=cx+r*u;p.aZ=cz+r*v;
 }
"""+s[b:]
a=s.index('  g.mat=8;');b=s.index('  function split',a)
s=s[:a]+"""  g.mat=10;
  g.surf(count,5,(u,v,i,k)=>{
   const p=path[i],a=p.a,t=[0,.13,.3,.63,.88,1][k],b=[0,.05,.094,.069,.06,-.021][k];
   const bite=b+.044*sin(11*a+3*t)*sin(PI*t);
   const x=p.aX+.111*t-bite*cos(a),z=p.aZ+.042*t*cos(7*a)-bite*sin(a);
   return [x,face(p.aX,p.aZ)+.036+.48*t+.045*sin(PI*t)*sin(8*a),z];
  },{wrapU:true,flip:true});
"""+s[b:]
a=s.index('  split([[');b=s.index(' // The back of each room',a)
s=s[:a]+"""  split([[-.82,3.19],[-1.01,3.55],[-.91,3.72],[-.99,4.18],[-1.26,4.51]],.034);
  split([[.11,2.6],[.46,2.79],[.73,2.71],[1.02,2.95],[1.32,3.02],[1.63,3.41],[1.98,3.52]],.029);
  split([[-.79,1.58],[-.91,1.32],[-.86,1.01],[-1.23,.65],[-1.31,.33],[-1.61,.05]],.039);
  // A dry brace on the room side of the seal. The three bars have
  // different bearings in the sidewalls, and crushed, bevelled arrises.
  g.mat=11;
  for(const [y,z,angle,d] of [[1.12,-.54,.076,.3],[1.26,.006,-.043,.31],[1.09,.53,.039,.265]]){
   g.push(Geo.trs([0,y,cz+z],[0,angle,0]));
   const section=[[-.16,.82],[-.16,-.81],[-.127,-1],[.14,-1],[.18,-.76],[.18,.85],[.13,1],[-.13,1]];
   g.surf(32,8,(u,v,i,k)=>{
    const [yy,zz]=section[k%8],x=(u-.5)*4.68;
    return [x,yy+.018*sin(x*7.1),zz*d*.5+.013*noise3(x*8,y,zz)];
   });
   g.pop();
  }
  // A shelf end and a jar silhouetted in the far corner.
  j.mat=2;j.box(1.49,1.86,cz+.206,1.76,.51,.087);
  j.box(1.34,2.04,cz-.106,.113,.32,.69);
  j.mat=7;j.push(Geo.trs([.868,1.79,cz+.251]));
  j.lathe([[.092,0],[.163,.074],[.165,.16],[.078,.251],[.09,.285],[.058,.285]],15);j.pop();
  // Debris is confined to the actual sill. The wall plan has its own RNG.
  const rubble=rng(132);
  for(let i=0;i<19;i++){
   const r=i<4?rubble.range(.128,.21):rubble.range(.022,.09);
   const x=cx+rubble.gauss()*.46,y=rubble.range(-.154,.161);
   j.mat=i%3===0?10:1;
   j.push(Geo.trs([x,y,.39*r],[rubble.range(-.3,.3),rubble.range(-.46,.46),rubble()*PI]));
   j.box(0,0,0,1.47*r,r*1.28,r,{taper:rubble.range(.38,.91)});j.pop();
  }
 }
"""+s[b:]
s=s.replace('+.052,1.32,','+.052,broken?2.39:1.32,')
s=s.replace('g.mat=4;g.surf(1,1,(u,v)=>[cx-.75+2.54*u,1.27,cz-1.18+v*2.33,2.52,0,0,0]);',"""g.mat=4;g.surf(16,8,(u,v)=>[cx-.74+3.16*u,2.27,cz-1.28+v*2.56,
    1.25*(1-.76*smooth(.48,.9,u))*(.65+.35*v),0,0,0]);""")
s=s[:s.index(" if(broken)light('POINT'")]+""" if(broken){
  light('POINT','Room behind the fault',at(.32,1.68,cz+.19),{energy:12,size:.21,color:[1,.46,.096],range:2.66,shadow:true});
  light('POINT','Returned gold',at(cx+.17,.62,cz-.42),{energy:2.38,size:.21,color:[1,.38,.06],range:1.55,shadow:true});
  light('POINT','The fallen chips',at(cx,-.027,.4),{energy:.72,size:.26,color:[1,.39,.069],range:1.26,shadow:false});
 }
}
"""
Path('apartments.js').write_text(s)
