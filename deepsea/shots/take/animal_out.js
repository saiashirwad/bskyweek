import {solid} from './animal_solid.js';
import {channel,sceneKey} from './rig.js';
import {material,smooth,TAU} from 'core.js';
const {dir}=params;
await ba.session.open({path:dir+'/animal_pre_fin.blend'});
const sc=C.scene;
const veil=D.objects.get('Drift | transparent veil');
const at=fn=>Array.from({length:42},(_,j)=>[442+j*7,fn((441+j*7)/24)]);
const gathering=t=>smooth(22.45,18.46,t);
channel(veil,'location',at(t=>-185-27*(t-22)-115*gathering(t)),0);
channel(veil,'location',at(t=>-55-32*(t-22)+143*gathering(t)),1);
channel(veil,'location',at(t=>136+1.5*Math.cos(t-22)+11.5*smooth(24.8,28.3,t)+56*gathering(t)),2);
channel(veil,'hide_render',[[391,1],[443,1],[444,0],[711,0],[712,1]]);
sceneKey('veil_pass',[[391,0],[444,0],[455,.041],[467,.112],[481,.24],[497,.441],[514,.681],[535,.92],[554,.99],[577,1],[650,.96],[673,.73],[696,.12],[712,0]]);
// Sparse, individually catching plates sit just above the transparent mantle.
const comb=(part)=>material('Mnemiopsis | '+part,N=>{
 const d=N.dat(),t=N.attr('tide_seconds','VIEW_LAYER').fac,sea=N.attr('sea_life','VIEW_LAYER').fac;
 const edge=N.pow(N.facing(.44),1.52),phase=N.plus(N.times(t,-2.6),N.times(24,d.b));
 const gate=N.map(N.sin(N.plus(phase,N.times(7,N.sin(N.times(TAU,d.a))))),-.46,1,.04,1,'SMOOTHSTEP');
 const n=N.geom('Normal'),l=N.abs(N.vmath('DOT_PRODUCT',n,[.45,-.37,.81]));
 const glint=N.map(l,.877,.998,0,1,'SMOOTHSTEP');
 const chord=N.sin(N.plus(N.times(d.a,TAU*8),N.times(d.b,3.8)));
 const folds=N.plus(.78,N.times(.22,chord));
 const reflect=N.plus(N.times(.54,glint),N.times(.26,edge));
 const light=N.times(sea,N.clear());
 const sheen=N.mixc(N.times(glint,.87),[.043,.48,.56],[.43,.79,.89]);
 const power=part==='skin'?N.times(folds,N.plus(.094,reflect)):N.plus(.076,N.times(gate,.73));
 const soft=N.times(N.times(light,d.d),power);
 const mask=N.times(light,part==='skin'?N.plus(.097,N.times(.31,edge)):.031);
 N.out(N.adds(N.glass0(N.mixc(mask,[1,1,1],[.03,.19,.25])),N.emit(sheen,soft)));
},{blend:true});
const skin=comb('skin'),plates=comb('plates');
for(const o of Array.from(sc.objects))if(o.name.startsWith('Tide | Lobed comb')){
 o.material_slots[0].material=skin;o.material_slots[3].material=plates;
}
const swaps=solid();sc.frame_set(560);C.view_layer.update();
const check=await ba.scene.validate({});
if(!check.ok)throw Error(JSON.stringify(check));
await ba.session.save({path:dir+'/animal_out.blend'});
return {check,swaps};
