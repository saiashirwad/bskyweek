from pathlib import Path
def fix(name,*edits):
 s=Path('r1/'+name+'.js').read_text()
 for x,y in edits:
  assert x in s,x
  s=s.replace(x,y)
 Path(name+'.js').write_text(s)
fix('build',('??28','??25'),('shadow:true','shadow:false'),('energy:1140','energy:932'),('energy:690','energy:540'),('density??.027','density??.037'),('start:10','start:14'),('color:[.004,.061,.076]','color:[.005,.078,.103]'),('power:24','power:19'),('strength:.14','strength:.21'))
fix('cloth',('N.bump(h,.48,.054/scale)','N.bump(h,.36,.032/scale)'),('[.011,.021,.028],[.167,.199,.19]','[.009,.017,.02],[.131,.156,.158]'),('[.002,.017,.013],[.063,.193,.124]','[.017,.043,.019],[.174,.329,.116]'),('N.times(d.c,stain)','N.times(1.67,N.times(d.c,stain))'),('N.times(N.times(grain,d.c),N.map(N.rand(),0,1,.65,1.28))','N.times(N.times(grain,d.c),N.map(N.rand(),0,1,.91,1.25))'),('N.times(d.c,.8)','N.times(d.c,.38)'),('N.map(q,.25,.75,4,9)','N.map(q,.25,.75,2.7,7.4)'))
fix('lane',('place(-4.91,11.46,-.16,.48,0,.03,[1.11,1.06,1.05]', 'place(-5.29,10.94,-.23,.67,0,.04,[1.04,1.075,1.08]'),('place(-5.19,11.93,3.05,.44,1,.03,[1.01,1.24,1.10]', 'place(-5.18,12.33,3.57,.84,1,.07,[.996,1.31,1.08]'),('place(-5.16,11.91,-3.43,.52,3,-.06,[1.14,1.06,1.09]','place(-6.27,12.38,-3.68,.86,3,-.16,[1.01,1.16,1.09]'),('place(5.53,12.84,1.59,-.67,2,-.19,[1.16,1.13,1.13]','place(5.92,12.36,1.41,-1.046,2,-.112,[1.15,1.21,.89]'),('place(6.01,13.22,-1.89,-.59,1,.19,[1.07,1.14,1.2]','place(5.13,11.01,-1.82,-.16,1,.09,[1.12,1.07,1.03]'),('place(2.84,14.23,4.15,-.4,0,-.49,[1.21,1.32,1.16]','place(2.47,13.98,4.33,-.25,0,-.39,[1.31,1.14,1.31]'),('place(-3.11,15.26,-4.42,.22,3,.42,[1.21,1.24,1.06]','place(-3.03,14.62,-4.52,.45,2,.46,[1.16,1.27,1.13]'),('energy:7.8','energy:26'),('q=scale[1]*1.48','q=scale[1]*1.93'),('range:2.1','range:2.51'),('[-5.46,11.76,1.85],2.88,1.56,.31','[-4.24,11.04,2.21],2.24,1.45,.64'),('[3.27,13.36,.57],2.81,1.95,-.33','[2.92,11.51,.42],1.81,1.48,-.14'),('k<17','k<12'),('const lod=k<4','const lod=k<2'),('k<3&&R()<.55','k<2&&R()<.42'),('const count=Math.ceil(.284*y/3.23)','const count=Math.ceil(.236*y/3.23)'),('const x=s*(6.78','const x=s*(7.28'),('R.range(76,181)','R.range(63,176)'),('R.range(.102,.343)','R.range(.065,.194)'),('R.range(.064,.95)','R.range(.121,1.61)'),('R.range(-.24,.24)','R.range(-.168,.168)'))
fix('masonry',('const b=1.174','const b=1.174') if False else ('b=1.174','b=.936'),('lod===0?96:lod===1?44:20','lod===0?72:lod===1?32:14'),('big?.687:.494','big?.679:.441'),('if(k===5){','if(k===5){'),('const s=.057+.48*v**1.5*(1+.62*sin(t+.54))*w**.18;',"""const wash=.18+.77*v;
  const a=t+type*.92;
  const s=(.118+wash*wash*1.51)*(.88+.57*sin(a)*w+.26*cos(a*7)*w*w+.22*v);"""),('const shift=R.range(-.28,.28);','const shift=R.range(-.091,.091);'),('loop(g,size,-.074,.043,n/2,0);','''// A scalloped vault, partly screened by the carved jambs and furnishings.
 for(let j=0;j<5;j++){
  const a=TAU*j/5+type*.61;
  g.mat=7;
  g.surf(7,7,(u,t)=>{
   const w=TAU*u,b=a+.24*t;
   const len=r*(.998-.365*t),width=(.029+.023*cos(PI*t))*(1+.41*cos(t*TAU*3));
   return [len*cos(b)+width*sin(w),len*sin(b)+width*cos(w),.364-.49*t,0,0,.012+.043*t];
  },{wrapU:true});
 }
 if(!lod&&big){
  // Woven screen near the inner wall, deliberately off centre.
  for(let i=0;i<9;i++){
   const x=(i-4)*.047-.19;
   g.mat=2;g.tube(samples(10,t=>[x+.019*sin(t*4+i*.4),.56-.28*t-.189*sin(i*.26)*t,.229-.051*t]),.007,4);
   g.mat=4;g.sphere(x+.019*sin(4+i*.4),.28-.189*sin(i*.26),.178,.019,6,4);
  }
 }
'''),('-.721,0,0,flux*(1.12-.622*v+.18*cos(TAU*u))','-.712,0,0,flux*(2.15-1.226*v+.27*cos(TAU*u))'),('if(lod===2)return;','if(lod===2)return;'),('const spread=type%2?.398:.48;','const spread=type%2?.479:.603;'))
fix('everyday',('if(i===0||i===3)','if(i===0)'),('j=0;j<3;j++)bowl','j=0;j<3;j++)bowl'),('-.49,.385','-.49,.445'),('-.703,.315','-.703,.344'),('gardens(g,R,.93,.61,.028,-1.07,.935);','gardens(g,R,.93,.61,.028,-1.07,1.16);'),('R.int(12,27)','R.int(11,20)'),('if(i%2)gardens','if(i%2)gardens'),('k%5?3:6','k%4?3:5'))
fix('cords',('[[0,0,0],[0,0,-len+.12*s]]','[[0,0,0],[0,0,-len+.12*s]]'),('R.range(.61,1.15)','R.range(.54,.985)'),('s*2','s*2') if False else ('4*s,range:2.3','3*s,range:2.3'),('[[ -5.31','[[ -5.31') if False else ('-5.31,10.42,2.06','-5.31,10.42,2.36'),('[-6.41,23.1,-1.71],[5.9,23.23,2.1],1.73','[-6.41,23.1,-1.71],[5.9,23.23,2.1],1.49'),('[-6.75,45,-1.19]','[-6.75,45,-2.19]'),('[8,73,3.57]','[8,73,10.57]'))
