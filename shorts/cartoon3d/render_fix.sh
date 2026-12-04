#!/bin/bash
# usage: ./render_fix.sh <CompId> <out.mp4>
id=$1; out=$2
F=/tmp/claude-0/-home-user-bema/95a0d11e-5066-5caf-a1b8-f0b4c9aa1b5c/scratchpad/frames_$id; mkdir -p $F
npx remotion render $id out/raw_$id.mp4 --gl=swangle --concurrency=2 --browser-executable=/opt/pw-browsers/chromium --log=error >/dev/null 2>&1 || { echo render failed; exit 1; }
ffmpeg -v error -y -i out/raw_$id.mp4 -start_number 0 $F/%03d.png
for it in 1 2 3; do
  BAD=$(/tmp/claude-0/-home-user-bema/95a0d11e-5066-5caf-a1b8-f0b4c9aa1b5c/scratchpad/seg/bin/python /tmp/claude-0/-home-user-bema/95a0d11e-5066-5caf-a1b8-f0b4c9aa1b5c/scratchpad/badtile.py $F)
  echo "iter $it: $(echo $BAD | wc -w) bad"
  [ -z "$BAD" ] && break
  for fr in $BAD; do npx remotion still $id $F/$(printf %03d $fr).png --frame=$fr --gl=swangle --browser-executable=/opt/pw-browsers/chromium --log=error >/dev/null 2>&1; done
done
ffmpeg -v error -y -framerate 30 -i $F/%03d.png -i out/raw_$id.mp4 -map 0:v -map 1:a -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest $out
ffmpeg -v error -y -i $out -vf "select='not(mod(n,4))',scale=54:-1,tile=21x4" -frames:v 1 out/prev/tile_$id.png
ffprobe -v error -show_entries format=duration -of csv=p=0 $out
