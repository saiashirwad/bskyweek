await ba.session.open({path:params.dir+'/vault_final.blend'});
const m=D.objects.get('Homes | a light in every hand').data;
const panes=[m.vertices.length,m.materials[0].name,Array.from(m.attributes).map(o=>o.name)];
const list=D.libraries.load(params.root+'/third/final/3.blend',{objects:['Ridge']}).objects;
const report=[];
for(const o of list){
 if(!o)continue;
 const me=o.data,v=new Float32Array(me.vertices.length*3);me.vertices.foreach_get('co',v);
 const pos=(i,j)=>Array.from(v.subarray((857*j+i)*3,(857*j+i)*3+3)).map(x=>Math.round(x*10)/10);
 report.push([o.name,me.vertices.length,me.materials[0]?.name,Array.from(me.attributes).map(a=>a.name),[0,80,130,170,222,275,318].map(j=>[pos(240,j),pos(430,j),pos(598,j)])]);
}
return {panes,report};
