# Brightfall: shared brief

Read this before starting. Your task message says which shot is yours. Where the two disagree, the task message wins.

## The film

About 42 seconds, 16:9, for Bluesky's #deepseaweek.

On Earth the sea gets darker as you go down. On this world it gets brighter. The planet is all ocean, and the ocean is four seas of different liquids lying one on top of another, each with its own surface. The light comes from the bottom. One small drop of light falls through all four, past the things a vanished intelligence left running, and at the end we understand that it is coming home.

The client's direction, in their words: "I wanted to feel grand and incredible, like something that might be out of a Denny Villeneuve movie, maybe, but also with the richness of beautiful underwater kingdom that has a very rich and deep history that's completely forgotten now. Make it like larger than life and should bring awe."

The first round had robed statues, temples, a giant manta, fish and coral. The client's answer: "it's still too tied into stuff from Earth, and I feel like there's no reason for it to feel like the Earth. I want this hyperrealistic Blender renders that you're working on, but like, I want it to be a lot more ambitious."

So every image is judged on three things: it is alien, it looks filmed, and it is enormous.

### Alien

- Start from this world's physics and from a process, such as field lines, growth fronts, reaction and diffusion, minimal surfaces, eversion, or fracture under pressure. Let the process make the form, then design around what it gives you. Starting from an animal or a building leads back to Earth.
- Check the silhouette before adding detail. If a stranger could name it in one word (shell, coral, jellyfish, whale, temple, ship, flower), change the form until they can't.
- The builders floated and had no hands. Nothing they made has floors, doors, windows, stairs, columns or lettering.
- Age shows everywhere: scars, sediment, mineral growth, missing pieces, old repairs.

### Filmed

- The frame should pass for footage from a camera that was really there: light that scatters in water and in living tissue, true refraction where liquids meet, believable exposure. Render with Cycles on the GPU and denoise with OpenImageDenoise. How you build each effect is up to you, as long as it looks physically right and fits the render budget below.
- Build materials at three scales: the form, its wear, and its grain. Vary the roughness and wear the edges.
- Expose like a camera. Large areas may fall to black, and the glow rolls off softly instead of clipping.
- Keep focus deep, because shallow focus turns a mountain into a toy.

### Enormous

- Each subject is kilometres across, has one simple shape that reads in half a second on a phone, and does one thing that takes the whole shot.
- Scale comes from haze, from detail that keeps going below the size of a pixel, from slowness, and from the drop.

## Light and colour

- The glow from below is the only large light. It lights the undersides of things and leaves their tops dark.
- That glow has come through moving surfaces, so it arrives as slow swaying shafts and as ripples of light on the undersides of things. This is what tells the viewer they are under water, so every shot needs it.
- Each liquid takes out more of the warm light. It is white-gold at the bottom and cold and dim at the top, so the film warms and brightens as it falls.
- Suspended matter is fine, dim and uneven, and slow eddies carry it. In the first round the particles were large, white and evenly spread, and looked like stars.

Open water in the final PNG:

| Sea | Darkest | Toward the glow |
|---|---|---|
| 1 | `#04050A` | `#1B2742` |
| 2 | `#0E0B14` | `#6E5C70` |
| 3 | `#17140A` | `#B89A55` |
| 4 | `#4A4437` | `#E9DCC0`, with headroom left for the ending |

## The drop

1 unit is 10 m.

The drop is a bead of clear liquid 0.6 units across with a small bright core. It trembles and stretches slightly as it falls, and leaves a thread of light that fades within three widths of the drop. A longer thread makes it look like a light bulb on a cord. Its light reaches about 6 units, so it only ever lights the small patch beside it. That patch is how the viewer measures everything else, so the drop is visible in every look frame.

Its core is the colour of the bottom of the ocean, scene-linear (1.0, 0.72, 0.36). In the first sea it is the only warm thing in the frame. In the last sea it matches everything around it.

## Shots

24 fps. Each cut happens as the drop passes through the surface between two seas, so each shot except the last ends with the next surface filling the frame.

### 1. `moon` (10 s)

Black, clear water. The drop falls toward what looks like the sea floor. The floor curves away: it is a body 3 km across, close to a sphere, hanging in open water. It is lit from below, so at first only a crescent along its underside shows. The water it turns drags a slow spiral of its own broken pieces around it.

It was built. It is five shells, one inside another, each cut through by a labyrinth of openings and each turning at its own speed. It is a clock, and it has outlived everyone who could read it.

The event: openings in all five shells line up, and a shaft of light rises through the whole body, out of the top, and finds the drop. Then the shells turn on and it closes.

### 2. `city` (10 s)

Smoke-coloured water that seems empty apart from faint hairlines. The hairlines are blades seen edge-on: about a million thin dark slabs, 100 m to 800 m long, hanging along the lines of a magnetic field several kilometres across. None touches another. The builders lived in the spaces between them.

The event: as the drop passes, the nearest blade turns to face it, then its neighbours, and the turn spreads outward in a wave. Each blade shows its broad face as it turns, so a city appears out of nothing, all the way to the horizon. Some blades are broken, and some never move.

### 3. `animal` (10 s)

Dense honey-coloured water, bright below. An animal with no front, no back and no face: a ring 2 km across that swims by turning itself inside out. Its skin rolls over the rim, down through the hole, and out again underneath, for ever. The light behind it shines through the flesh and shows chambers, fibres and slow pulses. Blades from the city are lodged in it, and it has grown around them.

The event: the drop and the camera fall through the hole while the living wall rolls past on every side.

### 4. `archive` (12 s)

A mirror-calm surface with pale gold light beneath it. Above it hang tens of thousands of drops like ours, all dark, in a formation that runs to the horizon. Each is a different liquid, so each bends the light in its own way, and each holds one memory: a small, intricate form suspended inside. The formation has one gap.

The event: our drop settles into the gap. For two seconds nothing happens. Then the nearest drops light up, then the next, then all of them to the horizon, doubled in the mirror. Cut to black at the brightest moment.

## This round: look frames

Nothing is animated yet. The client looks at these images before we build the film. Construct the subject so that it can later move as its event describes.

1. Forms. Make three genuinely different designs for your subject as quick grey renders from the shot's camera, side by side in `forms_01.png`. Build the strangest one that still reads at 480 pixels wide.
2. Look frames at 1920x1080: one before the event, one at its height, and one close view that proves the detail holds up. Refine them until they belong in your portfolio.
3. Report and stop.

After each render, open the image and answer three questions. What would a stranger call this? Would they believe it was filmed? How big would they think it is? Fix the worst answer next.

Save every round as its own numbered image (`look_01.png` and up), because the client is following the work.

## Working

- Everything is under `/Users/texoport/.t3/projects/bskyweek/brightfall/`. Your folder is `shots/<name>/`. Treat everything outside it as read-only. The sibling folder `deepsea/` holds the rejected first round, so leave it closed.
- Blender 5.3 runs through Baku, the `ba` command. Read `/Users/texoport/.claude/skills/baku/SKILL.md` and its `references/` first.
- `run.sh <session> <script.js> [params JSON]` runs a script that can import from `lib/` and from its own folder.
- `lib/core.js` has a mesh builder, noise, node helpers and instancing. `lib/sdf.js` turns distance fields into meshes. `lib/lens.js` has `grade()`, the bloom, vignette and colour treatment all four shots share. Leave out film grain, letterbox bars and text, which are added in the edit.
- Render budget: the finished film is about 1000 frames on one GPU, so a frame of your shot must be able to render in 40 seconds or less at 1920x1080. A plain test scene with scattering water and one body of 500,000 vertices took 13.5 seconds at 128 samples, so there is room to spend on quality. Look frames may use more samples.
- Four artists share 10 cores and 34 GB. Run one Blender session, with the name in your task, keep it under about 5 GB, use instances for anything repeated, and shut it down when you finish.
- Do the work yourself without subagents, and leave git alone.

Report: the paths of the forms sheet and the best look frames, how the subject is built and how it will move, the measured seconds per frame with the settings used, and what still bothers you.
