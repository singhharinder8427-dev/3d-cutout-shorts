# Experiment: a new visual style for Hindi Shorts (user, 2 Jan 2027)

**Only on the branch `experiment/hindi-visual-style`. Never merge to `main` until the user says so.**
The user, in Hindi, translated: "I have to implement this in my engine ... whatever Hindi Short we make now, the way this man writes the scripts of his videos, I want ideas like that too, in his style; and the apparel on the characters, as mentioned in this report, the same thing, and the visual style as well. First we will make one experimental story ... do not put this in the main branch, make a separate branch. We will save the experiment there. If we like the visuals, the story ideas, the new things, then we will merge it into main." And: the like button idea is dropped for now.

**Source:** the user's "Visual style spec for the video engine": 72 stills from each of two channels, Rick's Clips and our English one. **It measured our English films, not our Hindi ones.** Its own words: "Do not copy Rick's designs one for one", and that better looks bring more views is "untested".
This is for storytelling Shorts (a clever or odd act, mocked, then the turn), not horror. Script: the house style of `SCRIPT_GENERATOR.md` in everyday Hindi (`guide/hindi.md`).

## What every film of the experiment follows
1. **Shadows are plum or violet,** never olive or teal. `mood(world, 'day' | 'dusk' | 'night' | 'indoor')`; check `python kit/hindi/look.py <stills>`.
2. **Night is night:** violet-blue, mean brightness about 60, one warm lamp or window against it (`--night`).
3. **Every shot has a named light:** low sun, lamp, window, bulb cone, moon. Written in the storyboard.
4. **Three layers in every shot** (something near, the subject, the background), at least three things only this story has, a contact shadow and a rim of light on people.
5. **The default face is deadpan.** Big feelings are kept for the turn and the payoff. Faces change on the words, about every 0.5 to 1.5 s, never over 2 s: `faceTrack()`, checked by `longHolds()`.
6. **Head first, then hands.** The body is nearly still while talking or thinking; a push leans the whole body; a hand to the face comes with a new face.
7. **Costume:** each main person has one hat or hairstyle that reads as a silhouette, one signature colour, 2 or 3 small details and one prop of the story; rivals in clearly different colours; the same look in every shot. `castGaps()`.
8. **Shot sizes change:** wide, medium, face, hand or object, from above. Frame 0 is already mid-action.
9. **Captions:** 1 or 2 words, white with a dark edge.

| Face | Name here | For |
|---|---|---|
| Deadpan | `deadpan` (`L`, `R`) | default, the doubter |
| Annoyed | `annoyed` | the rival, a problem |
| Surprise | `turnShock` | the turn |
| Side glance | `glanceL`, `glanceR` | suspicion, noticing |
| Smug | `trick` | the one with the trick |
| Calm | `calm` | patience, ignoring |
| Happy | `happy` | the payoff only |
| Strain | `strain` | effort, pain |
| Panic, crying, rage | `worried` with `marks.sweat`, `cry`, `furious` | danger, loss, one comic beat |

## The report's costumes, in Indian dress (ours, to be judged by the user)
| Role | Silhouette | Colour | Details | Prop |
|---|---|---|---|---|
| Rich man, showman | tall turban with a plume, or gelled hair | maroon | gold buttons, flower, waistcoat | cane |
| Policeman | peaked cap with a star | khaki | belt, badge, moustache | lathi |
| Clerk, officer | side parting, glasses | sky blue | pens in the pocket, tie, lanyard | rubber stamp |
| Villager | white gamchha turban | cream | checked towel, lungi | bidi tin, stick |
| Worker | hard hat or orange cap | orange | hi-vis vest, gloves | gas cutter |
| Con man | slicked hair, thin moustache | bottle green | shades, gold chain, open collar | briefcase |

## Where it meets older rules
- **Skin stays Indian** (rule 18). The report notes that Rick's faces are all ivory white but does not ask us to do it. The user can choose after the first test pictures.
- The one continuous camera (Standing Order 4b) stays; shot sizes change by moving, not by cutting.
- Rules H2 to H14 stay. Standing Order 13 stays too: deadpan is a feeling held back, not a person who does nothing.

## State
**First pictures, 2 Jan 2027** (the user: "render our finalized character style in these new colours ... 5 such shots ... new clothes, new caps, props ... show me before and after"): `videos/style-test/`, five scenes, each built once and lit twice. Even seconds = our old light, odd = the new mood:
`node tools/render-sw.mjs videos/style-test --stills 0.5,1.5,2.5,3.5,4.5,5.5,6.5,7.5,8.5,9.5 --workers 4` (about 15 s). **Verdict of the user: waiting.**
- "Finalized character style" was read as the locked figures of `kit/english/` (the only style the user locked): paper-white face, brush line. Here they wear Indian clothes. This is for the experiment only; whether Hindi films may use them for good (rule 18: Indian skin tones) is the user's decision.
- Built: moods with sky, grade and the people's own light (`mood`, `dressLight`), ten faces, face timing, cast check, `look.py`; in the test folder ten Indian costumes, seven kinds of headgear, eleven props.
- Measured: all five new pictures have plum or violet shadows, three of the old five do not. Still off the report's numbers: day is brighter (146, report about 111), the street night is at 79 (report about 60), dusk leans to red.
- The five scenes are one per story idea; no story is chosen yet. Ideas offered: `ideas.md`.
