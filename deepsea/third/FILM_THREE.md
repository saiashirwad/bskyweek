# Dark Water

**A dead city comes back to life when we touch its first lamp. Then we find out why its people had put them all out.**

About two minutes, ten shots with hard cuts, 24 fps, 1920x804 (2.39:1), no text in the picture. A British scientist narrates, years later. This is a new film. Not a single frame of the first two is reused, only the world, its scenes and its models.

## What the client wants

> "It's kind of an alien planet, not Earth. The planet was almost all water. The people were somehow adapted to be aquatic. Because the planet was very seismically active, they needed cities that were able to be moved easily, so they bred these huge whale-like creatures. Humans are exploring for other things when they spot the last of these whales, carrying around a dead city. It isn't exactly talking to us, but it acknowledges our presence. The city comes to life, you get a sense for how grand it was. As the ship goes towards a certain part of the city, it starts realising why the whole thing went down, and it ends in suspense. In the style of a Denis Villeneuve movie."

Two attempts before this one failed: old clips strung together ("makes no coherent sense"), and abstract pods without a story. So: **the underwater civilisation is the star, every shot tells exactly one thing, and each one follows from the one before.**

## The story

People come to an ocean world to look for metals. Deep down they find a mountain, or so they think, until it moves. **It is an animal**, the last of the giants that once carried whole cities, with a dead city still on its back. It notices the sub and puts out its own lights, one by one. The crew think it is afraid of them. In truth it is hiding, and we are the ones carrying a light. They enter the city, their searchlight touches the first statue, and after ten thousand years everything lights up again. They follow the light down. Every window is sealed from the inside. At the bottom stand the last statues these people ever made, and they are covering their lamps with their hands. The people had put out the light themselves, because **a second animal, far bigger than the first, lies asleep under the seabed, and light wakes it.** The shaking was never the ground. And now everything is on again.

The first version of the narration said "it" for both animals and never said that light wakes the second one. The client found it confusing, so now the narrator names both.

## Rules

- **One picture, one thought.** Someone who sees a shot for three seconds on a phone can say what is in it. Check every still at 480 pixels width.
- **One slow camera move per shot, or none.**
- **Darkness, but readable.** The large shape always stands clearly against the water. Mean luma 0.06 to 0.16, except where the text below asks for black. The last attempts were far too dark.
- **Three lights:** warm white is ours, cold blue belongs to the animal, gold belongs to the city. Gold appears for the first time in shot 5. Before that the city is completely dead.
- **Size:** the sub is always there, and always tiny.
- Nothing comical, no face of the animal, no monster to be seen at the end.
- Everything stays physically believable: haze, silt, weight, slowness.

## The shots

`timeline.py` holds the cut, which uses a little less of most shots than they are long. Times count from the start of the shot, positions are % of width and height from the top left. The voice lines are in `voice/script.json`. I set the sound to these times, so tell me if one of them changes.

### 1. The world (9 s, 216 frames) · `1_world/` · writer · new scene
Night on an endless ocean, camera a few metres above the water, horizon at 70% H. Behind it rises a gigantic banded planet, pale and hazy, wider than the picture, with a second small moon. Long, heavy, black swell with a path of reflected light. No land, no ship. At 38% W floats the sub, 2.5% W, with its white lamp. 3 s: it sinks. Its light glows on for a while under the surface, green and blurred, and gets weaker. From 7.5 s a swell rises in front of the lens and swallows the picture until it is black.
Voice 1.0 to 6.7.

### 2. The mountain (11 s, 264 frames) · `2_mountain/` · artist of shot 3
Locked. Deep teal water, and across the full width a huge black ridge, up to 45% H high, 1 km away, soft in the haze. It has to look like a mountain: no fin, no city, no lights. From the top left the sub sinks into the picture, 1.5% W, its beam slides over folded rock. **6.5 s: the mountain moves.** The whole outline lifts by about 5% H and bends, slow and heavy, and silt runs off it in long veils. The sub stops dead.
Voice 1.3 to 5.5, 8.4 to 9.8.

### 3. A city on its back (16 s, 384 frames) · `3_city/` · artist of shot 3
One single movement: we rise along the flank, close to the folded hide with its rows of small blue lights, the sub ahead of us. From 5 s the skyline appears above the edge: towers, domes, the great shell gate, the avenue. At the end the whole dead city lies before us, 65% W, dark against the brighter water, on a back that runs out into the haze on both sides. No gold anywhere.
Voice 1.1 to 2.1, 4.0 to 13.8.

### 4. It puts out its lights (15 s, 360 frames) · `4_lights/` · artist of shot 3
Locked. The body fills the picture like a dark landscape, covered with thousands of small blue lights along its folds, like a starry sky. At the top edge the silhouette of the city. In the middle hangs the sub, 1.5% W, white. **From 6 s the lights go out**, first those closest to the sub, then further and further out, one after the other, never evenly. At 11.5 s there is only our lamp left in a black picture. It stays alone until the end.
Voice 0.3 to 8.8, 11.1 to 12.5.

### 5. The first lamp (13 s, 312 frames) · `5_lamp/` · artist of shot 2
Not the view from the first two films. Camera close to the ground at the foot of the first statue, looking up: it fills the right half of the picture up to the top edge, face, shell, hands, dark orb. On the left the row of the other statues runs away into the dark. The sub comes from the left, its beam climbs up the robe, over the hands, over the face. 7.2 s: it touches the orb. 8.2 s: the orb flickers and catches, gold runs over hands and face. 9.2 s the next statue, then the next, faster and faster, until the whole avenue glows into the distance.
Voice 0.5 to 9.3.

### 6. The city comes to life (11 s, 264 frames) · `6_alive/` · writer
The grandest picture of the film. High above the city, looking down at an angle, the whole city 85% W, the back of the animal disappears in the dark around it. At first only the avenue glows, a golden line. Then the light runs from it into the streets: windows, arcades, towers, the rim of the shaft, district by district, for six seconds. At the end tens of thousands of small warm windows, like a metropolis at night from a plane. Slow flight forwards, the sub a white dot above the roofs.
Voice 1.9 to 4.0, 5.1 to 7.2.

### 10. A street without a floor (10 s, 240 frames) · `10_street/` · artist of shot 2 · comes between 6 and 7
What it was like to live here, for people who swim. We float along a deep canyon between houses that go on above us and below us until the haze swallows them. There is no ground anywhere. **Doors open in every direction:** in walls, in ceilings, in undersides, each with a rim worn smooth by hands. No stairs, no railings. In the three rooms close to us: sleeping nets for two adults and a child, strings of carved shells with a harp fixed to the wall, tools that float upwards on their cords. Kelp and fan corals grow around the doors. Every room is lit, every door is open, nobody is there. The sub, small and white, glides through the middle. **The camera turns by about 25 degrees around its line of sight**, so that after a few seconds one no longer knows where up is, and understands that these people never had to.
Voice 1.0 to 8.8.

### 7. Sealed (13 s, 312 frames) · `7_sealed/` · artist of shot 4
In the shaft, but looked at from the side: the camera sinks slowly along the wall, close to the arcades, three or four storeys in the picture at a time. The sub sinks with us, its lamp slides over the façades. These are homes: doors and windows open straight into the water, no stairs, no railings. In every single opening sits a heavy stone slab, fitted from behind. The light is back on inside, so **every slab has a thin golden line around it.** At 9 s our lamp stops at one of them: part of the slab has broken away, and in the hole one sees three stone beams, wedged across from the inside.
Voice 2.4 to 4.9, 8.8 to 10.0, 10.6 to 11.7.

### 8. The last statues (14 s, 336 frames) · `8_statues/` · artist of shot 4, statue by the artist of shot 2 in `statue/`
The bottom of the shaft. In a wide circle stand the same people as on the avenue, with the same shell fans behind their heads, but these bow their faces, and **both hands are closed over the lamp**, pressed against the body. The camera glides slowly towards one of them, the sub's light passes over it and the ones behind it. 9.5 s: between the stone fingers it begins to glow. Long thin rays of gold come out, first here, then from all the others.
Voice 0.7 to 5.4, 6.5 to 8.5, 9.5 to 12.1.

### 9. What was shaking (13 s, 312 frames, then black) · `9_below/` · writer
Locked and extremely wide. In the upper third hangs the animal with its burning city, small, a golden crown in an ocean of black. Below it, for the first time in ten thousand years, the light falls on the seabed, and it is a graveyard: the other carriers lie on their backs in the silt, their ribs and jaw bones standing up like the arches of a ruined cathedral, and the splinters of their cities scattered around them. This is the last one, and something killed the rest. 5.8 s: silt begins to trickle. **6.6 s: the ground lifts.** The skeletons tilt and fall, the silt runs off, and underneath are huge overlapping plates with a keeled spine. The seabed is a back. Until then the animal glides, and its tail sinks slowly. 7.2 s: it makes one gigantic stroke and tries to climb, but the ground is faster. No eye, no mouth, no teeth. The picture ends just before the back touches the belly.
Voice 0.4 to 7.1, and the last line in the black.

## The sound

`sound.py` writes music, effects and voice, all from real recordings, timed by `timeline.py`. One idea holds it together: **the heart.** We hear the animal's heart for the first time after "It was an animal". It slows down while the lights go out, as the heart of a diving whale does, and stops in the dark. In the last black, after the last words, two strokes answer from below, the same heart, only very much larger.

`voice/cues.py` places the readings, `voice/clear.py` measures how far the voice stands above the music, `voice/phone.py` measures what is left on the loudspeaker of a phone.

## How we work

- Scenes to start from: `shots/take/animal_alien.blend` (animal, city, frames 817 to 1225), `shots/take/animal_out.blend` (city with the good ruins), `concepts/avenue_video.blend`, `shots/take/shaft.blend`, `second/final/*.blend`, all under `/Users/texoport/.t3/projects/bskyweek/deepsea/`. **Copy them into your folder, never save over them.** Tools in `lib/`, `shots/take/*.js`, `second/*/*.js`.
- **At most two Blender sessions for all of us.** Before you start one: `python3 -B third/slots.py take <session>` (it waits until a slot is free), then `edit/low.sh <session>`. Afterwards shut it down and `python3 -B third/slots.py give <session>`. Prepare everything offline, at most eight minutes per visit.
- **We run on a weak charger, so energy is as scarce as time.** Stills at 960x402 with 8 samples, only the one you send me at 1920x804. Motion tests at 640x268, every fourth frame, into `third/test/<shot>/frame_NNNN.png`.
- A final frame may cost 3 seconds at most. Remove everything the camera doesn't see.
- When I have approved a shot, save it as `third/final/<shot>.blend`. It has to render any frame correctly after nothing but frame_set. My queue renders it.

| By | Goal |
|---|---|
| 06:20 | one full-size picture per shot |
| 07:00 | motion tests |
| from 06:45 | final frames, shot by shot as they are approved |
| 09:00 | the film |

Done is better than perfect, but the story has to be clear in every shot. If something takes too long, simplify it and tell me.
