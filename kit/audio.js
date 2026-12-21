// Sound cues a shot declares (20 Dec 2026). Pure data: nothing plays in the renderer; `node tools/render-sw.mjs videos/<slug> --audio-cues`
// collects every shot's cues into out/audio_cues.json (chapter seconds) and tools/audio/mix.py turns them into the soundtrack.
//   sound(w, s, {
//     sfx: [{ word: 7, dt: -0.05, kind: 'splash' }, { t: 1.78, kind: 'impact', gain_db: -6 }, { word: 25, kind: 'winch', dur: 1.4 }],   // t = shot-local s; word = index in words.js
//     tension: [[0, 0.5], [2.0, 0.9], [4.8, 0.3]],                                                                                  // shot-local s, 0 calm .. 1 peak
//   });
// `s` is the shot spec from onWords (s.from = the shot's start in chapter seconds). Cue kinds: see tools/audio/sfxlib.py.
export function sound(w, s, { sfx = [], tension = [] } = {}) {
  w.audio = { from: s.from, sfx: sfx.map((c) => ({ ...c })), tension: tension.map(([t, v]) => [t, v]) };
  return w;
}
/** The chapter-level cue list of a built film (QA and the extractor). */
export function collectAudio(sc) {
  const sfx = [], tension = [];
  sc.shots.forEach((shot, i) => {
    const a = sc.world(i).audio; if (!a) return;
    for (const c of a.sfx) sfx.push(c.t !== undefined ? { ...c, t: +(shot.from + c.t).toFixed(3) } : { ...c });
    for (const [t, v] of a.tension) tension.push([+(shot.from + t).toFixed(3), v]);
  });
  tension.sort((p, q) => p[0] - q[0]);
  return { sfx, tension };
}
