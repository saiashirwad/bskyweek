const sc=C.scene,frames=[240,1,60,121,180],turns=[];
const tokens=Array.from(sc.objects).filter(o=>o.name.startsWith('Notched shell')&&o.animation_data);
if(tokens.length!==9)throw Error('Keys for shell calendar missing');
for(const f of frames){
 sc.frame_set(f);C.view_layer.update();
 turns.push(tokens.map(o=>o.rotation_euler[1]));
}
const swing=tokens.map((o,i)=>{const row=turns.map(r=>r[i]);return Math.max(...row)-Math.min(...row)});
if(Math.min(...swing)<.1)throw Error('Shell failed to move');
return {n:tokens.length,swing};
