if(params.open)await ba.session.open({path:params.dir+'/'+params.open+'.blend'});
const sc=C.scene,cam=sc.camera,o=D.objects.get('The carrier');
const F=1920*cam.data.lens/cam.data.sensor_width;
const {round,min,max,atan2,PI}=Math;
const r=x=>round(x*100)/100;
const frames=params.frames??[1,37,73,109,145,172,190,249,312];
let h,t;
const results=[];
for(const f of [172,...frames]){
 sc.frame_set(f);C.view_layer.update();
 const dep=C.evaluated_depsgraph_get(),evalObj=o.evaluated_get(dep);
 const mesh=D.meshes.new_from_object(evalObj);
 const m=cam.matrix_world.inverted().matmul(evalObj.matrix_world).toArray();
 const p=new Float32Array(mesh.vertices.length*3);mesh.vertices.foreach_get('co',p);
 D.meshes.remove(mesh);
 const dot=(i,k)=>m[k][0]*p[3*i]+m[k][1]*p[3*i+1]+m[k][2]*p[3*i+2]+m[k][3];
 const xy=i=>[r(960-F*dot(i,0)/dot(i,2)),r(402+F*dot(i,1)/dot(i,2))];
 let left=5000,right=0,top=800;
 for(let i=0;i<p.length/3;i++){
  const x=960-F*dot(i,0)/dot(i,2);
  if(x<left){left=x;if(!results.length)h=i;}
  if(x>right){right=x;if(!results.length)t=i;}
  if(i>=218*455+75*32)top=min(top,402+F*dot(i,1)/dot(i,2));
 }
 const fin=218*455;
 const center=k=>[1,2].map(j=>(p[3*(fin+32*k)+j]+p[3*(fin+32*k+16)+j])*.5);
 const [ay,az]=center(0),[by,bz]=center(74);
 const degrees=atan2(bz-az,by-ay)*180/PI;
 results.push({f,head:xy(h),tail:xy(t),bounds:[r(left),r(right),r(top)],fin:r(degrees)});
}
const parents=Array.from(sc.objects).filter(o=>o.parent?.name==='Sounding').map(o=>o.name);
return {results:results.slice(1),landmarks:[h,t],attached:parents.filter(s=>/Homes|carrier|scar|Hanging|city falls|Aureole|Survey/.test(s))};
