// shots.js — deterministic staged scenes for screenshots.
// ?shot=start shows the title and how-to screen. ?shot=play opens a game
// with a fixed seed, pre-fills the first vowel of the first word, and
// freezes the clock mid-word. ?shot=ransom jumps to a ransom phrase,
// half restored. ?shot=end shows a finished case file. The timer is
// frozen in every shot so the picture never depends on when it is taken.

// fillBlanks — fill the first n blanks of the current round with their
// true vowels, as if the player had already typed them.
function fillBlanks(game, n) {
  let done = 0;
  for (const blank of game.blanks()) {
    if (done >= n) break;
    blank.filled = blank.expected;
    blank.state = 'right';
    done += 1;
  }
}

function applyShot(game, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  const seed = Number(params.get('seed') || 7);
  game.frozen = true;
  if (shot === 'start') {
    game.screen = 'title';
    return true;
  }
  if (shot === 'play') {
    game.startGame(seed);
    game.frozen = true;
    // First word of the seeded deck, one vowel already restored, a
    // healthy clock, and a streak building — a round in full swing.
    fillBlanks(game, 1);
    game.round.timeLeft = 14;
    game.score = 250;
    game.streak = 2;
    game.bestStreak = 2;
    game.restored = 2;
    game.message = 'One vowel home — keep going, detective.';
    game.messageKind = 'good';
    return true;
  }
  if (shot === 'ransom') {
    game.startGame(seed);
    game.frozen = true;
    // Jump to the first ransom round (round 4) and restore half its
    // vowels, so the phrase skeleton reads as a phrase in progress.
    // openRound resets the message, so the ransom line is set after it.
    game.roundIndex = 3;
    game.openRound(3);
    game.frozen = true;
    const total = game.blanks().length;
    fillBlanks(game, Math.floor(total / 2));
    game.round.timeLeft = 31;
    game.score = 480;
    game.streak = 3;
    game.bestStreak = 3;
    game.restored = 3;
    game.message = "RANSOM NOTE! Restore the whole phrase — the thief wants big points.";
    game.messageKind = 'ransom';
    return true;
  }
  if (shot === 'end') {
    game.startGame(seed);
    game.score = 1240;
    game.restored = 10;
    game.bestStreak = 5;
    game.streak = 4;
    game.hearts = 2;
    game.endGame();
    game.frozen = true;
    return true;
  }
  game.frozen = false;
  return false;
}
