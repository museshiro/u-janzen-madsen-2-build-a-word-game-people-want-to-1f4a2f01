// config.js — the single place where The Great Vowel Robbery's numbers live.
// Every tuning knob the game uses (timers, hearts, scoring, streaks) is named
// here so game.js never hides a magic number inside its logic.

const CONFIG = {
  title: 'THE GREAT VOWEL ROBBERY',
  tagline: 'The vowels are gone. Steal them back, one word at a time.',
  vowels: ['A', 'E', 'I', 'O', 'U'],
  wildLetter: 'Y',
  wordsPerGame: 12,
  ransomEvery: 4,
  wordSeconds: 20,
  ransomSeconds: 45,
  hearts: 3,
  maxWrongPerWord: 3,
  wrongTimeCost: 2,
  wordPoints: 100,
  ransomPoints: 300,
  timeBonusPerSecond: 5,
  streakBonusPerStep: 10,
  maxStreak: 5,
};

// mulberry32 — a tiny deterministic random generator. The live game seeds it
// from the clock; the ?shot= scenes seed it from the URL so a screenshot
// always shows the same words in the same order.
function makeRng(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// shuffleCopy — Fisher-Yates on a copy, driven by a supplied rng.
// The original list is never mutated, so the same word list can be
// reshuffled for every new game without losing its order.
function shuffleCopy(list, rng) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}
