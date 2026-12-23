# Archive • look development

The third silhouette in forms_01.png opens into two unequal curls. The short one passes overhead. The long one turns into the haze. Of 24,331 existing lenses, 2,981 hold no live record, including 1,697 clouded ones. The central drop carries four intertwined families of deformed Hopf fibres, one per sea. The other twenty shapes combine knots, ruled surfaces and recursive growth.

| Still | Blender source | Time | Samples | Render |
| --- | --- | --- | --- | --- |
| look_09.png | archive_03s.blend | 3 s | 36 | 14.54 s |
| look_10.png | archive_05s.blend | 5 s | 48 | 19.86 s |
| look_11.png | archive_10s.blend | 10 s | 40 | 16.54 s |

Cycles Metal, OpenImageDenoise, 1920 × 1080, AgX Medium High Contrast. These are Baku render times. Building geometry from scratch adds 22–33 seconds once per scene. Use the saved scenes for subsequent frames. The exact build parameters are in frames.sh, which writes the named stills again if rerun.

## Motion handoff

These are still scenes. Ease Return, Four seas and Near glow down to (0, 0, 3.25) by 4 s. Collapse the fading wake into the surface of the drop as it settles. Hold two seconds. In Conductive filaments animate the distance ramp from the landing point through 146–161 units at 10 s and out past the visible field by 12 s. Raise water radiance and bloom into the cut. The missing records have no filament geometry. Keep instance ordering fixed so the tints stay stable.

The haze and shafts use procedural shading, with ray-traced glass and mirror reflections. Camera positions in the distance falloff and the near glint source are per-still constants. Drive them from the moving camera and drop for animation. The distant lattice needs a motion test for shimmer. The close and wide records have different mesh densities, so use one consistent level of detail through the camera move.
