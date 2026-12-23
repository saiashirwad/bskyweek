await ba.session.open({path:params.root+'/shots/well/scene.blend'});
const sc=C.scene;
return {lights:Array.from(D.lights).filter(l=>l.energy>5000).map(l=>[l.name,l.energy]),props:sc.keys(),cam:sc.camera.name,ex:sc.view_settings.exposure,gi:sc.eevee.use_raytracing,vol:sc.eevee.volumetric_end};
