from pathlib import Path
p=Path('build.js')
s=Path('build_04.js').read_text().replace("import {light} from 'sea.js';","import {light} from 'sea.js';\nimport {seal} from './apartments.js';")
s=s.replace('const H=6.3,W=6.62,Y=81','let H=6.3;const Y=81').replace('three locking bars','two crossing bars')
s=s.replace('N.times(N.times(sh,fade),params.fire??4.1)','N.times(N.times(N.times(sh,fade),N.dat().a),params.fire??2.35)')
s=s.replace('const salt=N.times(up,N.map(crust,.24,.76,.12,.72));','const salt=N.times(up,N.map(crust,.24,.76,.33,.92));')
s=s.replace("material('Lintel | amber bounce',N=>N.out(N.fog(N.emit([1,.27,.044],.22))))","""rock('Lintel | old grooves',[.017,.012,.009],[.138,.071,.024]),
 material('Open fracture',N=>N.out(N.fog(N.bsdf({'Base Color':[.003,.0025,.0018],Roughness:.98,'Specular IOR Level':.03})))),
 rock('The drift',[.069,.076,.072],[.39,.38,.34])""")
s=s[:s.index('function tablet(')]+s[s.index('function cell('):]
s=s.replace('function cell(width,r,h,sill,split,trim){','function cell(width,r,h,sill,split,trim,active,room){')
s=s.replace('tablet(r,h,split);',"""const m=g.xf;
 const at=(x,y,z)=>{const [u,v,t]=[0,4,8].map(i=>m[i]*x+m[i+1]*y+m[i+2]*z+m[i+3]);return world(u,v-.00278*u*u,t)};
 seal({g,j,w:r,h,broken:split,at,seed:R.int(10,90262),active,room});""")
s=s.replace("if(trim)hook(r+.88,h-.05);","""if(trim){hook(r+.68,h-.05);hook(r+.823,h+.02)}
 if(R()<.59)hook(-r-.78,h-.265);""")
s=s.replace('const y=R.range(-1.01,-.59)','const y=R.range(-1.48,-1.03)').replace('R.range(.53,2.62)','R.range(.81,3.61)').replace('t=>.036*(1-.85*t)','t=>.059*(1-.85*t)').replace('t=>.049*(1-.78*t)','t=>.084*(1-.78*t)').replace('k*.07*a+.072*sin','k*.098*a+.147*sin')
s=s[:s.index('for(let floor=')]+Path('lower.txt').read_text()+s[s.index('for(const [geo,name]'):]
s=s.replace('power:3200','power:2590').replace('strength:.21','strength:.182').replace('energy:1.74','energy:1.53')
p.write_text(s)
