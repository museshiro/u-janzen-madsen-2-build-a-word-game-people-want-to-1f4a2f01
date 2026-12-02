# The Great Vowel Robbery

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/museshiro/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/museshiro/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

[Play the bounty — Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**The vowels are gone. Steal them back, one word at a time.**

A thief has stolen every vowel from the day's words. You are the detective
on the case: read the consonant skeleton, read the clue, and type the missing
vowels back into place before the clock runs out.

## How to play

- Each word shows only its consonants — blanks mark where the vowels were.
- **Type the missing vowels** on your keyboard, in order, left to right —
  or click the vowel tiles. A right vowel lights green; a wrong one shakes,
  buzzes, and costs 2 seconds.
- **Beat the clock:** 20 seconds per word. Lose the word if time runs out
  or after 3 wrong vowels. You have 3 hearts for 12 words.
- **Score:** 100 points per word restored, plus a time bonus and a streak
  bonus up to ×5. A solved ransom phrase pays 300 points plus bonuses.

## The twist

- Every 4th word is a **Thief's Ransom** — a whole phrase to restore at once
  for 300 points.
- **Y is the inside man:** press Y once per game and he slips the right
  vowel into the next blank, free.

## Controls

Type **A E I O U** to fill blanks · **Y** inside man (once per game) ·
**Enter** start · **R** play again · **M** mute · mouse: click the vowel tiles.

## Play it

Static files, no build step, no network. Serve `game/` with any static
server and open `index.html` in desktop Chrome:

```sh
cd game && python3 -m http.server 8000
```

Then open http://localhost:8000 — keyboard and mouse both work.

## Structure

| File | Job |
| --- | --- |
| `game/index.html` | Page shell, loads the scripts in order |
| `game/style.css` | Noir evidence-board look (CSS only, no assets) |
| `game/src/config.js` | All tuning numbers + deterministic RNG |
| `game/src/words.js` | The game's own 50 words, clues, and ransom phrases |
| `game/src/game.js` | Rules and state: rounds, scoring, hearts, streaks |
| `game/src/render.js` | Draws every screen into the DOM |
| `game/src/input.js` | Keyboard + mouse controls |
| `game/src/audio.js` | WebAudio synth sounds (ding, buzz, giggle, fanfare) |
| `game/src/shots.js` | Deterministic `?shot=` scenes for screenshots |
| `game/src/main.js` | Boot + game loop |
| `main.ts` | Hand-in: copies `game/` + `screenshots/` to `/output`, writes `dossier.json` |
| `vendor/makefun-game.ts` | House dossier library, copied unchanged from the kit |

## Screenshots

Staged with `?shot=` (seed 7): `1-start.jpg` title + how-to,
`2-play.jpg` a word mid-restore, `3-ransom.jpg` a ransom phrase round,
`4-end.jpg` the closed case file.

## License

MIT — see [LICENSE](LICENSE).
