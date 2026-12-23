const sc=C.scene;
return [1021,1090,1141,1163,1181,1201].map(f=>{
 sc.frame_set(f);C.view_layer.update();
 const lights=Array.from(sc.objects).filter(o=>o.type==='LIGHT'&&!o.hide_render&&o.data.energy>0&&!/Lamp|Beacon|vessel/.test(o.name)).map(o=>[o.name,Math.round(o.data.energy*100)/100]).slice(0,28);
 return [f,sc['depth_lighting'],sc['roof_silt'],sc['well_exterior'],lights];
});
