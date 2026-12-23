#!/bin/zsh
set -euo pipefail
cd "${0:A:h}"
id="$1"
q=../../edit/quiet.sh
frames=(before$id/frame_*.png)
[[ ${#frames} == 76 ]]
for f in {265..415..2}; do [[ -s before$id/frame_0$f.png ]]; done
cat $frames | "$q" ffmpeg -y -v error -threads 2 -filter_threads 2 -f image2pipe -framerate 12 -vcodec png -i - -an -vf 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p' -frames:v 76 -c:v libx264 -threads 2 -crf 13 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart "exit_$id.mp4"
cat before$id/frame_{0265,0271,0275,0279,0283,0287,0293,0301,0309,0317,0325,0333,0345,0357,0359,0399}.png | "$q" ffmpeg -y -v error -threads 2 -filter_threads 2 -f image2pipe -vcodec png -i - -vf "crop=112:68:272:188,scale=336:204,tile=4x4" -frames:v 1 -threads 2 "exit_$id.png"
cat before$id/frame_{0289,0299,0309,0317,0325,0335,0345,0359,0365,0373,0381,0389,0397,0407,0415}.png | "$q" ffmpeg -y -v error -threads 2 -filter_threads 2 -f image2pipe -vcodec png -i - -vf "scale=480:201,tile=3x5" -frames:v 1 -threads 2 "passage_$id.png"
