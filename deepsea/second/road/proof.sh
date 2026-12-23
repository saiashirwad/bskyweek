#!/bin/zsh
set -euo pipefail
cd "${0:A:h}"
id="$1"
q=../../edit/quiet.sh
cat ../rough/4/frame_*.png | "$q" ffmpeg -y -v error -threads 2 -filter_threads 2 -f image2pipe -framerate 12 -vcodec png -i - -an -vf 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p' -frames:v 228 -c:v libx264 -threads 2 -crf 15 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart "motion_$id.mp4"
"$q" ffmpeg -y -v error -threads 2 -filter_threads 2 -i "motion_$id.mp4" -vf "select='eq(n,0)+eq(n,12)+eq(n,23)+eq(n,30)+eq(n,44)+eq(n,48)+eq(n,60)+eq(n,95)+eq(n,114)+eq(n,126)+eq(n,138)+eq(n,151)+eq(n,155)+eq(n,160)+eq(n,215)',scale=480:201,tile=3x5" -frames:v 1 -threads 2 "poses_$id.png"
