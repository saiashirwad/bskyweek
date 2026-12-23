# Leave One On — the shaft

The camera is locked in both pictures. All keys use local frame numbers at 24 fps. Each scene contains its own geometry, actions, materials, and light rig. The Blender files can be opened and rendered in arbitrary frame order.

| Picture | Scene | Frames | Reference |
| --- | --- | --- | --- |
| Against the stream | `stream.blend` | 1–264 | `look_05.png` at 121 |
| The gift, shared cast | `gift.blend` | 1–408 | `look_06.png` at 217, `look_07.png` at 273 and `look_09.png` at 333 |
| The gift, stand-in | `gift_model.blend` | 1–408 | `motion_2.mp4` |

## Animation

The city uses a continuous helical street. The same animated points carry the families and their lamp halos. The street lights lead the windows into darkness, from the inside to the outermost visible edge. The traveller slips through the central gap in the lowest ring. The most sensitive section is frames 147–172. The tiny lamp should stay clear of the plinths throughout.

The camera and shaft stay fixed. The shared figure uses the round hood from the eighth cast build and seven percent of the floating pose to keep the robe straight. The iris finds the traveller at 193. Gold runs inward along the fibres from 205 to 265. The lamp is dark from 121 through 264 and reaches its first peak at 268. The bow starts at 289. The iris fibres hold their afterglow through the bow. The membrane closes from 313 through 385. Its returning edge follows the socket, with curvature and a double fold shaped by `fold.js`. The veins diffuse in tissue coordinates. An amber falloff around the iris simulates light transmitted through the sheet. The cleft dims into the cold socket, leaving the reflection of the lamp. The spot on the membrane follows the projected lamp position.

The final cast motion test is `gift_motion.mp4`, beginning at 193 and ending at 407 inclusive. The matching frames are in `proof2/`. The earlier full-length `motion_2.mp4` is the stand-in reference.

## Rebuilding

With the studio slot reserved and `astra_sleeper` running, `./study.sh stream 08 '"save":true'` rebuilds picture 1. `./study.sh gift 08 '"save":true'` rebuilds picture 2 with the current shared cast. Both start from `source.blend`, the copy made before the city was restored. The numbered scenes in the final queue are separate copies.

Use `./study.sh look gift_08 '"frames":[217,273,324,369,384]'` on the open scene for full-size checks. For roughs, `./study.sh rough 2 '"number":2,"samples":8'` reads the saved scene and skips existing frames. Move any previous version of that picture's rough sequence aside before changing casts. Pass `"proxy":true` to use the stand-in. Run `./reel.sh 2` to check the frame sequence and make a 12 fps preview and contact sheet.
