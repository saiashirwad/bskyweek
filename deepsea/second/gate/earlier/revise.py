from pathlib import Path
s=Path('build_03.js').read_text()
s="import {march} from 'march.js';\n"+s
s=s.replace('mid:[.002,.025,.036],high:[.003,.059,.077]', 'mid:[.002,.014,.023],high:[.003,.033,.048],glows:[{dir:[0,-1,.193],color:[.007,.028,.037],power:210}]').replace('density:.0045','density:.0036')
s=s.replace('[16,11,14]', '[26,19,22]').replace('tierH:5.2,bays:[30,36,24]', 'tierH:3.3,bays:[42,51,32]').replace('taper:.964','taper:.99').replace('N.lt(win.val,.34)','N.lt(win.val,.26)').replace('N.times(v,2.3)','N.times(v,1.25)').replace('[71,142,0,1.56]', '[71,142,0,1.4]').replace('[47,-28,2,1.32]','[47,-28,2,1.47]')
s=s.replace("const g=new Geo();\ng.box(0,80", """// Suppress the lit edge of the plaza at the limit of visibility.
{
 const tree=paving.node_tree,N=dsl(tree);
 const out=Array.from(tree.nodes).find(n=>n.bl_idname==='ShaderNodeOutputMaterial');
 const s=out.inputs.get('Surface'),src=s.links[0].from_socket;
 const [x,y,z]=N.sep(N.geom('Position'));
 const fade=N.map(y,234,-90,0,1,'SMOOTHSTEP');
 const dir=N.vmath('SCALE',N.geom('Incoming'),undefined,-1);
 const sea=N.group(D.node_groups.get('DeepColor'),{Direction:dir}).outputs[0];
 const sh=N.mixs(fade,src,N.emit(sea,1));
 const fuel=N.map(y,350,-83,1,0,'SMOOTHSTEP');
 const glow=N.times(N.times(N.map(y,356,350),fuel),N.pow(N.map(N.abs(x),0,10,1,0),1.6));
 const stain=N.times(N.map(N.noise(N.geom('Position'),.69,3).fac,.25,.69,.22,1.3),N.times(.16,glow));
 tree.links.remove(s.links[0]);N.put(out,'Surface',N.adds(sh,N.emit([1,.41,.09],stain)));
}
const g=new Geo();
g.box(0,80""")
s=s.replace("sc.frame_set(169);","""const count=await march(params.root);
sc.frame_set(params.frame??169);""").replace("params.dir+'/gate.blend'","params.dir+'/procession.blend'").replace('return [pic.render_ms','return [count,pic.render_ms')
Path('build.js').write_text(s)
