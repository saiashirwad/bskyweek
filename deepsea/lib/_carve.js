// Carves one asset into its own .blend so scenes can append it.
import { material } from './core.js';
import { carve, warden, fallenHead, WARDEN_BOX, HEAD_BOX } from './sculpt.js';
const { kind, h, dir } = params, T = Date.now();
await ba.session.reset({ width: 640, height: 640, fps: 30 });
const jobs = {
  warden_a: [warden({ seed: 1 }), WARDEN_BOX], warden_b: [warden({ seed: 2, headless: true }), WARDEN_BOX],
  warden_c: [warden({ seed: 3, broken: 1, armless: true }), WARDEN_BOX], warden_d: [warden({ seed: 9, broken: 1 }), WARDEN_BOX],
  head: [fallenHead(), HEAD_BOX],
}[kind];
const ob = await carve(kind, jobs[0], ...jobs[1], h);
await ba.session.save({ path: `${dir}/${kind}.blend` });
return { kind, verts: ob.data.vertices.length, s: (Date.now() - T) / 1000 };
