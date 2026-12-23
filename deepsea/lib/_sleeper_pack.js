// Packs carved PLYs into an asset .blend. params: { items: [[ply, name], ...], out }
await ba.session.reset({ width: 64, height: 64, fps: 30 });
const r = [];
for (const [p, name] of params.items) {
  bpy.ops.wm.ply_import({ filepath: p, forward_axis: 'Y', up_axis: 'Z', import_attributes: true });
  const o = C.view_layer.objects.active, m = o.data, n = m.vertices.length, d = new Float32Array(n * 4), t = new Float32Array(n); o.name = name; m.name = name;
  ['da', 'db', 'dc', 'dd'].forEach((k, j) => { m.attributes.get(k).data.foreach_get('value', t); for (let i = 0; i < n; i++) d[i * 4 + j] = t[i]; });
  for (const k of ['da', 'db', 'dc', 'dd']) m.attributes.remove(m.attributes.get(k));
  m.attributes.new({ name: 'dat', type: 'FLOAT_COLOR', domain: 'POINT' }).data.foreach_set('color', d);
  if (m.attributes.get('sharp_face')) m.attributes.remove(m.attributes.get('sharp_face'));
  m.materials.clear(); m.update(); r.push([name, n]);
}
await ba.session.save({ path: params.out });
return r;
