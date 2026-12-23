from pathlib import Path
source=Path('../../lib/warden2.mjs').read_text()
def replace(start,end,s):
 global source
 a=source.index(start);b=source.index(end,a)
 source=source[:a]+s+'\n'+source[b:]
replace("function shell()", "function normals()", "")
replace("function hands(", "function sleeves(",Path('hands.txt').read_text())
replace("function plinth()", "function age()",Path('bow.txt').read_text())
replace("  const dx=pos[i]", "\n }\n}\nbuild();",'''  const dx=pos[i],dy=pos[i+1]-1.89,dz=pos[i+2]-4.96,d=H(dx,dy,dz);
  if(d<.519){const t=.519/d;pos[i]=dx*t;pos[i+1]=1.89+dy*t;pos[i+2]=4.96+dz*t}''')
source=source[:source.index('// Audit closed')]
source=source.replace("new URL('core.js'", "new URL('../../lib/core.js'").replace("y-1.86,z-5.62","y-1.89,z-4.96")
source=source.replace(' shell();',' ').replace('{shell();visage();hood();regalia()}','{visage();hood();regalia()}').replace(' if(process.env.AUDIT)check();','')
source=source.replace(" const lost=kind==='c'&&s===1;", " const lost=false;").replace("return [s*X,Y,Z,!lost", """const lift=S(.37,.87,v),cap=S(.44,.106,v);
 X+=.16*B(v*P)-.06*lift;
 Y+=cap*.79+.21*lift+.16*B(v*P);
 Z-=cap*.53+.52*B(v*P)-.40*lift;
 return [s*X,Y,Z,!lost""")
source=source.replace("function loft(name,n,m,fn,loop=false){", """const far=mode==='far';
function loft(name,n,m,fn,loop=false){
 const ratio=far?.105:.63;
 n=max(far?7:14,round(n*ratio));m=max(far?5:10,round(m*ratio));""").replace("function slab(name,n,m,k,fn){","""function slab(name,n,m,k,fn){
 n=round(n*(far?.12:.68));m=round(m*(far?.12:.68));k=far?1:3;""")
source=source.replace(" const n=normals(),cav=cavities(n);", " const n=normals(),cav=far?()=>[1,1]:cavities(n);")
source=source.replace("nx=266,ny=264,nz=422,o=[132,131,83]","nx=228,ny=264,nz=338,o=[113,91,41]")
source=source.replace('for(let i=0;i<3;i++)cord(\'clasp rays\'', 'for(let i=0;i<3;i++)cord(\'clasp rays\'')
Path('keeper.mjs').write_text(source)
