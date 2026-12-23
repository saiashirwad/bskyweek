from pathlib import Path
def src(n):return Path('r6',n+'.js').read_text()
def save(n,s):Path(n+'.js').write_text(s)
s=src('lane')
s="import {distance} from './distance.js';\n"+s[:s.index(' const remote=')]+' await distance(mats);\n'+s[s.index(' for(const obj of'):];save('lane',s)
s=src('cloth')
s=s.replace('N.out(N.emit(N.mixc(d.b,[1,.29,.041],[1,.568,.169]),d.a));','''const t=N.attr('distantTime','VIEW_LAYER').fac;
  const w=N.map(N.minus(t,d.d),0,.423,0,1,'SMOOTHSTEP');
  const power=N.plus(N.times(d.c,w),N.times(N.minus(1,d.c),N.minus(1,w)));
  const changing=N.map(d.c,0,.5);
  const dim=N.plus(N.minus(1,changing),N.times(changing,N.map(d.c,.5,1,N.minus(1,w),w)));
  const tint=N.ramp(d.b,[[0,[1,.124,.041]],[.32,[1,.31,.043]],[.64,[1,.526,.147]],[1,[1,.868,.678]]]);
  N.out(N.emit(tint,N.times(d.a,dim)));''').replace('  const power=N.plus(N.times(d.c,w),N.times(N.minus(1,d.c),N.minus(1,w)));\n','')
s=s.replace(' return [basalt', ''' const farStone=material('Edges through blue water',N=>{
  const side=N.map(N.vmath('DOT_PRODUCT',N.geom('Normal'),[.75,-.482,.72]),-.6,.87,.24,1);
  const uneven=N.map(N.noise(N.geom(),.18,2).fac,.24,.77,.28,1.08);
  N.out(N.adds(N.fog(N.emit([.013,.062,.096],side)),N.emit([.006,.021,.026],N.times(uneven,side))));
 });
 return [basalt''').replace('fade,seams]','fade,seams,farStone]')
s=s.replace('2.3*scale,4','2.3*scale,2').replace('25*scale,5','25*scale,2').replace('7*scale,4','7*scale,1').replace('p,31,4','p,31,2').replace('p,3.6,5','p,3.6,2')
save('cloth',s)
s=src('cords')
s=s.replace(' const white=', ''' // The sub occupies about 35 pixels. Bake the silhouette once.
 const tmp=D.objects.new('Enamel proxy',vessel.data);C.scene.collection.objects.link(tmp);
 const mod=tmp.modifiers.new('Small white hull','DECIMATE');mod.ratio=.145;
 C.view_layer.update();
 vessel.data=D.meshes.new_from_object(tmp.evaluated_get(C.evaluated_depsgraph_get()));
 D.objects.remove(tmp,{do_unlink:true});
 const white=''')
save('cords',s)
