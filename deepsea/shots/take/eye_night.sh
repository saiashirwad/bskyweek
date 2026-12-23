#!/bin/zsh
# Start an assigned session with ../../edit/low.sh astra_sleeper separately.
set -euo pipefail
cd "${0:A:h}"
ID=${2:-08}
quiet=../../edit/quiet.sh
case "$1" in
 build)
  ./eye.sh eye_night "$ID"
  ./eye.sh well "night_$ID"
  ./eye.sh eye_night_check "$ID" ;;
 stills)
  ./eye.sh eye_look "$ID" '"frames":[1255,1280,1310,1401,1460,1213,1344],"width":1280,"samples":16'
  "$quiet" python3 -B eye_night_review.py "$ID" ;;
 motion)
  mkdir -p rough_03/well
  EYE_DIR="$PWD/rough_03/well" ./eye.sh frames "night_$ID" "\"from\":1201,\"to\":1345,\"width\":640,\"height\":360,\"step\":2,\"samples\":6"
  "$quiet" python3 -B eye_night_review.py motion
  "$quiet" ffmpeg -loglevel error -threads 2 -filter_threads 2 -framerate 12 -pattern_type glob -i 'rough_03/well/frame_*.png' -c:v libx264 -threads 2 -crf 15 -preset veryfast -pix_fmt yuv420p -movflags +faststart -y rough_03/well_motion.mp4
  "$quiet" ffprobe -v error -show_entries stream=width,height,nb_frames,r_frame_rate -of compact rough_03/well_motion.mp4 ;;
 save) ./eye.sh eye_night_save "$ID" ;;
 *) exit 2 ;;
esac
