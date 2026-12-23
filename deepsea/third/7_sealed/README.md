# Sealed

The self-contained scene in `../final/7.blend` runs from frame 1 to 312 at 24 fps. The shot needs only a frame change after loading. The final working version is 10.

The full-size stills are `look_full10_145.png` and `look_full10_253.png`. The 13-second motion test `motion_10.mp4` covers every fourth frame in `../test/7/`. It was rendered from the reopened scene.

During a reserved astra_sleeper session, run `./run.sh build ID` in this directory to rebuild `stage.blend`. The local copies `source.blend` and `avenue_source.blend` supply the cliff and the miniature Warden. The façade layout and camera are in `build.js`. The fitted slabs, fractured edge, beams and room are in `apartments.js`. The keyed lights and water are in `dark.js` and `scatter.js`. The Python revision scripts are historical and do not rebuild the finished shot.
