#!/bin/zsh
# The Sleeper as a clip: renders every second frame, estimates the ones between, adds its part of the score.
# Frames that already exist are skipped, so running it again after a stop carries on where it was.
set -eo pipefail
cd "${0:A:h}/.."
R=$PWD; F=$R/shots/sleeper/frames
ba --session sleeper script - --root "$R" --timeout_ms 7200000 --params "{\"dir\":\"$F\",\"from\":33,\"to\":336,\"step\":2}" < edit/frames.js | python3 -c "import json,sys; d=json.load(sys.stdin); print(json.dumps(d.get('result') or d.get('error') or d)[:600])"
ffmpeg -y -v error -framerate 12 -pattern_type glob -i "$F/frame_*.png" -ss 33.333 -t 15.3 -i edit/score.wav -filter_complex "[0:v]scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv444p,minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,noise=c0s=4:c0f=t+u,tpad=stop_mode=add:stop_duration=2.6:color=black,format=yuv420p[v];[1:a]afade=t=in:d=0.5[a]" -map "[v]" -map "[a]" -c:v libx264 -preset slow -crf 17 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart -shortest edit/sleeper_clip.mp4
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate -of compact edit/sleeper_clip.mp4
