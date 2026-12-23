#!/bin/zsh
# usage: quiet.sh <command ...>
# Runs a helper (ffmpeg, python, node) so that nobody notices it: only on the slow cores, behind every other app, and with
# at most two threads for the usual number libraries. One at a time. ffmpeg and x264 need "-threads 2" of their own.
# While edit/NIGHT exists the client is asleep, so the helper runs at normal speed. A Blender started from it inherits that.
export OMP_NUM_THREADS=2 OPENBLAS_NUM_THREADS=2 VECLIB_MAXIMUM_THREADS=2 MKL_NUM_THREADS=2 UV_THREADPOOL_SIZE=2
[[ -f ${0:A:h}/NIGHT ]] && exec "$@"
exec taskpolicy -b nice -n 19 "$@"
