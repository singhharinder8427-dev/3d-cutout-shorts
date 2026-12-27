# Recorded sounds used (Epidemic Sound, through the user's Higgsfield connection; downloaded 26 Dec 2026 for this video)
Files sit in `out/sfx/` and are not committed. Every new video, and every new version sent to the user, needs its own download.
**Open:** whether these may be used on YouTube on the free plan. The user must check before publishing.

| file | id (epidemic_sound:) | what |
|---|---|---|
| gate | 2283070d-09a4-4acf-88fa-c1165bcd5d0a | iron gate squeak, open, long |
| keys | 7a867d2b-edc3-4a96-a5ca-0d4cfeb9e88e | keys jingling in a hand |
| baredown | 8315d150-ad15-48c7-8f6a-797a658e4896 | bare feet down concrete stairs (the four who leave) |
| barerun | 6245804f-3d11-429a-8fde-f7428fbdcfab | bare feet sprinting on concrete |
| slip | 7552e233-b1b6-44ed-b568-0d4f8463aa26 | slippers running on concrete |
| traffic | ac5a26af-0dea-4311-9333-1925aba5faba | dense street traffic, horns, Kolkata |
| day | 24785826-3cb7-4fd3-810b-aac685c619ab | neighbourhood afternoon, birds, Kolkata |
| eve | 30683c61-7a69-467c-b18e-b9115a582bfc | village evening, crickets, Amethi, Uttar Pradesh |
| temple | 980cf937-4f55-4658-b4d7-8eafa84b870a | temple bells far away, India |
| laugh_m | 71e27a75-49cd-4ed2-b47a-6bb14a61fec7 | hearty male laugh (Papa) |
| laugh_g | 2a4e19dc-1765-451b-ae60-dc4b449b3db1 | girl laughing |
| scream_g | 303ead62-6486-4387-9662-6c8db75ee738 | two girls screaming |
| scream_f | a0c4283d-a8eb-4625-968d-56b5164bb447 | female horror scream |
| scream_m | bcf845c9-a442-4c59-aa07-f85464fce5af | male fearful scream |
| gasp_f | 45c1f0e2-ba69-47f4-9732-e960d79591a4 | female gasps |
| gasp_m | d0ebe8dc-a0de-42a2-8e26-189d7c963236 | male gasp |
| sob | cef8b46b-5c50-4cbd-9025-849d2bb88499 | frightened child sobbing |
| breath | 6f8f0ed6-7417-4acb-b08d-6c8942cf7c36 | scared breathing |
| drone | 4bb60754-bae8-4434-a5eb-95a9b29ad3af | horror drone |
| water | 49e01a27-2d38-4946-bbc8-b1c8cddcb69f | bowed waterphone, horror |
| strings | 8c19f607-5a33-4196-8c18-8c4d53e5326b | horror strings |
| riser | 22312e5b-fb3f-43d7-ab41-ac3763864db5 | build-up |
| sting | 3c7e0fbe-d5ad-424d-9e1f-9d5c1309c02d | jump scare hit |
| boom | d106e784-e06e-4673-ae48-a36e145a715d | dark low boom |
| heart58 | 39b81e29-d741-44c3-966a-202ec7feb4bc | heartbeat, slow |
| heart115 | 38e59250-c6a2-4fda-8ee1-7c416d6e6d2c | heartbeat, fast |
| whispers | f03a9ff5-d774-4264-8b47-40afc9940462 | ghostly whispers |
| rattle | 5a4c1402-9dcc-468d-8018-ba8441d17d51 | lock rattling |
| keyturn | 6a999980-e1d9-4fd0-99dc-3ccbd4fba9af | key going in and turning |
| door | 1bcee883-f74b-4576-87e4-fcb06072e60d | heavy double wooden door creak |
| bolt | 44c6ff40-ce61-4710-b884-aff97c34d9e0 | metal slide bolt |
| poweroff | 355f6a65-608d-44d0-aa81-ee7bd5d512c0 | mains switch |
| potroll | d5f7e85b-b808-4d28-8ea6-1c47adf8a0a5 | clay pot rolling (umbrella stand) |
| clock | ebf4cc72-229c-4507-9e99-1b8e0b77a5d7 | old wall clock |
| engine | 7f58d014-36ce-43bf-89a1-8c103c260bfb | old car idling |
| horn | 074a612f-eb3e-409e-8bae-2ff8e7e2df4a | small car horn, short |

## Made from these and from the user's take (ffmpeg)
- `laugh_in`, `laughg_in`: laugh_m / laugh_g through a wall. `highpass=f=110,lowpass=f=1150,lowpass=f=1500,aecho=0.8:0.7:45|95|160:0.45|0.3|0.2` (girl: highpass 160, one lowpass 1500).
- `voice_in` (behind the door, scene 12): vo.wav 51.12 s + 0.92 s. `apad=pad_dur=1.4,asetrate=24000*0.94,aresample=44100,highpass=f=120,lowpass=f=1400,aecho=0.8:0.8:70|150|260|420:0.6|0.45|0.35|0.22`
- `voice_boy` (you copy the line, scene 6): vo.wav 7.16 s + 1.32 s. `apad=pad_dur=1.2,asetrate=24000*1.16,aresample=44100,highpass=f=260,lowpass=f=3200,aecho=0.8:0.8:110|230|380:0.5|0.35|0.22`
- `voice_far` (landlord's echo, scene 3): the same cut. `apad=pad_dur=1.4,highpass=f=300,lowpass=f=2400,aecho=0.7:0.9:320|640:0.6|0.35`

Build: `node videos/house-is-full/cues.mjs`, then `tools/audio/mix.py`, then lay `mix.wav` over `out/house-is-full.mp4` with ffmpeg (`-c:v copy -t 69.6`), not `--mux`.
Numbers: -14.0 LUFS, voice 12.4 dB over the rest while speaking, 237 of 239 words heard by speech recognition in the full mix (239 in the voice alone).
