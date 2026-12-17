#!/usr/bin/env bash
# Remotion visual (with burned captions) + Jusup Kyrgyz VO + music + SFX -> final MP4 with cover in first 0.5 s
set -euo pipefail
cd "$(dirname "$0")"
B=build
ffmpeg -v error -y -stream_loop 2 -i $B/sfx_music.mp3 -af "atrim=0:60,afade=t=in:d=0.3" -c:a libmp3lame -b:a 192k $B/music60.mp3
read -r -a ST < <(python3 -c "import json;print(' '.join(str(x) for x in json.load(open('../kysh/src/kitep_data.json'))['voStarts']))")
read -r -a SC < <(python3 -c "import json;d=json.load(open('../kysh/src/kitep_data.json'));print(' '.join(str(int(s/30*1000)-150) for s in d['starts'][1:7]))")
IN=""; FC=""; MIX=""
for i in 1 2 3 4 5 6 7; do
  IN="$IN -i ../kysh/public/kitep/vo$i.mp3"
  FC="$FC[$((i-1))]aresample=48000,aformat=channel_layouts=stereo,adelay=${ST[$((i-1))]}:all=1[v$i];"
  MIX="$MIX[v$i]"
done
ffmpeg -v error -y $IN -filter_complex "${FC}${MIX}amix=inputs=7:normalize=0,highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,apad=whole_dur=60,atrim=0:60[o]" -map "[o]" -c:a pcm_s16le $B/vo.wav
ffmpeg -v error -y -i $B/vo.wav -i $B/vo.wav -i $B/music60.mp3 -i $B/sfx_page.mp3 -i $B/sfx_spark.mp3 -i $B/sfx_yawn.mp3 -filter_complex "
  [0]volume=1.8[vo];[1]anull[key];
  [2]aresample=48000,aformat=channel_layouts=stereo,afade=t=out:st=58.3:d=1.7[m0];
  [m0][key]sidechaincompress=threshold=0.015:ratio=10:attack=10:release=500,volume=0.22[mus];
  [3]aresample=48000,aformat=channel_layouts=stereo,asplit=2[r0][r1];
  [r0]adelay=$(( 300 - 300 + 600 )):all=1,volume=0.45[a0];[r1]adelay=$(( ${SC[0]} + 200 )):all=1,volume=0.45[a1];
  [4]aresample=48000,aformat=channel_layouts=stereo,adelay=$(( ${SC[2]} + 900 )):all=1,volume=0.5[c0];
  [5]aresample=48000,aformat=channel_layouts=stereo,adelay=$(( ${SC[3]} + 600 )):all=1,volume=0.45[c1];
  [vo][mus][a0][a1][c0][c1]amix=inputs=6:normalize=0:duration=longest,
    apad,atrim=0:60,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[out]" -map "[out]" -c:a pcm_s16le $B/mix.wav
ffmpeg -v error -y -i $B/visual.mp4 -loop 1 -t 0.8 -i COVER_kitep_1080x1920.jpg -i $B/mix.wav -filter_complex "
  [1]format=rgba,scale=1080:1920,fade=t=out:st=0.45:d=0.3:alpha=1,setpts=PTS-STARTPTS[c];
  [0][c]overlay=0:0:eof_action=pass[v]" -map "[v]" -map 2:a -t 60 -c:v libx264 -preset slow -b:v 9000k -maxrate 12M \
  -bufsize 20M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart KITEP_5_MUNOT_60s_1080x1920.mp4
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height -of compact KITEP_5_MUNOT_60s_1080x1920.mp4
