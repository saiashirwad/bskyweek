# The way out

**Picture 3 · 12 seconds · 24 fps · 1920 × 804.** The queue file `../final/3.blend` is a verified copy of `backdrop.blend`. See `look_21.png` at 1.5 seconds and `look_22.png` at 7 seconds. The horizon fade is confined to a narrow strip behind the last walker. This restores the darker gate shadows from the road test and reduces render time. The original approved lighting study is `look_18.png` from `landing.blend`.

Ten people are starting down the steps. Just right of centre, a child turns back while still holding a parent's hand. The last staff disappears behind the lip at about 3.5 seconds. The lone traveller enters on the left at 4 seconds, holding the lamp in both hands.

Down on the road are 4,171 people in 3,441 parties. Each party carries one lamp. The last 40 people leave the foot of the stairs in two loose groups that draw together as they retreat. They stand about 4 pixels tall at full resolution. Watch the space between their lights and the first step. The crowd walks at 0.45 units per second with a 1.4-second cycle. The lamps swing with the hands. The water glow dims briefly as other people cross the line of sight.

The first crowd study is `procession.blend` (`motion_01.mp4`). The lighting study with stand-ins is `look_08.png` (`proxy.blend`). The earlier empty street is `gate.blend`.

## Sound cues

The pairs lose light from the stairs outwards at 2.0, 3.1, 4.0, 5.2, 6.0, 7.2 and 8.3 seconds. Pairs seven and eight share the last drumbeat. The loss takes a few frames on either side of each cue. The ninth pair remains lit for the cut to picture 4.

## Motion check

`motion_03.mp4` and `../rough/3` combine the opening test (`steps_02.mp4`, odd frames 1–121 from `backdrop.blend`) with the earlier road test (`motion_02.mp4`, odd frames 123–287 from `crossing.blend`). All previews run at 12 fps and 640 × 268. Only the final queue renders all 288 frames from the same file. The first version of the opening test is `steps_01.mp4` from `landing.blend`.

## Set

Look from (0, 485.5, 37.52) towards −Y. Positive X is screen left. The lens is level and shifted down. The lip of the inner gate is 4.8 units from the lens, 96% of 804 pixels, centred at (960, 402). The exit stairs start at y = 479.15 and reach the road at 356. The eye light leaves the floor by frame 37. The final pair of Wardens, 000 and 001, remain lit at frame 288. Their lamps go out in the next picture.

## Rebuild

Run from the deepsea directory, one command at a time. Arrange a handoff with the other artists first.

1. `edit/quiet.sh second/gate/slot.sh claim` requests slot 2. Wait for that daemon to close.
2. `edit/quiet.sh second/gate/slot.sh start` uses the shared lock and low.sh.
3. `edit/quiet.sh second/gate/gate.sh build look_NN '"resume":true,"width":1920,"height":804,"samples":12'` opens the working copy, builds with the shared cast and saves `crossing.blend`. Use a fresh number. For the lighting proxy add `,"proxy":true` inside the quotes. For a later build in that same session replace `"resume":true` with `"restore":true`.
4. `edit/quiet.sh second/gate/gate.sh look look_NN '"frame":288'` checks another pose on the live set.
5. For a full motion check after step 7 use `edit/quiet.sh second/gate/gate.sh rough rough_NN '"scene":"backdrop"'`. This replaces the existing odd frames in `second/rough/3`. Run `edit/quiet.sh second/gate/proof.sh` to check the light cues and encode the full preview.
6. `edit/quiet.sh second/gate/gate.sh landing look_NN '"frame":37,"samples":16'` opens `crossing.blend`, adjusts the first steep flight below the traveller, adds the ten people and saves `landing.blend`.
7. `edit/quiet.sh second/gate/gate.sh backdrop look_NN` isolates the horizon fade and saves `backdrop.blend`. Then `edit/quiet.sh second/gate/gate.sh rough steps_NN '"scene":"backdrop","test":true,"to":121,"samples":6'` reopens it for the opening test. Run `edit/quiet.sh second/gate/steps_proof.sh` to compare the frames in `first_steps` with the road test and make the preview.
8. `edit/quiet.sh second/gate/slot.sh release` closes the session and hands slot 2 back.

The set builder reads `source.blend`, the local copy made by `source.js`. Keep that copy for rebuilds. From the gate folder, run `../../edit/quiet.sh node check.mjs` for a projection check without Blender.
