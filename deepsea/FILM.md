# Deep Sea Week film: shared brief

Read this before starting. Your task message says which shot or asset is yours. Where the two disagree, the task message wins.

## The film

About 46 seconds, 16:9, for Bluesky's #deepseaweek. A small research sub finds a drowned kingdom that the world has forgotten, and the kingdom notices.

The client's direction, in their words: "I wanted to feel grand and incredible, like something that might be out of a Denny Villeneuve movie, but also with the richness of beautiful underwater kingdom that has a very rich and deep history that's completely forgotten now. Make it like larger than life and should bring awe."

On screen that means:

- Each shot has one enormous, simple shape that reads in half a second on a phone.
- The sub is tiny in every shot, because it is how the viewer measures everything else.
- The camera makes one slow move per shot.
- Detail comes in layers: a clean silhouette, then architecture and carving, then wear, then growth.

## The kingdom

Its people carved everything from pale grey-green stone. Their signs are the scallop shell, circular writing, arcades, and the Wardens: colossal robed statues with shell halos, each holding a lamp orb. They built their capital downward, and bred animals the size of mountains to carry cities. They have been gone for ten thousand years. The current has worn everything they made and the sea has grown over it.

## Shots

The film is now one continuous take without cuts: read `ONE_TAKE.md`. This section describes the four finished scenes it is made from.

24 fps, frame 1 is the first frame. Hit the listed times within 0.2 seconds, because sound is cut to them.

### 1. `avenue`: The Long Welcome (12 s, frames 1 to 288)

Low over a processional road between two rows of Wardens, with the Shell Gate at the far end. The sub flies away from us down the road. Slow push forward, rising slightly.

- 0.0 to 2.5 s: near dark. Only the sub's lamp and faint cold light from above.
- 2.6 s: the nearest Warden's orb flickers and catches.
- 3.5 to 6.5 s: other orbs answer down the road, unevenly. Some stay dead.
- 6.2 to 8.6 s: the writing around the gate lights from the threshold upward on both sides.
- 7.8 to 10.6 s: the round portal fills with gold light and the sub becomes a silhouette inside it.

### 2. `well`: The Well (10 s, frames 1 to 240)

Looking down into a city built downward: one arcaded street coiling around a shaft to a gold seal at the bottom. The sub sinks away from us, lamp pointing down. The camera descends and turns slowly around the shaft.

- 0.0 s: match cut. The portal on shot 1's last frame and the seal on shot 2's first frame are the same circle: centred 48.3% across and 56.7% down the frame, diameter 20.2% of the frame height. The sub stays in the same place too, 49.8% across and 60.5% down.
- 1.0 to 8.0 s: lantern medusae rise past us in a loose, twisting column.
- 6.0 to 10.0 s: something enormous passes slowly over the mouth of the well. Its shadow creeps down the walls, the body reaches the middle of the shaft at 8.1 s, and then the cold light from above goes out.

### 3. `carrier`: The Carrier (10 s, frames 1 to 240)

The thing that cast the shadow. What we take for a ridge with a dead city on it is the back of a living animal. We never see all of it, and we never see a face. One slow push in towards the city.

- 0.0 to 2.5 s: a long dark band hangs in the haze from one edge of the frame to the other, with a thin crust of ruins along the top and one gold lamp. It could be a hill. The sub crosses in front of it, a few pixels long.
- 2.5 to 6.0 s: the hill moves. One slow bend travels along the whole back, silt slides off the streets in long veils, and the light from above shows wrinkled hide and long pleats.
- 6.0 to 8.0 s: we are close enough to see dead streets, broken towers, skin that has grown over the outer walls, and the one Warden whose lamp still burns.
- 8.0 to 10.0 s: the animal dives. The city sinks into the dark, and its lamp is the last thing we see.

The first version showed the whole animal, with an eye, a mouth and the city on its head like a hat. The client found it comical.

### 4. `sleeper`: The Sleeper (14 s, frames 1 to 336)

The face of the kingdom's drowned sovereign, as large as a hill, half buried in the seabed. Slow push in.

- 0.0 to 3.0 s: darkness. The sub's lamp slides over sand and onto worn stone we cannot read yet.
- 3.0 to 7.0 s: the lamp climbs, we understand it is a face, and the light comes to rest on one closed eyelid.
- 7.0 to 12.0 s: gold seams brighten from the eye outward in slow pulses, like a heart starting again, at 8.0, 9.6, 11.0 and 12.1 s. Silt trickles off the brow. The fish scatter.
- 12.5 to 14.0 s: the lid lifts by about a quarter and molten gold light spills out. Cut to black.

## Look

- Water is ink teal. In the final PNG, open water sits near `#0E3440`, haze close to a light reaches about `#2F6068`, and the deepest shadows are near `#03080B`. `stats.mean_luma` lands between 0.08 and 0.20 unless the shot calls for darkness.
- There are three kinds of light. Colours are scene-linear: cold dim light from far above (0.42, 0.80, 0.95), the sub's warm-white lamp (1.0, 0.86, 0.66), and gold (1.0, 0.62, 0.26).
- Gold belongs to the kingdom and means it is waking, so use it for nothing else. Living things may carry a faint cyan that stays well below the gold.
- Haze separates depth: near things dark and contrasty, far things paler and softer, with at least three clear layers.
- Stone is matte and pale, never metallic or smooth like plastic. Boulders have fractured planes and strata.
- Growth is patchy, muted (rust, ochre, bone, dusty violet) and densest where the current would feed it.
- Living things are true to size. 1 unit is 4 m, so fish are at most 0.3 units long and coral colonies at most 0.8 units tall. Oversized life made the first round look like an aquarium.
- Marine snow is fine, dim, uneven and mostly out of focus. In the first round it was large, white and evenly spread, and looked like a starfield.
- Bloom and vignette belong in the render. Leave out film grain, letterbox bars and text; they are added in the edit.

## Files

Everything is under `/Users/texoport/.t3/projects/bskyweek/deepsea/`.

- `shots/<name>/`: one folder per shot, owned by its artist. Holds the scene script or modules, `scene.blend`, `look_01.png` and up, `motion_01.mp4` and up, and `frames/`.
- `assets/`: finished models. Append from them; only the artist whose task names a file writes to it.
- `lib/`: the shared toolkit. `core.js` (mesh builder, noise, node helpers, instancing), `sea.js` (fog that glows around lamps, haze, snow, beams, camera, grade), `ruins.js` (stone, circular writing, arcades, towers, gate), `life.js` (jellyfish, reef, kelp, fish), `sculpt.js` (distance-field carving), `motion.js` (drift, sway, swim, pulse and camera keys; only the jellyfish pulse has not been checked in motion).
- `concepts/` and `renders/`: the first-round layouts and their stills.

Treat everything outside your own folder and your named assets as read-only. Copy from it freely.

| Asset file | Objects | Notes |
|---|---|---|
| `warden2_a.blend` to `warden2_d.blend` | `warden_a` to `warden_d` | Hero Wardens: intact, headless, halo and forearm missing, halo broken. Up to 890,000 vertices each; in shot 1 a tenth of the faces was enough beyond about 150 units. |
| `sleeper.blend` | `sleeper`, `sleeper_halo`, later the opening eye | The sovereign's face. Mid-resolution version is in place, final will overwrite it at the same scale. |
| `vessel.blend` | `vessel` | The sub, 2.4 units long, nose toward +Y. Material slots: paint, dark, lamp, beacon, glass, interior. |
| `relics.blend` | `relic_00` and up | Stone props for the ruins. Sizes are in `renders/props_guide.md`. |
| `kelp.blend` | `kelp_00` and up, `weed_00` and up | Giant kelp and hanging weed. Sizes are in `renders/props_guide.md`. |
| `leviathan.blend` | `leviathan` | First version of the Carrier animal, the one with a face. Not in the film any more. |

Stone meshes carry a point attribute `dat`: r fine cavity, g broad cavity, b height, a mask for script or cracks. `stone()` in `ruins.js` reads it.

## Working

- Blender 5.3 runs through Baku, the `ba` command. Read `/Users/texoport/.claude/skills/baku/SKILL.md` and its `references/` first. `run.sh` shows how to pipe a script in with `lib/` as a module path.
- Render with EEVEE, AgX with the Medium High Contrast look, 1280x720.
- Key or drive all movement from scene time, so any frame renders correctly on its own.
- A final frame must render in 6 seconds or less (`steady_frame_ms` at or under 6000), because about 1,100 of them run in the background while the client works.
- The client is working on this laptop. At most two Blender sessions (two `ba` daemons) may run at a time, for all artists together. Start yours with `edit/low.sh <session>`, using the name in your task, and run that again if the session restarts. Render one image at a time, keep tests at 960x540 or smaller, and stay under about 5 GB of memory and 25 million triangles. Shut the session down when you report.
- Do the work yourself without subagents, and leave git alone.

After each render, open the image, name the weakest thing in it, and fix that next. Also look at it 480 pixels wide: the big shape must still read.

## Stages for a shot

Keep every round as its own numbered image, because the client is following the work.

1. Look frames: the first, middle and last frame at 1280x720, refined until they are portfolio quality.
2. Motion preview: the whole shot at 640x360, every second frame, encoded at 12 fps so it plays at real speed. Check it with a contact sheet.
3. Stop and report. The director approves each shot before final frames, because a final render holds the GPU for everyone.

Report: what you built, the paths of the best look frames and the preview, the measured `steady_frame_ms`, and what still bothers you.
