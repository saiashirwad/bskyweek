const sc=C.scene,h=D.objects.get('Haze | Shaft'),l=D.objects.get('Well | light in the throat');
const captures=[];
for(const f of [325,469,769,781,788,793,805,817]){
 sc.frame_set(f);C.view_layer.update();
 captures.push([f,sc['throat'],l.location[2],l.data.energy,h.location[2],sc['pale_water'],sc['roof_silt'],sc.camera.location.toArray()]);
}
return captures;
