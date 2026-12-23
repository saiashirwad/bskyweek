// The Carrier's skin. Coordinates are divided by 10 so every feature is sized in the animal's own units.
import { material } from './core.js';

export function hideMats({ city = [0, -9, 30, 38], power = 1, cool = [0.08, 0.72, 0.95], skin = [0.02, 0.034, 0.044], pale = [0.24, 0.29, 0.3] } = {}) {
  const hide = material('Carrier hide', (N) => {
    const d = N.dat(), cav = N.sep(N.attr('cav').color), a = N.abs(d.a), p = N.vmath('SCALE', N.coord('Object'), undefined, 0.1);
    const n = N.noise(p, 0.9, 8, 0.65).fac, f = N.noise(p, 6, 8, 0.7).fac, [x, y] = N.sep(N.coord('Object'));
    // shoulder patches and pale belly, like its small cousins
    const patch = N.map(N.plus(N.noise(p, 0.55, 6, 0.6).fac, N.minus(0.22, N.times(N.abs(N.minus(a, 0.3)), 1.5))), 0.56, 0.68);
    let c = N.mixc(N.map(n, 0.3, 0.7), N.vmath('SCALE', skin, undefined, 0.5), skin);
    c = N.mixc(N.times(N.times(patch, d.c), 0.5), c, pale);
    c = N.mixc(N.times(N.minus(1, d.c), N.map(n, 0.38, 0.62, 0.25, 0.85)), c, pale);
    const blotch = N.times(N.gt(N.noise(p, 2.4, 5, 0.6).fac, 0.6), N.minus(1, d.c)); c = N.mixc(N.times(blotch, 0.7), c, skin);
    const scars = N.map(N.abs(N.minus(N.noise(N.vmath('MULTIPLY', p, [1.6, 0.5, 1]), 1.3, 3, 0.5).fac, 0.5)), 0.003, 0.014, 1, 0);
    c = N.mixc(N.times(scars, 0.5), c, pale);
    // crust spreading from the city
    const rho = N.math('SQRT', N.plus(N.pow(N.over(N.abs(N.minus(x, city[0])), city[2]), 2), N.pow(N.over(N.abs(N.minus(y, city[1])), city[3]), 2)));
    const crust = N.map(N.plus(N.map(rho, 1, 1.75, 0.42, -0.12), N.noise(p, 3, 7, 0.7).fac), 0.62, 0.7), poly = N.voronoi(p, 14);
    c = N.mixc(N.times(crust, 0.85), c, N.mixc(N.map(poly.dist, 0.1, 0.5), N.ramp(N.sep(poly.color)[0], [[0, [0.22, 0.2, 0.16]], [0.4, [0.2, 0.09, 0.08]], [0.6, [0.07, 0.15, 0.13]], [0.8, [0.28, 0.27, 0.22]]], 'CONSTANT'), [0.02, 0.025, 0.025]));
    c = N.mixc(N.plus(0.3, N.times(cav[1], 0.7)), [0.004, 0.008, 0.01], c);
    // streamlines of living light running out along the wing
    const w = N.noise(p, 0.42, 4, 0.55).fac, w2 = N.noise(p, 1.6, 3).fac, lane = N.plus(N.times(d.b, 6.5), N.plus(N.times(w, 5), N.times(w2, 0.5)));
    const line = N.map(N.abs(N.minus(N.fract(lane), 0.5)), 0.0, 0.035, 1, 0), halo = N.map(N.abs(N.minus(N.fract(lane), 0.5)), 0, 0.22, 0.12, 0);
    const pulse = N.map(N.noise(N.comb(N.times(a, 7), N.floor(lane), N.times(d.b, 2)), 1, 3, 0.6).fac, 0.44, 0.66);
    const v = N.voronoi(p, 7), dots = N.times(N.map(v.dist, 0.05, 0.13, 1, 0), N.gt(N.sep(v.color)[0], 0.6));
    const wing = N.times(N.map(a, 0.2, 0.36), N.map(d.b, 0, 0.05));
    const e = N.times(wing, N.plus(N.times(N.plus(line, halo), pulse), N.times(dots, N.times(pulse, 0.8))));
    const plates = N.pow(N.abs(N.sin(N.times(d.a, 300))), 3), th = N.times(N.pow(d.d, 1.6), N.plus(0.12, N.times(plates, 0.55)));
    const h = N.plus(N.plus(N.times(n, 0.8), N.times(f, 0.35)), N.plus(N.times(N.times(crust, poly.dist), 0.6), N.times(scars, -0.1)));
    const s = N.bsdf({ 'Base Color': c, Roughness: N.map(f, 0.3, 0.7, 0.36, 0.62), 'Coat Weight': N.times(N.minus(1, crust), 0.3), 'Coat Roughness': 0.3, Normal: N.bump(h, 0.6, 1.6) });
    N.out(N.fog(N.adds(s, N.emit(N.mixc(N.map(a, 0.4, 1), cool, [0.16, 0.45, 1]), N.times(N.plus(N.times(e, 1.5), N.times(th, 0.24)), power)))));
  });
  const eye = material('Carrier eye', (N) => N.out(N.fog(N.adds(N.bsdf({ 'Base Color': [0.008, 0.01, 0.012], Roughness: 0.04, 'Coat Weight': 1 }), N.emit([1, 0.75, 0.4], N.times(N.pow(N.minus(1, N.facing(0.5)), 2.5), 0.9))))));
  return [hide, eye];
}
