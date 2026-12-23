// Renders a frame range of the live scene one frame at a time and skips frames that already exist, so it can resume.
// frame_set comes before each render so that keyed exposure is current.
const { dir, from, to, step = 1, width = 1280, height = 720, samples = 16 } = params;
const ms = [];
for (let f = from; f <= to; f += step) {
  const path = `${dir}/frame_${String(f).padStart(4, '0')}.png`;
  if (fs.exists(path)) continue;
  C.scene.frame_set(f);
  const r = await ba.render.frame({ path, width, height, samples });
  ms.push(Math.round(r.render_ms));
}
ms.sort((a, b) => a - b);
return { rendered: ms.length, median_ms: ms[ms.length >> 1], slowest_ms: ms[ms.length - 1] };
