const {dir}=params,sc=C.scene;
const old=['Tradesmen','Scars','Barnacle colonies','Grains','Spilling silt'];
for(const k of old){
 const ob=D.objects.get(k);
 if(!ob.hide_render)throw Error('Old mesh still live: '+k);
 ob.hide_viewport=true;
}
sc.eevee.use_overscan=true;sc.eevee.overscan_size=4;sc.eevee.taa_render_samples=16;
sc.frame_start=1;sc.frame_end=240;sc.render.fps=24;sc.frame_step=1;
sc.render.resolution_x=1280;sc.render.resolution_y=720;sc.render.resolution_percentage=100;
sc.frame_set(187);C.view_layer.update();
await ba.session.save({path:dir+'/scene.blend'});
await ba.session.open({path:dir+'/scene.blend'});
const s=C.scene,c=s.camera,r=s.render,e=s.eevee,orb=D.objects.get('Last lamp'),points=[];
for(let f=1;f<=240;f++){
 s.frame_set(f);C.view_layer.update();
 const p=c.matrix_world.inverted().matmul(orb.matrix_world.translation);
 const x=.5+p[0]/(-p[2])*c.data.lens/c.data.sensor_width,y=.5-p[1]/(-p[2])*c.data.lens/c.data.sensor_width*16/9;
 if(!(p[2]<0&&x>0&&x<1&&y>0&&y<1))throw Error('Lamp out of view at '+f);
 if([1,61,133,187,193,217,232,240].includes(f))points.push([f,+x.toFixed(3),+y.toFixed(3)]);
}
s.frame_set(187);
const val=await ba.scene.validate({});
const state={points,validation:val,overscan:e.use_overscan,padding:e.overscan_size,samples:e.taa_render_samples,size:[r.resolution_x,r.resolution_y],lens:c.data.lens,frames:[s.frame_start,s.frame_end],fps:r.fps,external:Array.from(D.libraries).map(l=>l.filepath)};
if(!val.ok||!e.use_overscan||e.taa_render_samples!==16||r.resolution_x!==1280||r.resolution_y!==720)throw Error(JSON.stringify(state));
return state;
