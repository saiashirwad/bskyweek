import {light} from 'sea.js';
import {proof} from 'proof.js';
const sc=C.scene;
D.objects.get("Black current").visible_shadow=false;
const o=D.objects.get('Silt skylight')??light('SUN','Silt skylight',[-1200,1400,972],{to:[0,0,0],energy:.61,color:[.49,.69,.79],size:.06,shadow:true});
o.data.energy=params.amount??.61;
return await proof(params,73);
