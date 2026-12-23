# One continuous take

The client wants the film "to feel like one continuous shot without any breaks": first the avenue, "then we can zoom out or whatever until we see the whale carrying the city, and then we can zoom into a city".

This file replaces the section "Shots" in FILM.md. The kingdom, the look, the file list and the working rules there still apply. STORY.md is not used.

## What the client said about the rough version of 18:46

1. From about 11 s until we see the whole animal, the camera is "way too fast" and "feels too unnatural. That's not the sort of movement you would expect."
2. From 40 s on: "I don't really understand how that leads to the next scene."
3. "I don't want any extra text." "The whole point is still the deep sea video." "We just want a very alien deep sea world."
4. In the first film the animal's shadow passed over the well, but "the entire city was supposed to be on top of the whale". They are right, and they agreed to the order in `edit/storyboard/storyboard.html`: "I think this order makes sense to me. Render it for me."

All of this came from the plan, not from the work of the artists. This is version 2 of the plan.

## The journey, version 2

All times are in the new film. Global frame = 1 + 24 x seconds.

| Time | What we see |
|---|---|
| 0.0 to 9.0 s | The avenue as in the finished frames, but without the second animal. From 4.7 s a huge shadow glides over it, and we don't see what casts it. |
| 9.0 to 10.3 s | The gate fills with light. The camera comes to rest at 10.3 s. |
| 10.3 to 34.5 s | The pull back, calm and even. The statues shrink, the road turns out to be one street in a ruined city, the city ends in folded hide, and at last we see the back of a living animal. |
| 34.0 to 43.5 s | The animal. The body bends, silt slides off the streets, and slowly the fin rises out of the dark, higher than the skyline. Its shadow glides over the avenue with the row of lamps: now we know what the shadow was. The camera rises over the back, and the shaft opens behind the gate. |
| 40.0 to 49.8 s | Down towards the shaft, in one smooth curve. |
| 49.8 to 56.5 s | Inside the shaft, down towards the golden disc at the bottom. The shadow of the fin passes over us once more, and for a moment only the gold is left. |
| 56.5 to 60.5 s | The sub's lamp touches the disc. It is a membrane, and it draws back. Under it is a living eye, as wide as the shaft. The pupil reacts to the light. |
| 60.5 to 68.5 s | We sink slower and slower towards the pupil. It opens until it fills the picture. |
| 68.5 to 72.0 s | Black. There is no cut to black: we are inside the pupil. |

## Alien

No text in the picture, no story, no king, no human face at the end. The film shows a deep sea that nobody has ever seen, and everything in it could be real.

- **Something lives in every picture.** The ruins are overgrown: tall translucent stalks with glowing tips, glass sponges, sea whips, tube worms as thick as columns, mats of pale polyps. Between the towers, large see-through creatures drift past, some close, some far away.
- **The animal wakes up in light.** While we pull back, rows of small cold lights come on along its body, one slow wave from the city out into the dark, like the light organs of real deep-sea fish.
- **The eye.** See below.
- Living light is cold: blue, blue-green, a little violet. Gold belongs only to the lamps, the gate and the eye.
- Natural models, not fantasy: comb jellies, siphonophores, glass squid, sea pens, dragonfish. Everything moves slowly. The sizes stay believable next to doors and windows.
- Restraint. Deep darkness stays the main thing, with a few lights in it. It must never look like an aquarium or a theme park.

## The camera

**One simple movement at a time.** The first version pulled back, swung sideways, climbed and zoomed, all at once and within a few seconds.

- Pull back, 10.3 to 40.0 s: the path in space stays the old one, because the city was built around it. What changes is the pace. `shots/take/pace.js` gives the old time for every moment of the new film. It was made so that things move across the picture at an even speed, at most about 5% of the picture width per second (it was 10 to 12%). The distance to the gate never grows by more than 9% per second (it was 24%).
- The gate stays between 42% and 50% across. In the old version it swung from 48% to 33% and back. That also removes the small push between 30 and 34 s.
- The camera turns by at most 5 degrees per second on the way out and climbs steadily, without a stop in between.
- Down: at most 26% of the distance per second (it was 33%). The rim is passed at about 49.8 s.
- In the shaft, measured from the surface of the eye (z = -408): about 22% of the distance per second. At 56.5 s we are about 90 units above it, so the disc is almost half as wide as the picture. From then on the pull fades steadily to about 7% per second, and at 68.5 s the camera hangs about 25 units above the pupil. It looks straight down the whole time. No tilt, no flash, no change of direction. A slow roll is welcome, at most 3 degrees per second.

## One world

**There is exactly one animal, and everything belongs to it:** the ground, the shadow, the lights and the eye. No second large animal anywhere, not even faintly in the distance.

Kingdom coordinates are the coordinates of the avenue scene (`concepts/avenue_v2.js`). The road runs along +Y from about y = -76, the Wardens stand at x = ±33 from y = -2 to 358, and the gate is at y = 410 with the centre of its opening at z = 78. The axis of the shaft is at x = 0, y = 640, and its rim is level with the road. The golden disc, now the eye, is at z = -408.

The animal is 20 times larger than in the carrier scene, so 20 kingdom units are 1 carrier unit. Every scene has an empty called `Kingdom`, whose local coordinates are kingdom coordinates. The city, the camera and the sub are parented to it. The same camera keys then give the same view in every scene.

The city is the fixed point of the animal scene. It does not move or bend. The body bends in front of it and behind it, and the water drifts past.

## The eye

- It takes the place of the seal (`Below` in the well scene), same position, same size, about 70 units across. From far away it looks like the golden disc we have already seen: an even glow with fine veins. That is the membrane.
- When the lamp touches it, the membrane draws back from the middle to the rim within about 2.5 s, wet and slightly folded, like the third eyelid of a crocodile.
- The iris is a landscape: radial ridges and gorges with real depth, like an extreme close-up of a real iris. Gold and amber at the pupil, bronze and dark green further out, almost black at the rim. The gold light comes from inside and runs outward through the fibres in slow waves.
- The pupil is deep black, with a scalloped edge like the shell around the gate. At 59 s it reacts to the lamp with a sudden twitch, and the whole eye makes one tiny movement towards the sub. Then it opens slowly, until it fills the picture at 68.5 s.
- Over it lies a clear, wet cornea. The sub's lamp and the bright rings of the shaft are reflected in it.
- Around it no neat stone frame: dark, wrinkled, wet hide that has grown over the lowest ring of the shaft.
- The sub stops about 7 units above it, well off the middle. When the pupil twitches, it backs away a little. After that it hangs still, tiny. It leaves the picture at the side at about 66 s.
- Hyperrealistic and never comical: no white of the eye, no slit like a cat or a dragon, no blinking.

## The fin and its shadow

The same event three times: a riddle, its answer, and a memory. Light falls almost straight down from above, slightly slanted, from the side of the fin towards the shaft. The edge of the shadow is always the same: long, slightly curved, soft, with the outline of the real fin. It always moves slowly and heavily. Lamps, gate, writing, the sub and everything else that shines by itself keep their light and seem brighter in the dark.

1. **Over the avenue, 4.7 to 9.0 s (frames 114 to 216).** It comes from behind us on the left and glides forward over road and statues. The shafts of light on the left go out one after the other, then those in the middle. At 6.8 s (frame 164) it is strongest: about 80% of the cold light is gone. By 9.0 s it has passed, and frame 217 looks as before. Mock-up: `edit/storyboard/02_shadow.png`.
2. **The answer, 34.0 to 43.5 s (frames 817 to 1045).** The fin rises from the lower right, slowly, about 6.5 s long. The tip moves at most 8% of the picture width per second. At about 40.5 s it is highest, clearly above the skyline. A few of the small lights run out along its edge, so that everyone sees that it belongs to the body. Between 37 and 42 s its shadow glides over the avenue with the row of lamps, looking like the first one. The camera flies over the fin on its way down, at least 300 units away.
3. **In the shaft, 51.2 to 56.0 s (frames 1229 to 1344).** The edge creeps across the walls from one side. At about 53.3 s (frame 1280) only the gold at the bottom and the lamp of the great Warden are left. Then the light comes back. From frame 1345 on everything is as approved. Mock-up: `edit/storyboard/09_shadow.png`.

## The haze

Haze is set per unit of distance. If the camera is ten times further away, the same haze hides everything. Key the density so that density times distance to the subject stays about the same, and match it on both sides of each join.

## The joins

Both scenes render the same frames through the same camera, and the edit dissolves from one to the other. It stays invisible if every lamp, statue and wall is in the same place in both: edges off by 2 pixels at most, haze by 10% in brightness.

1. Avenue to animal, about 16.3 to 18.3 s.
2. Animal to well, once the whole rim of the shaft has left the frame, about 50 to 51 s. In the rough version this one was visible (`edit/storyboard/join2_before.png`, top: city, bottom: shaft): the city still has the old stone disc, pale plinths and clear water, while the shaft has the living membrane, dark stone, a red-brown glow and jellyfish. The shaft is right. The city scene has to look like it from the first moment we see into the shaft.

After that there are no more joins. The shaft and the eye are one scene.

## Who does what

Everything new goes into `shots/take/`. The finished scenes and frames stay as they are.

- **Artist of shot 2: camera, joins, avenue, final render.** `take.js`, `join.py`, `final.sh`, the avenue (frames 1 to 439).
- **Artist of shot 3: the animal and its city.** `animal_alien.blend` (frames 391 to 1225): the life, the fin and its shadow, the descent.
- **Artist of shot 4: the eye and the shaft.** `shaft.blend` (frames 1201 to 1645), and `shaft_look.js`, which gives the shaft in the city scene the same look.
- **Director:** the sound (`edit/sound/take.py`) and the edit (`edit/take.py`).

## Order of work

1. Changes, checked with a few stills and a small motion test each.
2. Final frames, set by set, as soon as the director has approved the set. Parts that don't change any more can start earlier: avenue 265 to 439, shaft 1345 to 1645.
3. `edit/take.py shots/take/final edit/film_oneshot.mp4`.

**At most two Blender sessions at a time, for all of us together, and nothing else heavy** (the client's wish, 23:20). Whoever has a slot passes it on directly.

Start python, node and ffmpeg with `edit/quiet.sh`, one at a time, ffmpeg with `-threads 2`.

## The night of 22 December: running since 23:26

The client is asleep until about 06:30 and wants the finished film in Full HD in the morning. While `edit/NIGHT` exists, `edit/low.sh` starts sessions at normal speed. Before, they ran in the background mode of macOS, only on the slow cores.

**How to get a slot while final frames are running:** in `shots/take`, run `./slot.sh take 2 NAME` (or `take 1`), wait until the session in it has closed, start your own with `edit/low.sh <session>`, work, close it, then `./slot.sh give 2 NAME`. The render carries on by itself. Prepare everything offline and keep a slot for at most fifteen minutes at a time.

State at 00:57: every part of both films is approved. The watchman `edit/night_queue.py` renders all final frames, first this film, then the second one. The charger only gives 25 W and two renders need about 37 W, so the watchman pauses at 10 % battery and goes on at 18 %.

Order for the night:

- **Slot 1, artist of shot 3** (`astra_carrier`): speed, then the pull back (life), then the fin, the descent and the shaft.
- **Slot 2, artist of shot 2** (`astra_well`): avenue stills and motion test, final 265 to 439. Then the **artist of shot 4** (`astra_sleeper`): shadow, jellyfish, sub. Then final frames.

1. The animal set is split in two, so that its first half can be rendered while the fin is still being built: **`animal_out.blend` for frames 391 to 816** (pull back, life), **`animal_alien.blend` for 817 to 1225** (fin, descent, shaft). Around frame 816 both files have to look the same.
   Seen in motion at 21:20, fix these as well:
   - The veil fades in on the spot between frames 505 and 521, in under a second. It has to drift in from outside the picture, or come out of the haze over at least three seconds.
   - The comb jelly (481 to 525) looks like a lantern drawn with blue lines. Check it at full size: more glass body, less line.
   - Around frame 1033 the back of the animal ends on the left in a straight, black edge against the water. Let it run out in a soft curve and disappear in the haze.
2. Shaft: shadow, jellyfish, sub.
3. Avenue: stills 120, 164, 200, motion test 1 to 263.
4. Final frames of all sets in **Full HD, 1920x1080** (the client's wish, 20:36), 16 samples. `final_render.py` is already switched over, and `edit/take.py` takes the size from the frames. Measure ten frames of every set first: if the night isn't long enough, tell the director before starting. Then `edit/take.py shots/take/final edit/film_oneshot.mp4`, check, done by the morning.
