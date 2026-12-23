# Moon

The shot is staged as stills. See the revision section below for the current selections. One unit equals 10 m. Each Blender file carries its camera, materials, instanced debris, compositor and render settings. Use the three saved scenes independently. The close is an insert study. Its camera and drop are staged separately from the two wide frames.

## Geometry

The middle design on the original sheet grew from nine fronts transported by a shear on the sphere. The rebuilt outer plates are their clipped level sets. Cropped waves, gyroid intersections and smaller competing fronts alternate underneath. Five nested drums carry laminated profiles and a rupture that narrows with depth. Isolated flakes share their layered construction. The eddy uses 33,700 instances of 24 fractured variants, with different heights and concentrations along the two arms.

## Motion for the next round

Rotate each drum as a rigid body about Y by its angular velocity times (seconds − 7.5). From outside in the velocities in radians per second are +0.046, −0.074, +0.093, −0.121 and +0.169. Do not rotate the light path. The polar openings share a minimum radius of 6. The largest angle in the shot is 1.2675 radians, below half a turn. Every axis is vertical simultaneously only at 7.5 s. Partial light can pass on the approach and departure. Use the common clear area to drive the brightness of the scattering volume, internal bounce approximation and crown lights. Advect debris slowly around Z with a radial falloff, preserving gaps. Neither motion nor an exposure curve has been keyed.

Run verify.js in the close scene using the shared runner. It casts twelve vertical rays just inside the bore at every frame from 0 through 240 and also checks the nearest surface to the drop. This samples a full-width channel, not every possible narrow oblique ray.

## Build

Run the shared runner on body.js to reset a session and make the unlit body. The shot's render.sh accepts JSON parameters for id, mode, samples, pct and save with an active bf_moon session containing the body. Use a new id for each image. The original forms.js resets a session to the earlier study. The revised grey pass is gray.js, immediately after body.js. The separate probe.js gives a projected occupancy grid near the crown.

## First round

| Image | Saved scene | Samples | Render seconds |
|---|---|---:|---:|
| look_12.png | before.blend | 12 | 23.59 |
| look_11.png | shaft.blend | 16 | 34.27 |
| look_08.png | close.blend | 12 | 20.63 |

Cycles Metal at 1920 × 1080 and OpenImageDenoise. Times are Baku render_ms, excluding GPU queueing. The close scene is the authoritative version for that still, since subsequent wide-frame work changed lighting and bounce defaults in frame.js. The shaft uses a shaped emissive volume and rim emission to approximate scatter and internal bounce. The open-water wide views can still suggest space. Keep the long, slow refraction and drag cues in the animated pass.

## Director revision

The original close and its lighting remain intact. Open close.blend once and run round.js then backing.js for the revised insert. This adds local Catmull–Clark subdivision to the visible lips and keeps the farther side of each drum. The insert has separate near and far copies. For animation, drive each far-side transform from the corresponding drum. The insert preserves the earlier geometry and is staged independently of the wide fracture.

For the two wides, drift.js builds a fresh body from wide.js. Then use wide.sh with mode shaft or before and a fresh image id. The revised rupture is offset toward the right with a stronger band along each fracture. Through-pores are concentrated near growth fronts. The full-width test on the revised unmodified wide drums still returns only frame 180. The gap lights use four transparent layers to approximate integrated scattering through the narrow spaces. The beam itself uses a volume with increasingly divergent, irregular strands, suspended motes and depth falloff. The six-metre drop spans about a pixel in the wides. Its warm core and halo carry its location. Fine glass detail is visible in the insert.

The revised eddy has 61,500 instanced flakes, with one nominal 300 m fragment, 1,000 at 25–35 m, 24 intermediate pieces and the rest under 10 m. The sizes are the nominal scale before fracture and foreshortening. Extra silt follows the same stream.

| Image | Saved scene | Samples | Render seconds |
|---|---|---:|---:|
| look_14.png | insert.blend | 12 | 33.13 |
| look_17.png | wide_shaft.blend | 14 | 26.40 |
