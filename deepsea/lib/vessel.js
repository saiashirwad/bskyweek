// The visitor: a small, blunt research sub. About 2.4 units long, nose toward +Y, origin at its centre.
import bpy from 'bpy';
import { TAU, lerp, smooth, Geo, toObject, material } from './core.js';
import { light, beam } from './sea.js';
const D = bpy.data;

export async function vessel({ at = [0, 0, 0], heading = 0, pitch = 0, scale = 1, lamp = [1, 0.86, 0.66], power = 900, beamLen = 22, beamK = 0.5, aim = [0, 1, -0.12], angle = 34 } = {}) {
  const paint = material('Sub paint', (N) => {
    const p = N.coord('Object'), n = N.noise(p, 5, 6, 0.65).fac, z = N.sep(p), panel = N.max(N.lt(N.fract(N.times(z[1], 2.6)), 0.025), N.lt(N.abs(z[2]), 0.006));
    const c = N.mixc(N.map(n, 0.5, 0.68), [0.42, 0.43, 0.4], [0.1, 0.09, 0.075]);
    N.out(N.fog(N.bsdf({ 'Base Color': N.mixc(panel, c, [0.02, 0.02, 0.02]), Metallic: 0.35, Roughness: 0.42, Normal: N.bump(N.minus(N.times(n, 0.3), panel), 0.4, 0.02) })));
  });
  const dark = material('Sub dark', (N) => N.out(N.fog(N.bsdf({ 'Base Color': [0.025, 0.03, 0.033], Metallic: 0.8, Roughness: 0.4 }))));
  const hot = material('Sub lamp', (N) => N.out(N.fog(N.emit(lamp, 40))));
  const red = material('Sub beacon', (N) => N.out(N.fog(N.emit([1, 0.12, 0.05], 22))));
  const glass = material('Sub glass', (N) => { const f = N.facing(0.3); N.out(N.fog(N.adds(N.bsdf({ 'Base Color': [0.01, 0.015, 0.02], Roughness: 0.04 }), N.emit([1, 0.72, 0.4], N.times(N.pow(N.minus(1, f), 2), 1.7))))); });
  const g = new Geo();
  g.push(Geo.along([0, 0, 0], [0, 1, 0]));
  g.lathe([[0.02, -1.2], [0.16, -1.16], [0.3, -0.95], [0.44, -0.6], [0.52, -0.1], [0.53, 0.3], [0.5, 0.62], [0.47, 0.66]], 40, { mod: (th) => 1 + 0.06 * Math.cos(th * 2) });
  g.mat = 1; g.lathe([[0.5, 0.6], [0.55, 0.62], [0.55, 0.72], [0.47, 0.74]], 40);
  g.mat = 4; g.lathe([[0.47, 0.7], [0.45, 0.85], [0.36, 1.03], [0.2, 1.14], [0.001, 1.18]], 40);
  g.pop();
  g.mat = 1;
  for (const s of [-1, 1]) {
    g.box(0.62 * s, -0.55, 0.02, 0.36, 0.42, 0.05);                                    // stub wings with thrusters
    g.push(Geo.along([0.84 * s, -0.6, 0.02], [0, 1, 0])); g.lathe([[0.12, -0.24], [0.17, -0.2], [0.18, 0.1], [0.14, 0.2], [0.1, 0.16], [0.09, -0.2]], 20); g.pop();
    g.tube([[0.34 * s, 0.7, -0.5], [0.34 * s, -0.7, -0.56]], 0.045, 8); g.tube([[0.34 * s, 0.35, -0.5], [0.3 * s, 0.35, -0.3]], 0.03, 6); g.tube([[0.34 * s, -0.4, -0.55], [0.3 * s, -0.4, -0.3]], 0.03, 6);
    g.tube([[0.2 * s, 0.6, 0.5], [0.36 * s, 0.86, 0.56]], 0.03, 6);
  }
  g.box(0, -0.15, 0.6, 0.26, 0.7, 0.26, { taper: 0.75 }); g.box(0, -0.9, 0.42, 0.05, 0.42, 0.5, { taper: 0.6 }); g.box(0, -0.9, -0.3, 0.05, 0.36, 0.34);
  g.tube([[0, -0.3, 0.7], [0, -0.32, 1.15]], 0.012, 6); g.tube([[0.07, -0.1, 0.7], [0.07, -0.1, 0.98]], 0.01, 6);
  const L = [[0.36, 0.88, 0.57], [-0.36, 0.88, 0.57], [0.3, 0.76, -0.42], [-0.3, 0.76, -0.42]];
  for (const p of L) { g.mat = 1; g.push(Geo.along(p, [0, 1, -0.1])); g.lathe([[0.03, -0.12], [0.075, -0.08], [0.085, 0.02]], 14); g.mat = 2; g.lathe([[0.076, 0.012], [0.05, 0.03], [0.001, 0.036]], 14); g.pop(); }
  g.mat = 3; g.sphere(0, -0.32, 1.17, 0.028, 8, 6); g.mat = 2; g.sphere(0.84, -0.86, 0.02, 0.02, 6, 4); g.sphere(-0.84, -0.86, 0.02, 0.02, 6, 4);
  const ob = await toObject(g, 'Vessel', { mats: [paint, dark, hot, red, glass], sharp: 40 });
  const root = D.objects.new('Vessel root', null); bpy.context.scene.collection.objects.link(root); ob.parent = root;
  const a = [0, 1, 2].map((i) => aim[i]);
  for (const [i, x] of [[0, 0.3], [1, -0.3]]) {
    const s = light('SPOT', 'Vessel spot ' + i, [x, 1.0, 0.1], { to: [x + a[0] * 9 + x * 2, 1 + a[1] * 9, 0.1 + a[2] * 9], energy: power, color: lamp, angle, blend: 0.55, size: 0.08 }); s.parent = root;
    if (beamK > 0) await beam('vessel ' + i, [x, 1.0, 0.1], [a[0] + x * 0.22, a[1], a[2]], { len: beamLen, r0: 0.09, r1: beamLen * Math.tan(angle * Math.PI / 360) * 0.72, color: lamp, strength: beamK, parent: root, grain: 0.45 });
  }
  const fill = light('POINT', 'Vessel glow', [0, 1.3, 0.3], { energy: power * 0.04, color: lamp, size: 0.3 }); fill.parent = root;
  root.location = at; root.rotation_euler = [pitch, 0, heading]; root.scale = [scale, scale, scale];
  return root;
}
