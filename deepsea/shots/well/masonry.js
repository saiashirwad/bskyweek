// Parts made for the Well: worn paving, arched bridges, lantern medusae.
import { TAU, V, clamp, lerp, smooth, rng, fbm, Geo, material } from 'core.js';
import { bay } from 'ruins.js';

// ---------------------------------------------------------------- paving
// dat.c is a random number per slab
export const paveMat = (name = 'Pave', { pale = [0.2, 0.235, 0.225], dark = [0.02, 0.032, 0.036], silt = [0.15, 0.165, 0.14] } = {}) => material(name, (N) => {
  const p = N.geom('Position'), d = N.dat(), nz = N.sep(N.geom('Normal'))[2];
  const broad = N.noise(p, 0.09, 6, 0.65).fac, mid = N.noise(p, 0.55, 7, 0.68).fac, fine = N.noise(p, 3.4, 6, 0.7).fac;
  let c = N.mixc(N.map(N.plus(N.times(mid, 0.6), N.times(fine, 0.4)), 0.36, 0.64), dark, pale);
  c = N.vmath('SCALE', c, undefined, N.map(N.white(N.comb(d.c, 1.3, 4.1)).val, 0, 1, 0.72, 1.12));
  const crack = N.map(N.voronoi(N.vmath('ADD', p, N.vmath('SCALE', N.noise(p, 1.1, 4).color, undefined, 0.9)), 0.133, 'DISTANCE_TO_EDGE').dist, 0.0, 0.03, 1, 0);
  c = N.mixc(N.times(crack, 0.85), c, [0.004, 0.008, 0.009]);
  const drift = N.times(N.map(N.plus(broad, N.times(N.minus(fine, 0.5), 0.35)), 0.5, 0.6), N.map(nz, 0.5, 0.9));
  c = N.mixc(N.times(drift, 0.8), c, N.mixc(fine, N.vmath('SCALE', silt, undefined, 0.5), silt));
  const turf = N.map(N.plus(N.noise(p, 0.17, 7, 0.74).fac, N.times(N.minus(fine, 0.5), 0.25)), 0.54, 0.6), tuft = N.voronoi(p, 2.6);
  const hue = N.ramp(N.noise(p, 0.05, 2).fac, [[0.3, [0.012, 0.06, 0.05]], [0.48, [0.03, 0.055, 0.025]], [0.58, [0.13, 0.035, 0.03]], [0.72, [0.012, 0.075, 0.08]]]);
  c = N.mixc(turf, c, N.mixc(N.map(tuft.dist, 0.1, 0.6), hue, [0.003, 0.008, 0.008]));
  const h = N.plus(N.plus(N.times(fine, 0.35), N.times(mid, 0.5)), N.minus(N.times(turf, N.minus(1, tuft.dist)), N.times(crack, 0.6)));
  N.out(N.fog(N.bsdf({ 'Base Color': c, Roughness: 0.85, 'Specular IOR Level': 0.3, Normal: N.bump(h, 0.8, 0.45) })));
});

// a slab with its own height, tilt and colour, in the current frame
export const slab = (g, R, x, y, z, w, d, { wear = 1, th = 0.45 } = {}) => {
  g.push(Geo.trs([x, y, z - th / 2 + (R() - 0.6) * 0.16 * wear], [(R() - 0.5) * 0.05 * wear, (R() - 0.5) * 0.05 * wear, (R() - 0.5) * 0.05 * wear]));
  g.box(0, 0, 0, w * R.range(0.9, 0.97), d * R.range(0.9, 0.97), th, { id: R() * 90, taper: 0.965 }); g.pop();
};
export const slabs = (g, R, x0, x1, y0, y1, z, s, { miss = 0.08, edge = 0.3, wear = 1 } = {}) => {
  const nx = Math.max(1, Math.round((x1 - x0) / s)), ny = Math.max(1, Math.round((y1 - y0) / (s * 0.8))), w = (x1 - x0) / nx, d = (y1 - y0) / ny;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const rim = i === 0 || i === nx - 1 || j === ny - 1; if (R() < (rim ? edge : miss)) continue;
    slab(g, R, x0 + (i + 0.5) * w + (j % 2 ? w * 0.12 : -w * 0.12), y0 + (j + 0.5) * d, z, w, d, { wear });
  }
};
export const rubble = (g, R, x, y, z, spread, n, s = 1) => { for (let i = 0; i < n; i++) { const k = s * R.range(0.25, 1) ** 1.6; g.push(Geo.trs([x + R.gauss() * spread * 0.5, y + R.gauss() * spread * 0.4, z + k * 0.25], [R() * 3, R() * 3, R() * 3])); g.box(0, 0, 0, k * 1.5, k, k * 0.8, { id: R() * 90, taper: R.range(0.75, 1) }); g.pop(); } };

// ---------------------------------------------------------------- bridges
// p to q on a rising arch: spandrels of open arcades, slabbed deck, posts and lantern pylons. gone(t) -> 0..1 says what fell.
export function bridge(g, gp, R, p, q, { rise = 12, w = 8, mod = 6.5, deep = 24, gone = () => false } = {}) {
  const dl = V.sub(q, p), L = Math.hypot(dl[0], dl[1]), n = Math.round(L / mod), a = Math.atan2(dl[1], dl[0]), m = L / n, feet = [];
  const up = (t) => rise * (1 - Math.pow(Math.abs(t * 2 - 1), 2)), low = (t) => 2.6 + deep * Math.pow(Math.abs(t * 2 - 1), 2.4);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n; if (gone(t)) continue;
    const broken = gone(t - 1 / n) || gone(t + 1 / n), c = V.add(V.mul(p, 1 - t), V.mul(q, t)), z = c[2] + up(t), tilt = -Math.atan2(up((i + 1) / n) - up(i / n), m), dep = low(t);
    const M = Geo.trs([c[0], c[1], z], [0, 0, a]), T = Geo.trs([0, 0, 0], [0, tilt, 0]);
    g.push(M); g.push(T);
    g.box(0, 0, -0.95, m * 1.03, w, 1.1, { id: 0.3 }); g.box(0, 0, -1.7, m * 1.03, w + 0.9, 0.5, { id: 0.3 });
    for (const s of [-1, 1]) {
      if (broken && R() < 0.6) continue;
      g.box(0, (w / 2 - 0.25) * s, 1.5, m * 1.03, 0.65, 0.32, { id: 0.3 }); g.box(0, (w / 2 - 0.25) * s, -0.1, m * 1.03, 0.75, 0.5, { id: 0.3 });
      for (let k = 0; k < 5; k++) if (R() > 0.1) g.box((k - 2) * m / 5, (w / 2 - 0.25) * s, 0.7, 0.34, 0.34, 1.5, { id: 0.3 });
      g.box(m / 2, (w / 2 - 0.1) * s, 0.8, 1.15, 1.15, 2.9, { id: 0.3 }); g.box(m / 2, (w / 2 - 0.1) * s, 2.5, 1.5, 1.5, 0.35, { id: 0.3 });
      if (i % 4 === 1) { g.box(m / 2, (w / 2 - 0.1) * s, 5, 0.95, 0.95, 5, { id: 0.3, taper: 0.6 }); g.sphere(m / 2, (w / 2 - 0.1) * s, 8.1, 0.75, 12, 8); feet.push(1); }
    }
    g.pop();
    for (const s of [1, -1]) { g.push(Geo.trs([0, (w / 2 - 0.5) * s, -dep - 1.7], [0, 0, s > 0 ? 0 : Math.PI])); bay(g, m, dep, w * 0.42, { id: 0.3, seg: 8, fat: 0.8, top: 0.78, back: false, col: dep > 6 }); g.pop(); }
    // a second order of small arches hanging under the shoulders
    if (dep > 10) for (const s of [1, -1]) for (const e of [-1, 1]) { g.push(Geo.trs([e * m / 4, (w / 2 - 1) * s, -dep - 1.7 - dep * 0.35], [0, 0, s > 0 ? 0 : Math.PI])); bay(g, m / 2, dep * 0.36, w * 0.36, { id: 0.3, seg: 6, fat: 0.7, back: false, col: false }); g.pop(); }
    g.pop();
    gp.push(M); gp.push(T); slabs(gp, R, -m / 2, m / 2, -w / 2 + 0.6, w / 2 - 0.6, 0.02, 1.5, { miss: broken ? 0.45 : 0.06, edge: broken ? 0.6 : 0.08 });
    if (R() < 0.3) rubble(gp, R, 0, R.range(-2, 2), 0.1, 3, 7, 1.1); gp.pop(); gp.pop();
  }
}

// ---------------------------------------------------------------- lanterns
// Translucent tissue loses the reflected sky as the Carrier passes.
// Only the inner bell carries a trace of warmth. The close passes read
// by absorbing light behind them, with a soft rim against dark water.
export function lanternMats(tag,near=false){
  const tissue=[.54,.79,.82],warm=[1,.62,.26];
  const exposure=N=>{
    const tint=near?.15:N.map(N.attr('tint','INSTANCER').fac,0,1,.36,.97);
    return N.times(tint,N.clear());
  };
  const bell=material('Lantern bell '+tag,N=>{
    const d=N.dat(),sky=N.attr('openSea','VIEW_LAYER').fac;
    const rim=N.pow(N.facing(.38),2.6),lip=N.map(d.b,.91,1);
    const ribs=N.pow(N.abs(N.sin(N.times(d.a,Math.PI*8))),12);
    const gleam=N.plus(.015,N.plus(N.times(.042,rim),N.plus(N.times(.016,ribs),N.times(.037,lip))));
    const core=N.times(N.lt(d.d,.92),N.map(d.b,.03,.72,1,0,'SMOOTHSTEP'));
    const scale=exposure(N);
    const pearl=N.emit(tissue,N.times(scale,N.times(sky,gleam)));
    const heart=N.emit(warm,N.times(scale,N.times(.096,core)));
    const film=N.glass0(near?[.76,.8,.81]:[.91,.94,.95]);
    N.out(N.adds(film,N.adds(pearl,heart)));
  },{blend:true});
  const trail=(name,k)=>material(name+' '+tag,N=>{
    const d=N.dat(),sky=N.attr('openSea','VIEW_LAYER').fac;
    const fade=N.pow(N.max(0,N.minus(1,d.b)),1.6);
    const em=N.emit(tissue,N.times(k,N.times(sky,N.times(fade,exposure(N)))));
    N.out(N.adds(N.glass0([.96,.97,.98]),em));
  },{blend:true});
  return [bell,trail('Oral folds',.024),trail('Threads',.041)];
}

// Each flight is four runs of long irregular flagstones. Chip the actual
// corners and vary the crown, leaving drifts just below the worn lips.
export function flights(g,silt,w){
  const R=rng(147);
  const above=Geo.trs([w.x,w.y,w.z+1.72*w.sc],[0,0,w.rot]);
  for(const mesh of [g,silt]) mesh.push(above);
  const flag=(x,y,z,length,width)=>{
    const a=length*.5-.043,b=width*.5-.037;
    const M=Geo.trs([x,y,z+R.range(.11,.21)],[R.range(-.02,.02),R.range(-.012,.012),R.range(-.012,.012)]);
    const id=R()*83, corners=[];
    for(let i=0;i<4;i++){
      const u=[-1,1,1,-1][i],v=[-1,-1,1,1][i],wear=R.range(.09,.44);
      corners.push([u*(a-(i%2?wear:0)),v*(b-(i%2?0:wear))],
                   [u*(a-(i%2?0:wear)),v*(b-(i%2?wear:0))]);
    }
    g.push(M);
    const base=g.n;
    for(let layer=0;layer<3;layer++)for(const [px,py] of corners){
      const bevel=layer===2?R.range(.064,.16):0;
      g.vert(px*(1-bevel/a),py*(1-bevel/b),[-.42,-.105,0][layer]+R.range(-.026,.026),px,py,id,0);
    }
    for(let i=0;i<16;i++){
      const j=i%8===7?i-7:i+1;g.face(base+i,base+j,base+j+8,base+i+8);
    }
    g.face(...Array.from({length:8},(_,i)=>base+16+i));
    g.pop();
  };
  for(const [bx,by,z,ix,iy] of [[2.50,2.26,.643,1.57,1.30],[2.94,2.69,.123,2.51,2.26],[3.38,3.13,-.397,2.95,2.70]]){
    for(let j=0;j<4;j++){
      const side=j%2,half=(side?iy:bx)*w.sc,inner=(side?ix:iy)*w.sc,outer=(side?bx:by)*w.sc;
      const local=Geo.trs([0,-.1*w.sc,z*w.sc],[0,0,j*Math.PI/2]);
      for(const mesh of [g,silt])mesh.push(local);
      silt.surf(32,5,(u,v)=>{
        const x=(u*2-1)*(half-.08),y=lerp(inner+.03,outer-.1,v);
        return [x,y,.055+.145*fbm(x*.29,y*.41,j*4,4)-.06*v,0,0,0,0];
      });
      let x=-half;
      while(x<half-.01){
        const end=half-x<9.4?half:x+R.range(4.7,7.6);
        flag((x+end)*.5,(inner+outer)*.5,0,end-x,outer-inner);x=end;
      }
      if(R()<.58) rubble(g,R,R.range(-half*.7,half*.7),inner+.4,.16,1.85,12,.45);
      for(const mesh of [g,silt])mesh.pop();
    }
  }
  for(const mesh of [g,silt])mesh.pop();
}
