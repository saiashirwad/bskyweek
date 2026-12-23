#!/bin/zsh
# usage: film.sh <out.mp4>
# Joins the finished shots, adds a little grain and the score, and ends on black. A shot that only has every second
# frame gets the ones between estimated, so the same script makes the first cut and the final film.
set -eo pipefail
cd "${0:A:h}/.."
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
YUV="scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv444p"
BETWEEN="minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1"
for entry in avenue:288 well:240 carrier:240 sleeper:304; do
  s=${entry%:*}; n=${entry#*:}; F=shots/$s/final; have=$(ls $F/frame_*.png | wc -l | tr -d ' ')
  if (( have >= n )); then fps=24; chain="$YUV"
  elif (( have * 2 >= n )); then fps=12; chain="$YUV,$BETWEEN"
  else echo "$s has only $have of $n frames"; exit 1; fi
  nice -n 15 ffmpeg -y -v error -framerate $fps -pattern_type glob -i "$F/frame_*.png" -vf "$chain,tpad=stop_mode=clone:stop_duration=1" -frames:v $n -r 24 -c:v ffv1 "$T/$s.mkv"
  echo "file '$T/$s.mkv'" >> "$T/list.txt"
  echo "$s: $have of $n frames rendered"
done
nice -n 15 ffmpeg -y -v error -f concat -safe 0 -i "$T/list.txt" -i edit/sound/film.wav -filter_complex "[0:v]noise=c0s=4:c0f=t+u,tpad=stop_mode=add:stop_duration=3.2:color=black,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709[v]" -map "[v]" -map 1:a -c:v libx264 -preset slow -crf 17 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart -shortest "$1"
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,nb_frames -of compact "$1"
