#!/bin/zsh
set -eu
cd "${0:A:h}"
q=../../edit/quiet.sh
f=(../test/5/frame_*.png)
[[ ${#f} == 78 ]]
cat $f | "$q" ffmpeg -v error -threads 2 -filter_threads 2 -y -f image2pipe -framerate 6 -vcodec png -i - -vf "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p" -an -threads 2 -c:v libx264 -crf 13 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart "motion_$1.mp4"
cat ../test/5/frame_{0001,0021,0041,0061,0081,0097,0117,0141,0157,0173,0197,0209,0229,0265,0309}.png | "$q" ffmpeg -v error -threads 2 -filter_threads 2 -y -f image2pipe -vcodec png -i - -vf "scale=480:201,tile=3x5" -frames:v 1 -threads 2 "arcs_$1.png"

cp "arcs_$1.png" ../test/proof_5.png
