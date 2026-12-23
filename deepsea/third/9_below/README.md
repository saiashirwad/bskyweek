# What was shaking

The last lit city hangs above the graves of three other carriers. Sand spills off the seabed. The carrier makes a single effort to climb, and the entire graveyard rolls off a much larger animal's back. Cut as the crest reaches the belly. Black follows in the edit.

## Picture

The camera holds for 312 frames at 24 fps, 1920 × 804. The delivery scene is `../final/9.blend`. Its animation is stored in the file, so frames can render in any order without a simulation or warmup.

| Frames | Action |
| --- | --- |
| 1–139 | The carrier glides left and rises a little. The tail settles and the fin slowly turns. |
| 140–159 | Silt lifts between the ribs. |
| 160–173 | The ground begins to turn. |
| 174–241 | The fluke rises, then drives down. The jaw arches start to tip. |
| 242–312 | The carrier gains height. Gold moves across the widening seams below it as the crest overtakes the carrier. |

## Construction

`build.js` starts from `city.blend`, a private copy of shot six. `abyss.js` builds the water and the first pass of the carrier. The resulting scene, including the approved graveyard and armoured back, is `vault_final.blend`.

`floor.js` defines the slope and timing shared by the floor, the shells and the wrecks. `fault.js` shapes the sand, drifts and suspended sediment. `graves.js` supplies the overturned skeletons, their scattered cities and the sliding masonry. `carapace.js` builds the staggered plates and the taller central row, then opens their seams with a separate shape key.

`retake.js` opens that base and replaces the animal. `distance.js` samples the flank, scar and limpets in shot three. It adds six curtains of falling sediment, strands of weed and a breath before the stroke. The chest leads the tail by nineteen frames. `windows.js` fits three smaller panes to each old window and beds the near foundations in the shoulder.

## Final glide

`glide.js` opens the approved carrier in `before_glide.blend`, a copy of `aged_03.blend`. It moves the animal, city and suspended material together. The tail settles before the stroke, the chest follows, and the fin turns through 9°. Each strand's free end trails by 24 to 48 frames. The new animation reaches zero at frame 190. The reopened `glide_02.blend` matches the delivered scene byte for byte. The checked frames 190 and 312 match the earlier renders pixel for pixel.

`glide_six.png` shows frames 1, 37, 73, 109, 145 and 172 in reading order. `glide_carrier_73.png` is a native-resolution crop. `glide_check.js` projects the same two silhouette vertices through the camera at each pose. `glide_positions.csv` reports those coordinates in pixels from the top left. `anchors.js` checks the shoulder and the 266 attachments. Full frames use the prefix `glide_02_`.

## Earlier reviews

`carrier_ten.png` and the `last_` pictures show the approved skin and stroke before the glide.

The earlier `motion_final.mp4` and 78 samples in `../test/9/` show the approved ground movement with the first carrier. `check_motion.py` checks that 6 fps sequence for abrupt changes.
