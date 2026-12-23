// Finds a faster way to render the avenue that looks the same. Renders the same frames with each setup and times them.
// Nothing is saved to the scene. Make the folder shots/avenue/test first.
const { root, frames = [60, 200, 288] } = params;
const e = C.scene.eevee, out = `${root}/shots/avenue/test`;
e.use_overscan = true; e.overscan_size = 4;
const info = {
  samples: e.taa_render_samples, raytracing: e.use_raytracing, fastGi: e.use_fast_gi, shadowRays: e.shadow_ray_count, shadowSteps: e.shadow_step_count,
  volumetricTile: e.volumetric_tile_size, volumetricSamples: e.volumetric_samples, volumetricShadows: e.use_volumetric_shadows, overscan: e.use_overscan,
  faces: Array.from(D.objects).filter((o) => o.type === 'MESH' && !o.hide_render).reduce((n, o) => n + o.data.polygons.length, 0),
  shadowLights: Array.from(D.objects).filter((o) => o.type === 'LIGHT' && o.data.use_shadow && !o.hide_render).length,
};
const setups = {
  now: { samples: 24, set: {} },
  s16: { samples: 16, set: {} },
  s16_light: { samples: 16, set: { volumetric_samples: 48, shadow_step_count: 4 } },
};
const result = [];
for (const [name, s] of Object.entries(setups)) {
  const old = {};
  for (const [k, v] of Object.entries(s.set)) { old[k] = e[k]; e[k] = v; }
  for (const f of frames) {
    C.scene.frame_set(f);
    const r = await ba.render.frame({ path: `${out}/${name}_${String(f).padStart(4, '0')}.png`, width: 1280, height: 720, samples: s.samples });
    result.push([name, f, Math.round(r.render_ms)]);
  }
  for (const [k, v] of Object.entries(old)) e[k] = v;
}
return { info, result };
