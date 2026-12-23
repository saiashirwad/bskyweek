from pathlib import Path
p=Path('hearth.js')
s=(Path('r4')/p).read_text()
s=s.replace(' // Narrow reveal', ''' // Receding courses and narrow joints in a fluted alcove behind the lamp.
 for(let i=0;i<=14;i++){
  const a=TAU*i/15+.015;
  g.mat=4;g.tube(chain(12,t=>{
   const r=.275+.648*t,b=a+.16*t;
   return [r*cos(b),r*sin(b),-1.976+.147*r**3];
  }),.008,4);
 }
 for(const r of [.296,.802,.834]){
  g.mat=2;g.tube(chain(46,t=>[r*cos(TAU*t),r*sin(TAU*t),-1.974+.147*r**3]),.015,6);
 }
 // Narrow reveal''')
s=s.replace('g.mat=2;\n const shelf','g.mat=2;\n const shelf')
p.write_text(s)
p=Path('everyday.js')
s=(Path('r4')/p).read_text().replace(' line(g,samples(16,t=>at(t,0)),.019);',''' // The two corners are tied back to the houses and the overhead line.
 const top=origin[0]<0?[[-4.82,11.05,2.31],[-1.32,12.29,1.81]]:[[3.93,12.09,1.75],[5.06,11.94,.83]];
 for(let k=0;k<2;k++)line(g,samples(10,t=>at(k,0).map((q,i)=>lerp(q,top[k][i],t)-(i===2?.075*sin(PI*t):0))),.016);
 line(g,samples(16,t=>at(t,0)),.019);''')
p.write_text(s)
