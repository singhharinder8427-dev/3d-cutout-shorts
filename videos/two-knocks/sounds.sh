#!/usr/bin/env bash
# Makes out/sfx/*.wav from the CC0 recordings in sfx_sources.md (put them in $1 as <freesound id>.mp3), plus the low double of its whisper from the voice take.
set -eu; S=$1; cd "$(dirname "$0")"; O=out/sfx; mkdir -p $O; f() { ffmpeg -v error -y -i "$S/$1.mp3" -af "$3" -ar 48000 -c:a pcm_s16le $O/$2.wav; }
# your knuckles on the thin wall: dry, short, no body. One file, two hits (0.10 and 0.47 s)
f 662900 you "highpass=f=170,equalizer=f=1500:t=q:w=1:g=5"
# the answer: somebody's knuckles on the far side (hits at 1.02 and 1.32 s); then the same, duller and with a wooden body: not the wall at all
f 452864 far "lowpass=f=1500,highpass=f=110"
f 268500 wood "asetrate=44100*0.72,aresample=48000,lowpass=f=2400,equalizer=f=150:t=q:w=1:g=6"
f 25648 deep "apad=pad_dur=0.5,aecho=0.8:0.5:60|110:0.35|0.2"
f 275160 slam "lowpass=f=2600"
f 155142 drone "highpass=f=45,equalizer=f=600:t=o:w=2:g=6"   # lifted where a phone speaker can play it
for p in "345230 fan" "274379 musicbox" "249716 heartslow" "688735 heartfast" "260186 breath" "341908 gaspA" "180005 gaspB" "414213 gaspC" "69291 giggleA" "69293 giggleB" "175435 bangles" "444389 creak" "151886 creak2" "214849 cup" "533146 drip" "146805 trunk" "443475 nails" "830466 claw" "217656 knuckle" "134025 neck" "830244 stingA" "887146 stingB" "408141 boom" "192672 stab" "683667 riser" "545803 riser2" "367308 strings" "316797 ghosts" "234044 ghosts2" "567723 beast"; do set -- $p; f $1 $2 anull; done
f 509932 city "highpass=f=70,lowpass=f=5000"
f 591873 train "lowpass=f=1400,aecho=0.7:0.5:180|340:0.4|0.25"
f 108515 sheets "highpass=f=180"
# its voice: your own take of the whispered line, a low copy and a breathy copy, to lie under the clear one
ffmpeg -v error -y -ss 51.0 -t 2.95 -i vo.wav -af "rubberband=pitch=0.70,lowpass=f=1800,aecho=0.8:0.6:45|90:0.4|0.25,afade=t=out:st=2.75:d=0.2" -ar 48000 $O/itlow.wav
ffmpeg -v error -y -ss 51.0 -t 2.95 -i vo.wav -af "rubberband=pitch=1.12,highpass=f=1900,tremolo=f=9:d=0.5,afade=t=out:st=2.75:d=0.2" -ar 48000 $O/itair.wav
ls $O | wc -l
