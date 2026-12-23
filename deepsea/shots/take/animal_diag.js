const sc=C.scene;
const assets=Array.from(D.objects).filter(o=>o.type==='MESH'&&(/^(Well \| (Warden|Street|Bridges|Bridge decks|Paving|Piers|Pier tops)|Bay |Tower |Rock |Column |Warden |City$|Colonnade$|Rubble$|Ridge$|Pectoral$|Shell Gate$|Seabed$|head$|Fouling$|Alluvium$|Cloudlets$|Seston$|Outer wards|Broken towers|Windrows|Rubble in|Rooms|Gate script|Beacon haze|Haze |Acorn colonies)/.test(o.name)));
const sizes={};for(const o of assets){
 const n=o.data.name;
 if(!sizes[n])sizes[n]=[o.name,o.data.vertices.length,o.data.loop_triangles.length,0];
 sizes[n][3]++;
}
const lights=Array.from(sc.objects).filter(o=>o.type==='LIGHT'&&o.data.use_shadow).map(o=>[o.name,o.data.use_shadow_jitter,o.data.shadow_maximum_resolution,o.data.shadow_resolution_scale,o.data.shadow_filter_radius]);
return {sizes,lights};
