# The last statues

The queue uses the self-contained scene in `../final/8.blend`. The final version is 07. Local frames 1–336 at 24 fps. The covered lamp first catches after frame 229. No preparation script is needed.

Version 07 restores the long, uneven shafts of gold. Each ray moves slowly about its own gap between the fingers. When a sightline approaches one of the faces, the gold fades back. All 24 statues retain their original lamp cues. The full-resolution check is `queue_07_301.png`. The additional checks at frames 241, 265, 283, 312 and 336 use the prefix `look_07_`.

Version 05 reuses the front Warden’s fluted shell from a copy of shot 5. All 24 figures wear it with a forward tilt. Some ribs are broken or missing. The face turns down towards the hands, with the cowl drawn back. Three cool rim lights fade to zero by frame 121. The original camera, hands, lamp, rays and animation come directly from `stage_04.blend`.

For the earlier head and fan checks see `look_05_<frame>_phone.png` at 1, 60, 121, 217 and 301. Seven more frames are named `look_review05_<frame>_phone.png`. The earlier full-resolution still and motion test marked 03 predate the shorter rays, the revised grip and the new heads.

## Rebuild

From this directory, run `zsh head.sh` and `../../edit/quiet.sh python3 -B compare.py` to regenerate and check the two local head meshes against the held sculpture. During a reserved astra_sleeper session, run `../7_sealed/run.sh adorn ID`. It reads `stage_04.blend` and `avenue_05.blend`, then saves `stage.blend`. The original `build.js` is the base pass only.

To regenerate the final ray pass in a reserved session, run `../7_sealed/run.sh shafts ID`. It reads the saved fan pass `stage_05.blend` and writes `stage.blend`. Run `../../edit/quiet.sh python3 -B queue_check.py ID` to reopen the result and render frame 301 with the production queue settings.
