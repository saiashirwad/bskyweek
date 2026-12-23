# Keepers

Shot 8 uses [the closer grip](statue_held.blend). The initial pose remains in [the original asset](statue.blend). They have matching object names and scales. The low base starts at z=0.01 and each figure faces +Y.

| Pose | Stone | Light | Local lamp centre | Height |
|---|---|---|---|---|
| Closer grip | Keeper | Ember | (0, 1.45, 5.05) | 8.02 |
| First version | Keeper | Ember | (0, 1.89, 4.96) | 8.10 |

Append only the desired pair. The distant objects are named `Keeper far` and `Ember far`. Each lamp is a separate unparented sphere of radius 0.5. Apply the same parent transform to both objects, preserving the imported locations. For instances, read the centre from the source Ember and apply the instance transform to it.

The lamps start dark. Key the float property `glow` on the Ember object from 0 to 1. The stone carries the same `dat` cavity and trim channels as the avenue figures. The two stone meshes have 276,560 and 9,380 vertices.

The front, three-quarter and profile studies are in `statue_held_03.png`, with a closer study in `grip_held_03.png`. The studio lights and extra figures exist only in the proof.
