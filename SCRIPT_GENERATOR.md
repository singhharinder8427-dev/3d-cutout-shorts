# Script generator

Every new Short starts here. It turns either the user's own script or a researched idea into a narration in the house storytelling style:
the style of the reference channel (Ricks Clips, see [Director Notes](DIRECTOR_NOTES.md#reference-channel-ricks-clips-studied-20-dec-2026))
and of this kit's example, `videos/why-nasa-floods-every-shuttle/script.txt`. Copy the **way** the stories are told, never the words,
story or characters of any existing video.

## Step 0: ask which route

Before anything else for a new Short, ask the user one question with two choices (use the question tool when you have one, else a
numbered list) and wait for the answer:

**Default (user, 21 Dec 2026): phenomenon-first.** Unless the user hands you a script, use Route 3. Every Short is a phenomenon with a
story built around it, the way the reference channel does it.

1. **"I already have a script"**: the user pastes it (or a rough idea, notes, a transcript of their own). You recreate it in the house style.
2. **"Find an idea for me"**: you search for true story ideas, validate them, the user picks one, and you write the script.
3. **"Phenomenon-first" (default)**: you pick any real phenomenon (see Route 3) and invent the story around it.

Then follow that route below. All routes end at the same **script check** and the same STOP.

## Route 1: recreate the user's script

1. **Read it for the core.** Write down, in one line each: the one true surprising fact the script is really about, the clever or odd act,
   who did it, the number that makes it real, and the result. If the pasted text has no clear true fact, say so and offer route 2.
2. **Check the facts.** Every fact the new script will state as true needs two independent sources (an official page, a museum, a
   newspaper, a book). Search for them. Write them in `videos/<slug>/sources.md`, one line per fact with both links. A fact you can't
   source twice is dropped or turned into the dramatized part of the story (see "True and made up" below). Tell the user what changed.
3. **Recast it as a story.** Build the cast (the hero who does the odd thing, the mocker who laughs, a rival or rule that makes it a
   contest, a recurring taunt object), then write the beats below. Keep the user's facts, topic and any line they mark as must-keep;
   change everything else freely so it reads in the house style and is original.
4. **Run the script check**, fix what it flags, then go to the STOP.

## Route 2: find and validate an idea

1. **Search.** Look for true, little-known stories of this shape: *someone does something clever or odd, people laugh at it, then it's
   proven right* (or *a strange old practice that turns out to be genius*). Good hunting grounds: clever tricks and loopholes in history,
   odd jobs, crimes with a twist, engineering that looks wrong but is right, psychology and odds, everyday "why is it like this" things.
2. **Validate each candidate** and keep only the ones that pass every gate:
   - **True:** two independent sources for the core fact (links listed).
   - **Little known:** not a story most viewers already know; the title alone makes people ask "wait, why?".
   - **Visual:** the odd act, the test and the result can each be shown as a picture (nothing that only works as talking).
   - **Has a contest:** a natural mocker, rival, boss or rule, or one you can dramatize without changing the true fact.
   - **Has a number or name:** a real figure the "You see" line can land on (300,000 gallons, 290 feet, a year, an inventor).
   - **Fits 60 seconds:** one idea, one twist.
3. **Score** each passing idea 1–5 on: curiosity gap (how badly you want the answer), stakes, visual payoff, familiarity of the subject
   (rockets, money, prisons, pirates, samurai and food beat obscure machinery), and twist strength. Total out of 25.
4. **Present a numbered list of 6–8**, best first. For each: a title in a house pattern, one line (who, the odd act, how it was proven
   right), the score, and the two sources. Wait for the user to pick a number.
5. For the pick, write `sources.md` (two sources per fact), write the beats below, and run the script check.

## Route 3: phenomenon-first (the default; user's discovery, 21 Dec 2026)

The reference channel does not hunt for stories. Every one of its videos takes **one phenomenon** (a thing that works a certain way) and
**builds a story around it** with a made-up character who has an objective. The phenomenon is the source; the story is only the vehicle
that makes it watchable. The story does not need to be real. Only the phenomenon and the fact line must be.

1. **Pick a phenomenon. It is not only science (user, 21 Dec 2026).** It can be a science or engineering fact, a real event, **or a moral / lesson / mind trap**
   (a principle, a proverb, a story's moral). For a moral, the lesson is the phenomenon and the story is invented staging; never claim the
   staging is true, and when a famous anecdote is partly legend (the cobra bounty, the bomber armor) say "a story goes" or keep it as
   plain staging. Any "why is it like this?" thing: an object, a rule, a natural effect, a design detail, a habit of the body or of
   money. Examples already used: sound tearing a rocket apart (water tower), a tiny hole in a plane window, a tree beside a road, a flooded
   country. Do not limit yourself to history anecdotes or earlier research; the pool is everything in the physical and human world.
   The bank is `ideas/phenomena.json`; `node tools/ideas.mjs` ranks it and shows each idea's open gates (`show <id>` for the full wrapper).
   For a batch, list 15–20 phenomena with a one-line true explanation each, grouped by area (engineering, transport, body, money, food,
   nature, safety rules, odd jobs, buildings, machines).
2. **Gates (all must pass):** one true explanation with two independent sources; a **visible cause and effect** (you can show it going
   right and going wrong); a surprise (most viewers guess wrong); a real number; fits 60 seconds.
3. **Wrap it as a story** by answering four questions, in one line each:
   - **Subject:** a role (a rookie engineer, a warden), never a real person.
   - **Objective:** what they must achieve. The phenomenon has to be what decides it.
   - **Mocker and contest:** who says it will not work, and the rule or rival that raises the stakes (with a taunt object for the running gag).
   - **Test:** the moment the phenomenon plays out. The hero's side works, the rival's side shows the failure.
4. **Write it to the house beats** (below), the fact line in "You see, … really …", then the script check and the STOP.
5. **Sources** in `sources.md`: two per fact; list the invented staging separately.

First Short made this way: `videos/plane-window-hole/` ("Why Airplane Windows Have a Tiny Hole").

## The house storytelling style

**Shape.** A short cartoon drama built around one true fact. A hero does something that looks stupid. Someone mocks it out loud. A
contest or rule raises the stakes, and a running gag (a taunt object or line) keeps coming back. Both sides are tested and the
difference is shown with the senses (sound, shaking, smoke). The narrator steps in with **"You see, …"** to give the real fact and its
number, then a picture a child gets (**"It's like …"**). The hero wins calmly, the mocker takes cartoon damage, and the taunt object is in
the last line.

**Beats** (one sentence per line; line numbers are a guide for a 60-second Short):

| # | Beat | What it does | Pattern from the example |
|---|---|---|---|
| 1 | Hook (line 1, first 3 s) | The odd act plus the mystery or real reason, with a contrast | "A rookie engineer dumped a whole water tower under his rocket — not to put out a fire, but to stop sound waves from tearing it apart." |
| 2 | Reaction | Where we are, and someone's shocked reaction as a picture | "In the control room, his boss's jaw hits the desk." |
| 3 | Mockery | The mocker's own quoted words, with the number, as an insult | "300,000 gallons? You're watering a rocket like a houseplant!" |
| 4 | Calm hero | One short deadpan line: the hero just keeps going | "He just fills the water tower back up." |
| 5 | Stakes | "You see, …": the rival and the rule that makes it a contest | "You see, his rival runs the bone-dry pad next door, and the boss will close whichever pad launches worse." |
| 6 | Taunt | The running gag, quoted, tied to an object | "Every morning, his rival squeaks a rubber duck over the fence, 'Nice bathtub! Want a duck for your rocket?'" |
| 7 | First test | Both sides tried; a sensory contrast with "while" | "…the rival's dry pad rings like a giant bell, while his wet pad barely hums." |
| 8 | The big moment | "Then, on …, both … at the same second." | "Then, on launch morning, both shuttles light their engines at the same second." |
| 9 | Rival fails | The failure, step by step, in physical detail | "On the dry pad, the roar slams into bare steel and bounces straight back up, rattling…" |
| 10 | Hero succeeds | "But on his …", the clever thing working, big and visual | "But on his pad, water pours down from his 290-foot tower, and the roar drowns in a giant white cloud." |
| 11 | The real fact | "You see, [real organisation or people] really [did it] …", the true claim, sourced | "You see, NASA really flooded the pad for every shuttle launch." |
| 12 | Simple picture | "It's like [everyday thing]: [why]." | "It's like screaming underwater: you can scream all you like, but no one can hear you." |
| 13 | Why it matters | "So when …" / "But without …, the … literally …!" | "But without that water, the shuttle literally destroys itself with its own roar!" |
| 14 | Payoff | The mocker's cartoon damage, the taunt object back in the last words | "…shedding tiles that rain down on the rival, rubber duck still in hand." |

**Voice rules**
- Length: 55–70 seconds read fast (about 210 words a minute): **190–245 words**, 13–18 lines.
- When the user wants it **under 60 seconds**: **160–185 words**, 11–15 lines; check with `--max 60`. Merge or drop the second taunt and the rival-fails detail first; keep the hook, the mockery, both "You see" lines, the picture and the payoff.
- One sentence per line; most lines 10–20 words, **none over 28**.
- Present tense for the story ("hits", "fills", "rattles"); past tense only for the hook's odd act and the real-fact line.
- Characters are roles, not names: "a rookie engineer", "his boss", "his rival", "the warden", "a pirate captain". Real names only for
  real, sourced people or organisations in the fact line.
- Plain spoken words, contractions, one or two exclamations, no jargon without a picture. Numbers as the captions should show them
  (300,000; 290-foot).
- Every line names something to show (a person doing something, an object, a place). If a line can't be drawn, rewrite it.
- No "subscribe" line unless the user asks for one; the last line should loop well into the first.

**True and made up.** The cartoon drama (the rival, the boss, the duck) is invented staging; the fact line, the numbers and the
"proven right" outcome must be true and sourced twice. Never put invented words in a real, named person's mouth, and never claim an
invented event happened. If the true story already has a real mocker or rival, use them with sourced quotes.

**Titles.** Write five, 4–8 plain words, in the house patterns, and recommend one:
- "Why ___" (Why Sailors Carried Storm Oil)
- "How ___" (How Mine Salting Worked)
- "The ___ That/Who ___" (The Burglar Who Only Moved Furniture)
Never give the answer away in the title.

## Script check

Save the narration as `videos/<slug>/script.txt` (narration only, one sentence per line) and the chosen title as
`videos/<slug>/title.txt`, then run:

```bash
node tools/script-check.mjs videos/<slug>            # add --max 60 for a Short under a minute
```

It reports the word count, the read time at 210 words a minute, the longest line, and whether the hook, the quoted mockery, the
"You see" stakes and fact lines, the "It's like" picture, the running gag returning in the last line, present tense and the title
pattern are there. Fix every FAIL, look at every WARN, and run it again.

## STOP

Show the user: the title (with the four alternatives), the script, the check report in one line, and the sources (route 1: also what you
changed from their version and why). When the user approves the script (or pastes their own edit as approved), save it to
`script.txt` exactly as given and use it word for word from then on. Then continue with the voice (SKILL.md §3).
