# The city comes to life

The approved scene is `../final/6.blend`. Use frame 217 for nine seconds. The final timing is visible in `motion_final.mp4` and `../test/proof_6.png`. Earlier stills, including `six_4s.png`, use the shorter wave. The final nine-second still is `six_final_09s.png`.

`build.js` loads the gate, stonework, distant statues and masonry from `source.blend`, a private copy of `animal_out.blend`. Everything is in Kingdom coordinates. The avenue points along positive Y and meets the shell at Y = 410. The centre of the shaft is (0, 640). The animal’s shape key makes one slow stroke during the flight.

`../lib/city_wake.js` builds the surrounding districts. `Homes | private courtyards` holds the walls, roads, galleries and shaft. `Homes | a light in every hand` is one mesh of 56,188 panes and street lights. Each quad has a constant arrival time, colour and power in its point colour attribute `dat`. `Homes | light held in the water` provides the glow. The material reads the keyed scene property `tide_of_light`. Negative times keep the avenue lit. On the shaft, arrival also depends on depth so the lowest rows glow last.

To use the unlit architecture elsewhere, omit the panes and glow objects. Give the other meshes unlit stone because the Shale material also simulates light reflected from the avenue. The back, water, vessel and camera are separate.

## Window timing revision

The current render scene includes the pass in `wave.js`. Use `motion_wave.mp4` or `../test/6/` for the revised motion and `look_11_145.png` for the passing glow. The earlier `motion_final.mp4` documents the previous window timing. The source copy `before_wave.blend` and its test frames in `test_before_wave/` are preserved.

The `rise` attribute stores onset, duration and flicker per pane. The original tide determines the half-bright times. The additional water glow ends by frame 214. Camera, architecture, opening lights and final illumination are unchanged.

## Final persistent glow

The latest published scene uses `gold.js` on `before_gold.blend`, the preserved window timing revision. Earlier motion previews show the glow fading all the way out and are superseded for frames 43 onward. Queue-quality checks are `gold_02_130.png`, `gold_02_166.png`, `gold_02_202.png` and `gold_02_262.png`. The first changed frame is 43. The 190 wider pools hold 65% of peak with a slow 5% oscillation. The earlier note on the water glow ending at 214 applies only to the previous cut.
