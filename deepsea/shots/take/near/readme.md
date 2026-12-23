# The pullback

The shared geometry lives in `../near_ruins.js`. It uses the local coordinates of Kingdom. The carrier has a negative X scale. The matrix measured at frame 415 maps a point on the carrier to `[-20*y, 340-20*x, 20*z-48]` in Kingdom.

## Integration

- The avenue calls `nearRuins(params.root,k,{avenue:true})` in `../avenue.js`. It retains the original Drowned arcade, adds the new districts with the existing ruin_reveal timing, and switches each group to opaque shading once its fade is complete.
- In a fresh copy of the pullback city use `await nearRuins(params.root,D.objects.get('Kingdom'))` once, before the Warden and lighting pass. The routine adds the same meshes and materials, recesses the nearby parts of six coarse districts and leaves the far bank alone. The old districts return from frame 554 as distance conceals them. New towers begin settling at 657 and are out of view before the join at 817.
- The surviving waterfront is opaque from 440 and stationary. The original, rising duplicates are hidden. The code checks connected pieces against the view at 440, so closer masonry enters through parallax. Window keys belong to the lighting pass. No new tower emits gold.

## Checks

From shots/take use `../../edit/quiet.sh node near/check.mjs` for the lens clearance. The conservative distances for domes, arcades and columns with their surrounding boulders are 62.4, 30.5 and 34.8 units. The test also checks an enclosing box around each attached relic and weed.

`pull_03.png` compares the approved foreground at 1280 × 720 per source still. Each image is also available separately as `avenue_03_<frame>.png` or `city_03_<frame>.png`. The city stills predate the Warden and lighting pass. The extra `more_boundary_*.png` views check the change at 440 and the wide shot through 816. The combined motion pass is run by the artist publishing the city from `../pull`.

Warm Full HD timings at 16 samples on the first version, in seconds, before the column and waterfront revision. The four samples compare only the ruins work.

| Set | Frame | Original | With ruins | Change |
| --- | ---: | ---: | ---: | ---: |
| Avenue | 311 | 10.43 | 9.62 | −0.81 |
| Avenue | 391 | 8.08 | 7.81 | −0.27 |
| City | 415 | 5.38 | 5.70 | +0.32 |
| City | 483 | 6.72 | 6.63 | −0.09 |

The source runs are `frames_more_{prior,avenue,before,city}_01.json`. Wall times depend on the other render slot.
