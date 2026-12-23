from pathlib import Path
def change(name,changes):
 s=Path('r2',name+'.js').read_text()
 for a,b in changes:
  assert a in s, a
  s=s.replace(a,b)
 Path(name+'.js').write_text(s)
s=Path('r2/masonry.js').read_text()
change('masonry',[
 ("import bpy", "import {room} from './hearth.js';\nimport bpy"),
 ('b=.936','b=1.039'),('V.mul(un,.326)','V.mul(un,.461)'),
 ('g.mat=0;\n const profile','g.mat=level?12:0;\n const profile'),
 ('(big?1:.66)*R.range(.46,1.19)','(big?1:.74)*R.range(.54,1.15)*(lod?2.28:1)'),
 ('[r+.18,-.55,.032]', '[r+.18,-.55,.125]'),
 (' g.mat=8;\n g.surf(n,6', ' if(lod===0&&k===0)room(g,type);\n else{\n g.mat=8;\n g.surf(n,6'),
 ('const wash=.18+.77*v;', 'const wash=.254+.79*v;'),
 ('-.53-.35*v','-.519-.193*v'),
 (' if(lod===2)return;', ' }\n if(lod===2)return;'),
 (s[s.index(' const shift=R.range'):s.index('   const a=.48+i*.34;')],''' if(lod===0){
  if(k!==0)for(let i=0;i<3;i++){
''')
])
change('lane',[
 ("import {light}","import {flames} from './hearth.js';\nimport {light}"),
 ("const q=scale[1]*1.93;", """const [cx,cy,cz]=flames[type];
   const warm=light('POINT','Fire in the plaster',[cx,-1.5-cz,cy],{energy:22,color:gold,size:.23,range:2.43,shadow:false});
   warm.parent=o;
   const q=scale[1]*1.93;"""),
 ('energy:26','energy:38'),
 ('k<64','k<86'),('R.range(.065,.194)','R.range(.065,.161)'),
 ('for(let h=-.27;h<=.34;h+=.53)', 'for(let h=-.34;h<=.35;h+=.226)'),
 ('R.range(.121,1.61)','R.range(.22,1.69)'),
 ('R.range(1.79,3.11)','R.range(1.75,2.14)')
])
change('cloth',[
 ('[.006,.019,.021],N.times(dot,a)', '[.032,.102,.122],N.plus(.125,N.times(dot,a))'),
 ('[1,.328,.052],[1,.624,.189]', '[1,.359,.079],[1,.657,.259]'),
 ('[.41,.704,.89]' if False else '.73,1.25)', '.69,1.29)')
])
change('cords',[
 ("N.fog(N.bsdf({'Base Color':[.24,.31,.316],Roughness:.34,Metallic:.49}))","N.fog(N.adds(N.bsdf({'Base Color':[.83,.84,.782],Roughness:.35,Metallic:.26}),N.emit(white,.143)))"),
 ('[metal,dark,hot,hot,dark,metal]','[metal,dark,hot,hot,dark,metal]'),
 ('energy:5.77','energy:72.2'),('range:1.61','range:2.32'),('energy:3*s','energy:6.5*s'),
 ('vessel.scale=[.32,.32,.32]','vessel.scale=[.36,.36,.36]')
])
