const sc=C.scene,mesh=D.objects.get('Abyss | veil').data.shape_keys;
const result=[];
for(const f of [1201,1386,1387,1391,1397,1401,1405,1411,1417,1418,1645]){
 sc.frame_set(f);
 const offsets=[mesh.key_blocks.get('Into the fold').value,sc['veil_cooling'],sc['veil_wet']];
 if((f<=1387||f>=1417)&&offsets.some(v=>v!==0))throw Error('Unexpected influence at '+f+JSON.stringify(offsets));
 result.push([f,...offsets]);
}
return result;
