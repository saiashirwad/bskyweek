# The world

The approved scene is `../final/1.blend`. The nine-second, 24 fps shot ends as the swell fills the frame. The last glint in `crest_01.png` was added after the approved timing test `motion_a.mp4`. The change only affects shading on the last swell.

`build.js` places the physical spheres and sky from `heavens.js` and the keyed ocean from `ocean.js`. The seven wave modes each have two shape keys a quarter period apart. The hull rides the same wave phases before descending. The surface shader uses scene property `seconds` to soften, widen and dim the submerged light. `ocean_02.blend` is the scene immediately before the last swell revision. `crest.js` loads that file and adds the reflection and transmission material. The final blend contains all animation and requires only a frame change.
