# One comparison: Fable as the last inspector (the user said yes, 27 Dec 2026)
The user asked whether an Inspector on Fable would differ from one on Opus, and agreed to try it once. Everything else in this batch stays on Opus.
- **When:** on the first film of the batch whose four gates are all closed. Once, on that film only. The other films do not wait for it.
- **Who runs it:** that film's maker chat (the film file is only there): one new agent, Agent tool, general-purpose, `model: fable`, not a fork, with the final-gate prompt of `MAKER.md` section 4 and this added: "This is a comparison. Do not open anything in `inspection/`, `approved.md` or `BUILD.md`. Do not run `engine.py verdict`: write your verdict JSON to `videos/<slug>/inspection/compare_fable.json` instead."
- **It does not reopen the gate** and nothing in the film is changed because of it. The maker commits the file and tells the parent.
- **The parent compares** it with `final.json`: which faults both saw, only Opus, only Fable; opens the picture at every fault only one of them named, to see whether it is real. The user gets the short result and decides on any repair.
- **Decision rule told to the user:** real faults that Opus missed: Fable for the last inspection only. Nothing new: stay fully on Opus. One film is one sample: say so.

## Result (Don't Come Home, 27 Dec 2026): one film, one sample
Both: 0 serious, passed. Both saw the face snapping to calm at 56.6 s and captions on the shirt print.
Only Fable: the horror bed nearly gone from 3 to 17 s (measured by the maker, 19 to 22 dB under the voice); the double door opening with no hand (30.15 s); Maa's tears gone in one frame (44.9 s, seen in the frames); the boy's smirk on a line of doubt (19.5 s, seen in the frame).
Only Opus: the drowned door creak (45.2 s); the black lump hand (51.25 s); two hands merging (19.9 s); a caption on his chin (55.0 s).
Reading: neither is stricter; they miss different things. The bed is now check HI-F5.
