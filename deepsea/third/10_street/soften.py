from pathlib import Path
s=Path("r8/cloth.js").read_text().replace("material('A glint in the distance'", "material('Gold lost in water'")
s=s[:s.index('  const tint=N.ramp(d.b')] + '''  // Half the former diameter at half intensity, with a faint, wider skirt.
  const z=N.add('ShaderNodeCameraData').outputs.get('View Distance');
  const depth=N.map(z,61,161,0,1,'SMOOTHSTEP');
  const tint=N.mixc(depth,gold,[1,.632,.29]);
  const r2=N.times(d.b,d.b);
  const core=N.exp(N.times(-3.54,r2));
  const haze=N.times(.056,N.exp(N.times(-.64,r2)));
  const f=N.times(N.plus(core,haze),N.map(d.b,1.65,2.45,1,0,'SMOOTHSTEP'));
  const light=N.times(N.times(d.a,dim),N.times(f,N.map(depth,0,1,.84,.043)));
  N.out(N.adds(N.glass0(),N.emit(tint,light)));
 },{blend:true,shadow:false});
''' +s[s.index(" const shale="):]
Path('cloth.js').write_text(s)
s=Path('r8/distance.js').read_text().replace(" sc['distantTime']=.001;", " if(sc['distantTime']==null){\n sc['distantTime']=.001;").replace(' for(let k=0;k<86',' }\n for(let k=0;k<86')
s=s.replace('    const tint=R()<.22?R.pick([.024,.962]):R.range(.32,.695);','    // Advance the two former palette draws to preserve every window position.\n    R();R();').replace('g.surf(8,1,(u,v)=>[dx+r*cos(TAU*u)*v,-1.705,dz+r*sin(TAU*u)*v,power,tint,change,phase]','g.surf(10,1,(u,v)=>[dx+2.45*r*cos(TAU*u)*v,-1.705,dz+2.45*r*sin(TAU*u)*v,power,2.45*v,change,phase]')
Path('distance.js').write_text(s)
