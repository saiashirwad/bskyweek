// Carves the Well's great Warden at a finer grain than warden_a.blend and saves it to assets/well_hero.blend. Run once:
// ba --session well script - --module_paths lib --params '{"root":"..."}' < lib/well_carve.js
import { carve, warden, WARDEN_BOX } from './sculpt.js';
await ba.session.reset({ width: 640, height: 360, fps: 30 });
const t0 = Date.now(), o = await carve('well_hero', warden({ seed: 1, wear: 0.38 }), ...WARDEN_BOX, 0.034, { relax: 1 });
await ba.session.save({ path: `${params.root}/assets/well_hero.blend` });
return { ms: Date.now() - t0, polys: o.data.polygons.length };
