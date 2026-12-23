#!/bin/zsh
# usage: clip.sh <frames folder> <music.wav> <out.mp4>
# A single shot as a finished clip: every frame at 24 fps, a short fade in, a little grain, the music, and black at the end.
set -eo pipefail
nice -n 15 ffmpeg -y -v error -framerate 24 -pattern_type glob -i "$1/frame_*.png" -i "$2" -filter_complex "[0:v]scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv444p,fade=t=in:d=0.7,noise=c0s=4:c0f=t+u,tpad=stop_mode=add:stop_duration=3:color=black,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709[v]" -map "[v]" -map 1:a -c:v libx264 -preset slow -crf 16 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart -shortest "$3"
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,nb_frames,r_frame_rate -of compact "$3"
