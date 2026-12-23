from pathlib import Path
s=Path('apartments_08.js').read_text().replace('[.21,.71],[.03,.97],[-.38,.85],[-.47,.47]','[.26,.8],[.05,1.05],[-.44,.95],[-.53,.53]')
s=s.replace('.036+.48*t+.045*sin(PI*t)*sin(8*a),z];','.036+.51*t+.045*sin(PI*t)*sin(8*a),z,t*(.49-.43*sin(a))*(.78+.22*sin(13*a)),0,0,0];')
s=s.replace('{wrapU:true,flip:true});\n  function split','{wrapU:true});\n  function split').replace('  g.mat=10;','  g.mat=12;')
s=s.replace("[[1.12,-.54,.076,.3],[1.26,.006,-.043,.31],[1.09,.53,.039,.265]]","[[1.18,-.503,.05,.275],[1.34,-.038,-.068,.286],[1.16,.467,.039,.25]]")
s=s.replace('   });\n   g.pop();','   },{flip:true});\n   g.pop();')
s=s.replace('1.49,1.86,cz+.206,1.76,.51,.087','1.51,1.88,cz+.204,1.64,.51,.059').replace('1.34,2.04,cz-.106,.113,.32,.69','1.038,2.04,cz-.128,.081,.32,.69')
s=s.replace('1.25*(1-.76*smooth(.48,.9,u))*(.65+.35*v)','1.49*(1-.84*smooth(.41,.786,u))*(.55+.45*v)*(.91+.139*cos(22*u)+.183*noise3(u*22,v*17,2))')
s=s.replace('energy:.72,size:.26','energy:3.7,size:.27').replace('at(cx,-.027,.4)','at(cx,-.101,.367)').replace('energy:2.38,size:.21','energy:4.8,size:.26')
s=s.replace("light('POINT','The fallen chips'", """light('POINT','Foot of the breach',at(cx-.13,.092,cz-.88),{energy:1.1,size:.19,color:[1,.37,.056],range:1.28,shadow:false});
  light('POINT','The fallen chips'""")
Path('apartments.js').write_text(s)
s=Path('build_08.js').read_text().replace(' })\n];',''' }),
 material('The break | reflected light',N=>{
  const p=N.geom('Position'),grain=N.noise(p,4.6,4,.64).fac;
  const glow=N.times(N.dat().a,N.map(grain,.32,.74,.038,.73));
  const shell=N.bsdf({'Base Color':N.mixc(grain,[.006,.005,.004],[.077,.069,.051]),Roughness:.99,'Specular IOR Level':.077,Normal:N.bump(grain,.41,.072),
   'Emission Color':[1,.324,.056],'Emission Strength':glow});
  N.out(N.fog(shell));
 })
];''')
Path('build.js').write_text(s)
