# bskyweek

Short films made in Blender. `deepsea/` holds three finished films. `brightfall/` is the next one, and nothing in it is animated yet.

Read the brief of a film before changing it. It has the story, the look and every shot:

- First film: `deepsea/FILM.md` (the world, shared by all three) and `deepsea/ONE_TAKE.md`
- "Leave One On": `deepsea/second/FILM_TWO.md`
- "Dark Water": `deepsea/third/FILM_THREE.md`
- "Brightfall": `brightfall/FILM.md`

## Files

- Git holds only scripts and notes. Scenes, models, sound, films and pictures are git-ignored and attached to the GitHub release `films`. Unzip them in the repository root. Replace one with `gh release upload films <file> --clobber`.
- The Python scripts need ffmpeg, numpy, scipy, soundfile and Pillow.

## Blender

- Drive Blender 5.3 through Baku (`ba`) with bpy-style JavaScript. Load the `baku` skill first.
- Run at most two Blender sessions at a time, because this is the owner's work machine. From `deepsea/`: `python3 -B third/slots.py take <session>` (run it again if it answers "no slot yet"), `edit/low.sh <session>`, do the work, `ba --session <session> session.shutdown`, `python3 -B third/slots.py give <session>`.
- A scene must render any frame correctly after `frame_set` alone. The render queue takes frames in any order and can restart at any time.
- Judge every change by looking at the rendered image, at full size and at 480 px wide. `third/sheet.py` turns large PNGs into a small JPEG sheet that a model can view.

## Changing "Dark Water"

Run these in `deepsea/third/`.

1. **Cut:** edit `timeline.py`. Voice, sound and edit all read the shot order and lengths from it.
2. **Picture:** save the scene as `final/<shot>.blend`, check it, then `touch final/<shot>.ok` to approve it. `python3 -B render.py run` renders every approved frame that is missing or older than its scene, and `render.py status` shows what is left. To keep frames a new scene doesn't change, `touch` them.
3. **Voice:** the text is in `voice/script.json`. In `voice/`, `takes.py` records everything, `extra.py` single lines, `cut.py` cuts them, and `cues.py` places them in the film. Recording needs `GEMINI_API_KEY`: start the scripts with `fish --no-config with_key.fish <command>`, which loads the key without showing it.
4. **Film:** `python voice/cues.py`, `python sound.py sound.wav`, `python edit.py ../edit/film_third.mp4`, then `python final_check.py ../edit/film_third.mp4`. It must report no wrong pictures.

## What the owner wants

- Grand and serious, in the spirit of Denis Villeneuve. Nothing comical, no text in the picture.
- New shots for every new film, never a montage of old clips.
- A story that is clear on first hearing. The narration names each thing plainly and never calls two different things "it".
- Real recordings for sound. List every new source and its licence in `deepsea/edit/sound/SOURCES.md`.
