# City

The three saved Blender files are independent stills. No animation keys. Regenerate the placement and hero mesh caches with `node cache.mjs` and `node detail.mjs` from this folder after changing field.js or blade.js. Render with `./render.sh wave 14 24 100 true` using a fresh image number. The arguments are pose (before, wave or close), image number, sample cap, resolution percentage and whether to save the Blender scene. Shut down bf_city when done.

## Motion handoff

The long axis is local X. The field lives in transverse layers with two unequal circulating poles, a weak radial term and a uniform current. The integrator samples the midpoint of each step. Each swept blade reserves clearance in its own layer. The shot uses 120,371 instances in the camera region, plus the detailed first blade. There is no off-camera million-blade simulation.

For motion, preserve the RNG sequence in city() and cache delay, stuck and tilt alongside each point. Interpolate local X from edge to face using the existing smoothstep in delay. At six seconds its transition spans −12 to 106. Slide both thresholds right with time. The viewing angle drives the polished highlight. The hero responds first, as the drop passes the tip.

The close is a separate study with an extra near group for depth. Reconcile that group with the wide view before moving the camera. Distant haze and the shafts are shader approximations, with actual volume scattering around the drop. Anchor the shaft coordinates in the water before the camera travels. Check the fine edge highlights for temporal shimmer at 24 fps.
