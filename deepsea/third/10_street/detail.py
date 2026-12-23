from pathlib import Path
def change(name,changes):
 s=Path('r3',name+'.js').read_text()
 for a,b in changes:
  assert a in s, a
  s=s.replace(a,b)
 Path(name+'.js').write_text(s)
change('cloth',[
 ('[.032,.102,.122],N.plus(.125,N.times(dot,a))','[.007,.024,.031],N.plus(.062,N.times(dot,a))'),
 (' return [basalt',''' const fade=material('Where light escapes',N=>{
  const p=N.geom(),v=N.dat().c;
  const a=N.map(N.noise(p,3.32,4,.62).fac,.24,.76,.35,1.18);
  const dot=N.map(N.vmath('DOT_PRODUCT',N.geom('Normal'),[.89,-.18,.81]),-1,.98,.069,1);
  const grain=N.map(N.noise(p,.42,2).fac,.22,.77,.37,1.27);
  const sky=N.emit([.034,.11,.151],N.times(N.times(a,grain),dot));
  const leak=N.emit([1,.451,.179],N.times(N.times(a,v),N.map(N.rand(),0,1,.43,1.19)));
  N.out(N.fog(N.adds(sky,leak)));
 });
 return [basalt'''),
 ('dusk,shale]','dusk,shale,fade]')])
change('masonry',[
 ('level?12:0','level?13:0'),('rough-.046*(1-v)]','rough-.046*(1-v),0,0,k===5?0:.212*(1-v)**4*(1-.44*y)]'),
 ('level===2?3','level===2?5'),('lod===1?32:14','lod===1?32:16'),
 ('[r*1.1,-.37,.03]', '[r*1.1,-.37,.28],[r+.184,-.55,.09]'),
 ('lod?2.28:1','lod?2.64:1'),('(.118+wash*wash*1.51)','(.179+wash*wash*1.81)'),
 (' if(lod===2)return;', ''' if(lod&&big&&k!==5){
  g.mat=9;g.sphere(.117*cos(type+k),.17*sin(k+type),-.38,.087,8,5,{sy:1.4});
 }
 if(lod===2)return;''')])
change('hearth',[
 ('.022+.92/(.34+l*l)', '.009+.71/(.143+l*l*l)'),
 ('(.41+.35*v)','(.163+.397*v)'),
 ('[.063,.39,-1.31]','[.391,.33,-1.31]'),
 ('-.238:.127','-.344:.127'),
 ('h-.045','h-.059'),
 ('i%2?5:4','i%2?2:4'),
 ('.275+i*.145','.296+i*.157')])
change('cords',[
 ('energy:72.2','energy:47.3'),
 (' const cone=new Geo();',''' const amber=light('POINT','Light from the passing lamps',[-1.04,-.559,.33],{energy:8,color:[1,.432,.11],size:.54,range:1.92,shadow:false});amber.parent=vessel;
 const spills=[[1,11],[30,23],[58,8],[94,47],[136,8],[172,56],[207,15],[240,8]];
 keys(amber.data,'energy',spills,{ease:'BEZIER'});
 const cone=new Geo();''')])
change('lane', [
 ('energy:22','energy:16'),('R.range(.22,1.69)','R.range(.13,1.18)'),
 ('.065,.161','.055,.152')])
change('everyday',[
 ('if(i===0)loom(g,R);else basket(g,-1.05,-.431,.407,.197,R);','if(i===1)loom(g,R);else basket(g,-1.05,-.431,.407,i===0?.261:.197,R);')
])
