#!/bin/bash
# usage: ./endcard.sh <in.mp4> <episode number> <out.mp4>
in=$1; n=$2; out=$3
FONT=/usr/share/fonts/opentype/inter/InterDisplay-Black.otf
T=$(mktemp -d -p /tmp/claude-0/-home-user-bema/95a0d11e-5066-5caf-a1b8-f0b4c9aa1b5c/scratchpad)
ffmpeg -v error -y -sseof -0.1 -i "$in" -frames:v 1 -update 1 $T/last.png
ffmpeg -v error -y -loop 1 -t 1.4 -framerate 30 -i $T/last.png -i public/sfx/ding.wav -filter_complex "
[0:v]gblur=sigma=22,eq=brightness=-0.08,
drawbox=x=0:y=0:w=iw:h=ih:color=black@0.15:t=fill,
drawtext=fontfile=$FONT:text='MOMO':fontsize=250:fontcolor=white:borderw=16:bordercolor=0xd62828:x=(w-tw)/2:y=700-80*max(0\,1-t*4):alpha='min(1,t*5)',
drawtext=fontfile=$FONT:text='EPISODE $n':fontsize=110:fontcolor=0xffd23f:borderw=10:bordercolor=0x3a2a20:x=(w-tw)/2:y=1000:alpha='min(1,max(0,(t-0.2)*5))',
format=yuv420p[v];
[1:a]aresample=48000,aformat=channel_layouts=stereo,apad,atrim=0:1.4,volume=0.8[a]" -map "[v]" -map "[a]" -c:v libx264 -crf 18 -c:a aac -b:a 192k -r 30 $T/card.mp4
ffmpeg -v error -y -i "$in" -i $T/card.mp4 -filter_complex "[0:v][0:a][1:v][1:a]concat=n=2:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$out"
ffmpeg -v error -y -ss $(echo "$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$out") - 0.3" | bc) -i "$out" -frames:v 1 out/prev/card_$n.png
