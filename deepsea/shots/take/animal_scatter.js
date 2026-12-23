import {wide,sceneKey,channel} from './rig.js';
import {Geo,material,toObject,dsl} from './core.js';
const {dir}=params;
if(params.reload)await ba.session.open({path:dir+'/animal_tune.blend'});
const sc=C.scene,K=D.objects.get('Kingdom');
sceneKey('sun_disc',[[301,1.7],[325,1.32],[372,.55],[425,.13],[469,.046],[589,.037],[712,.012],[755,0]]);
sceneKey('portal_power',[[301,6.15],[325,5.6],[369,4],[469,2.3],[589,2.67],[721,1.8]]);
channel(sc.view_settings,'exposure',[[301,.4],[325,.38],[385,.1],[469,0],[589,0],[733,.04],[793,.08]]);
for(const [j,[q,loc,size,col,power,k]] of [
 ['Shine',[0,355,78],[91,31,91],[1,.57,.215],4.5,.42],
 ['Vault',[0,310,100],[222,48,214],[1,.69,.37],3.6,.14],
 ['Spill',[0,233,83],[356,56,276],[.24,.66,.78],1.5,.046],
 ['Shaft',[0,640,-37],[132,132,125],[1,.51,.15],2,.057]
].entries()){
 const mat=material('Backscatter | '+q,N=>{
  const f=N.pow(N.max(0,N.minus(1,N.facing(.43))),power);
  const b=N.times(f,j===3?k:N.times(k,N.attr('sun_disc','VIEW_LAYER').fac));
  N.out(N.adds(N.glass0(),N.emit(col,N.times(b,N.clear()))));
 },{blend:true});
 const g=new Geo();g.sphere(0,0,0,1,46,32);
 const o=await toObject(g,'Haze | '+q,{mats:[mat]});o.parent=K;o.location=loc;o.scale=size;o.visible_shadow=false;
 if(j===3)channel(o,'hide_render',[[301,1],[665,1],[666,0],[791,0],[792,1]]);
}
const report=wide();sc.frame_set(469);
await ba.session.save({path:dir+'/animal_scatter.blend'});
return {report,validation:await ba.scene.validate({})};
