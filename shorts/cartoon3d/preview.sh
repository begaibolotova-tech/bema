#!/bin/bash
# usage: ./preview.sh <CompId> <outname> frame1 frame2 ...
id=$1; name=$2; shift 2
mkdir -p out/prev
args=""
for fr in "$@"; do
  npx remotion still $id out/prev/${name}_$fr.png --frame=$fr --scale=0.25 --gl=swangle --browser-executable=/opt/pw-browsers/chromium --log=error >/dev/null 2>&1 || echo "fail $fr"
  args="$args -i out/prev/${name}_$fr.png"
done
ffmpeg -v error -y $args -filter_complex hstack=$# -frames:v 1 out/prev/${name}_sheet.png
