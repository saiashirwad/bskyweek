# Brightfall · Animal

The second pass revises the middle form on forms_01.png. The three rendered moments are stills. All meshes carry material coordinates for eversion. No animation is keyed.

## Construction

In tissue.js, u and v follow the skin. The angle in the cross section advances by 2π every 40 seconds. Fine folds grow as the circumference contracts, then soften and lengthen where the mantle turns down the throat. The upper rim thins as tension rises. In graft.js, eight lenses follow their local material frames. The last third of each blade extends along a tangent and the two margins of the wound taper into the skin.

The periodic attributes in optics.js carry fibres, chambers and a traveling pulse. Their transmission combines subsurface scattering with a depth-dependent emission approximation. The wide shot adds distance haze and wrinkle relief at approximately 10 m pitch with finer grain. The close frame adds a fine disrupted cell network in dermis.js and localized diffusion at the bead. Its wake terminates within 1.8 units of the centre, or three bead diameters.

The sea in ocean.js has a smooth vertical brightness gradient. Procedural emission in the scattering and absorbing volume models the shafts. Their world-space cross section shears slowly with depth and time. The drop carries a small point source with a six-unit cutoff.

## Rebuild

Run from this folder with Baku on the path. Choose fresh image numbers. Omit "final" to save to study.blend instead of replacing the selected scene.

```sh
./test.sh '{"shot":"wide","spp":22,"id":"21"}'
./test.sh '{"shot":"axis","spp":18,"nu":1152,"nv":288,"id":"22"}'
./test.sh '{"shot":"close","spp":16,"nu":1152,"nv":288,"id":"23"}'
ba --session bf_animal session.shutdown
```

The t parameter sets the pose in seconds. Camera and drop placement are studies for 2 s (wide), 6 s (axis) and 5 s (close). Keep one grid resolution when animating, sample the same material points each frame, and move the lens and bead independently. Keep the close shot reference space fixed at the 5 s pose. Use a common silt cloud for the camera travel. Check blade clearances during eversion, particularly where the lips fold over the exposed tips.

## Previous pass

The first round remains in wide.blend, axis.blend and close.blend, with their corresponding look_10.png, look_08.png and look_09.png. The earlier script versions are in r1. The initial grey triptych is forms_01.png. The first increase in opening size is in forms_03.png.
