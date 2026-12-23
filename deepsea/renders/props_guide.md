# Deep Sea Week prop library

All dimensions are local X × Y × Z in scene units. One unit is about four metres. Asset transforms are identity.

[vessel.blend](/Users/texoport/.t3/projects/bskyweek/deepsea/assets/vessel.blend) · [relics.blend](/Users/texoport/.t3/projects/bskyweek/deepsea/assets/relics.blend) · [kelp.blend](/Users/texoport/.t3/projects/bskyweek/deepsea/assets/kelp.blend)

| Mesh | Subject | Dimensions | Vertices |
|---|---|---|---:|
| vessel | Three-person research submersible | 2.084 × 2.434 × 1.684 | 152,932 |
| relic_00 | Funerary barge, scallop prow toward +Y | 2.317 × 7.45 × 3.297 | 144,403 |
| relic_01 | Rounded stele, blank script panels facing +Y | 2.544 × 1.474 × 4.555 | 70,620 |
| relic_02 | Shell brazier | 2.151 × 2.154 × 2.117 | 85,246 |
| relic_03 | Tall amphora | 1.057 × 1.009 × 1.916 | 68,168 |
| relic_04 | Broken amphora and fallen neck | 1.168 × 0.89 × 1.064 | 41,656 |
| relic_05 | Lamp bearer’s hand | 2.65 × 4.433 × 2.251 | 80,500 |
| relic_06 | Fallen arch fragment | 6.887 × 3.065 × 1.226 | 67,388 |
| relic_07 | Fractured dome and oculus | 6.88 × 6.69 × 2.831 | 116,272 |
| relic_08 | Seated Warden shrine facing +Y | 3.395 × 2.71 × 4.802 | 139,796 |
| relic_09 | Stair and broken balustrade, rising toward −Y | 4.541 × 4.857 × 2.989 | 65,920 |
| relic_10 | Fallen column drums | 5.191 × 2.615 × 2.208 | 83,280 |
| relic_11 | Interlocked chain | 5.816 × 1.677 × 1.679 | 37,432 |
| kelp_00 | Giant kelp, 1 stipe | 5.454 × 8.721 × 14.6 | 31,995 |
| kelp_01 | Giant kelp, 2 stipes | 5.343 × 8.11 × 17.9 | 43,152 |
| kelp_02 | Giant kelp, 2 stipes | 5.522 × 11.534 × 21.8 | 51,192 |
| kelp_03 | Giant kelp, 3 stipes | 7.227 × 11.306 × 24.6 | 56,721 |
| kelp_04 | Giant kelp, 1 stipe | 7.249 × 10.64 × 27.4 | 38,025 |
| kelp_05 | Giant kelp, 3 stipes | 4.953 × 14.425 × 29.8 | 57,927 |
| weed_00 | Trailing weed curtain | 1.686 × 1.331 × 3.2 | 23,750 |
| weed_01 | Trailing weed curtain | 2.798 × 1.669 × 4.7 | 29,350 |
| weed_02 | Trailing weed curtain | 3.127 × 1.335 × 6.2 | 31,566 |
| weed_03 | Trailing weed curtain | 4.047 × 1.759 × 7.9 | 37,448 |

## Lighting the sub

The nose points along +Y. The asset contains lamp faces only. Parent the four scene spotlights to the vessel. Positions are reflector centres. Move spot origins 0.01 units along each normal for clearance.

| Local centre (x, y, z) | Local unit direction (x, y, z) |
|---|---|
| -0.36, 0.91, 0.486 | -0.064403, 0.990816, -0.118898 |
| -0.421, 0.915, -0.333 | -0.063007, 0.969345, -0.237489 |
| 0.36, 0.91, 0.486 | 0.064403, 0.990816, -0.118898 |
| 0.421, 0.915, -0.333 | 0.063007, 0.969345, -0.237489 |

Material slots in order are Sub paint, Sub dark, Sub lamp, Sub beacon, Sub glass, Sub interior. Keep both acrylic surfaces transmissive. The interior slot drives the instrument displays and cabin ring. Pilot and seats use the first two materials. The beacon slot covers the mast and two aft markers.

## Shading and placement

Every mesh has a point-domain FLOAT_COLOR attribute named dat. For the sub and stone, RGB stores clearance at 0.14 and 0.75 units and normalized height. Alpha marks carvings and script panels on stone. The clearance approximation uses a 0.032-unit voxel grid. For kelp and weed, RGBA stores position across each blade, progress along the plant, random blade variation, and bladder mask.

Stone rests on Z = 0. Kelp rises from Z = 0 and bends toward +Y. Weed hangs below Z = 0. All pieces are static. The clay lineup scales each relic to fit its cell.

## Verification

Reopened the libraries and checked all 23 meshes for edge closure, consistent winding, positive signed volume of each component, unused vertices, attribute type and domain, heights and vertex counts. Parts such as bolts and carved mouldings overlap intentionally. These checks do not test for every intersection between parts.

The most useful follow-up is a shot-specific test of acrylic reflections and interior exposure with the production water shader. The pilot is modeled for silhouette. The hanging plants have no animation rig. Sink their upper attachment roots slightly into stone when dressing the statues.

## Previews

[sub_05](/Users/texoport/.t3/projects/bskyweek/deepsea/renders/props_sub_05.png) · [relics_10](/Users/texoport/.t3/projects/bskyweek/deepsea/renders/props_relics_10.png) · [relics_09](/Users/texoport/.t3/projects/bskyweek/deepsea/renders/props_relics_09.png) · [relics_07](/Users/texoport/.t3/projects/bskyweek/deepsea/renders/props_relics_07.png) · [kelp_06](/Users/texoport/.t3/projects/bskyweek/deepsea/renders/props_kelp_06.png) · [kelp_07](/Users/texoport/.t3/projects/bskyweek/deepsea/renders/props_kelp_07.png)
