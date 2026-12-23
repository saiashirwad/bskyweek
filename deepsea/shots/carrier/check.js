const sc=C.scene,s=D.objects.get('vessel'),a=[];
for(let f=121;f<=201;f+=4){sc.frame_set(f);a.push([f,s.rotation_euler.toArray().map(e=>Math.round(57.3*e))]);}
sc.frame_set(133);return {a,w:Array.from(sc.world.node_tree.nodes).map(o=>[o.name,o.type,o.operation??null])};
