// game.js — the rules of The Great Vowel Robbery, and nothing else.
// A Game holds all state (screen, round, score, hearts, streak) and every
// rule (typing a vowel, the Y wild card, losing a word, scoring). It knows
// nothing about the DOM: it reports what happened through onEvent, and
// render.js draws whatever the state says.

function makeGame() {
  const game = {
    screen: 'title',
    roundIndex: 0,
    queue: [],
    round: null,
    score: 0,
    streak: 0,
    bestStreak: 0,
    hearts: CONFIG.hearts,
    restored: 0,
    wildUsed: false,
    wildAvailable: true,
    message: '',
    messageKind: '',
    lastGain: 0,
    lastWord: '',
    frozen: false,
    roundOver: false,
    overTimer: 0,
    onEvent: null,

    // emit — tell the outside world something happened (a sound, a flash).
    emit(type, data) {
      if (typeof this.onEvent === 'function') this.onEvent(type, data || {});
    },

    // startGame — shuffle the words, deal 12 rounds, and open round one.
    // Every 4th round is a ransom phrase instead of a single word.
    startGame(seed) {
      const rng = makeRng(typeof seed === 'number' ? seed : (Date.now() % 2147483647));
      const words = shuffleCopy(WORDS, rng);
      const ransoms = shuffleCopy(RANSOMS, rng);
      this.queue = [];
      let ransomPos = 0;
      for (let i = 0; i < CONFIG.wordsPerGame; i += 1) {
        if ((i + 1) % CONFIG.ransomEvery === 0) {
          const r = ransoms[ransomPos % ransoms.length];
          ransomPos += 1;
          this.queue.push({ text: r.phrase, clue: r.clue, isRansom: true });
        } else {
          const w = words[i];
          this.queue.push({ text: w.w, clue: w.clue, isRansom: false });
        }
      }
      this.score = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.hearts = CONFIG.hearts;
      this.restored = 0;
      this.wildUsed = false;
      this.wildAvailable = true;
      this.lastGain = 0;
      this.lastWord = '';
      this.screen = 'play';
      this.roundIndex = 0;
      this.openRound(0);
    },

    // openRound — turn a queue entry into slots: consonants stay visible,
    // every vowel becomes a blank, spaces become gaps between words.
    openRound(index) {
      const entry = this.queue[index];
      const slots = [];
      for (const ch of entry.text) {
        if (ch === ' ') {
          slots.push({ kind: 'gap' });
        } else if (CONFIG.vowels.includes(ch)) {
          slots.push({ kind: 'blank', expected: ch, filled: null, state: 'empty' });
        } else {
          slots.push({ kind: 'fixed', ch });
        }
      }
      this.round = {
        text: entry.text,
        clue: entry.clue,
        isRansom: entry.isRansom,
        slots,
        wrong: 0,
        timeMax: entry.isRansom ? CONFIG.ransomSeconds : CONFIG.wordSeconds,
        timeLeft: entry.isRansom ? CONFIG.ransomSeconds : CONFIG.wordSeconds,
      };
      this.roundOver = false;
      this.overTimer = 0;
      this.message = entry.isRansom
        ? "RANSOM NOTE! Restore the whole phrase — the thief wants big points."
        : '';
      this.messageKind = entry.isRansom ? 'ransom' : '';
      if (entry.isRansom) this.emit('ransom');
    },

    // blanks — the blank slots of the current round, in reading order.
    blanks() {
      if (!this.round) return [];
      return this.round.slots.filter((s) => s.kind === 'blank');
    },

    // currentBlank — the leftmost blank still waiting for a vowel.
    currentBlank() {
      const open = this.blanks().filter((b) => b.filled === null);
      return open.length > 0 ? open[0] : null;
    },

    // isSolved — every blank filled with its true vowel.
    isSolved() {
      return this.blanks().every((b) => b.filled === b.expected);
    },

    // typeLetter — the heart of the game. A vowel goes into the leftmost
    // empty blank; right lights green, wrong shakes, buzzes and costs
    // time. Y is the inside man: once per game it fills a blank for free.
    typeLetter(letter) {
      if (this.screen !== 'play' || !this.round || this.roundOver) return;
      const upper = String(letter || '').toUpperCase();
      if (upper === CONFIG.wildLetter) {
        this.useWild();
        return;
      }
      if (!CONFIG.vowels.includes(upper)) return;
      const blank = this.currentBlank();
      if (!blank) return;
      if (upper === blank.expected) {
        blank.filled = upper;
        blank.state = 'right';
        this.emit('correct');
        if (this.isSolved()) this.solveRound();
      } else {
        blank.state = 'wrong';
        this.round.wrong += 1;
        this.round.timeLeft = Math.max(0, this.round.timeLeft - CONFIG.wrongTimeCost);
        this.message = `Wrong vowel — ${CONFIG.wrongTimeCost}s off the clock! (${this.round.wrong}/${CONFIG.maxWrongPerWord} strikes)`;
        this.messageKind = 'bad';
        this.emit('wrong');
        const self = this;
        window.setTimeout(() => {
          if (blank.filled === null) blank.state = 'empty';
        }, 450);
        if (this.round.wrong >= CONFIG.maxWrongPerWord) this.loseRound('Three wrong vowels — the word slipped away.');
      }
    },

    // useWild — Y, the inside man, fills the current blank with its true
    // vowel. Once per game only; afterwards the tile goes dark.
    useWild() {
      if (!this.wildAvailable || this.wildUsed) {
        this.message = 'The inside man already helped you once — Y is spent.';
        this.messageKind = 'bad';
        return;
      }
      const blank = this.currentBlank();
      if (!blank) return;
      blank.filled = blank.expected;
      blank.state = 'wild';
      this.wildUsed = true;
      this.wildAvailable = false;
      this.message = 'Y — THE INSIDE MAN! He slipped the right vowel in.';
      this.messageKind = 'wild';
      this.emit('wild');
      if (this.isSolved()) this.solveRound();
    },

    // solveRound — the word is whole again: score it, grow the streak,
    // and pause a beat so the player can see the finished word.
    solveRound() {
      const base = this.round.isRansom ? CONFIG.ransomPoints : CONFIG.wordPoints;
      const timeBonus = Math.ceil(this.round.timeLeft) * CONFIG.timeBonusPerSecond;
      const streakBonus = this.streak * CONFIG.streakBonusPerStep;
      const gain = base + timeBonus + streakBonus;
      this.score += gain;
      this.lastGain = gain;
      this.lastWord = this.round.text;
      this.restored += 1;
      this.streak += 1;
      if (this.streak > this.bestStreak) this.bestStreak = this.streak;
      this.roundOver = true;
      this.overTimer = 1.6;
      this.message = this.round.isRansom
        ? `RANSOM PAID! +${gain} points — the phrase is free.`
        : `Word restored! +${gain} points.`;
      this.messageKind = 'good';
      this.emit('solved', { gain });
    },

    // loseRound — the clock ran out or three strikes: the word is lost,
    // a heart breaks, the streak resets, and the answer is revealed.
    loseRound(reason) {
      this.hearts -= 1;
      this.streak = 0;
      this.lastWord = this.round.text;
      this.roundOver = true;
      this.overTimer = 2.0;
      this.message = `${reason} It was ${this.round.text}.`;
      this.messageKind = 'bad';
      this.emit('lost');
    },

    // tick — the clock. Called every animation frame with seconds elapsed.
    // Frozen in ?shot= scenes so screenshots never catch a moving timer,
    // and paused while a round's result is showing (roundOver).
    tick(dt) {
      if (this.screen !== 'play' || !this.round || this.frozen) return;
      if (this.roundOver) {
        this.overTimer -= dt;
        if (this.overTimer <= 0) this.nextRound();
        return;
      }
      this.round.timeLeft -= dt;
      if (this.round.timeLeft <= 0) {
        this.round.timeLeft = 0;
        this.loseRound("Time's up — the thief got away with this one.");
      }
    },

    // nextRound — advance, or close the case when the rounds run out
    // or the last heart breaks.
    nextRound() {
      if (this.hearts <= 0) {
        this.endGame();
        return;
      }
      this.roundIndex += 1;
      if (this.roundIndex >= this.queue.length) {
        this.endGame();
        return;
      }
      this.openRound(this.roundIndex);
    },

    // endGame — the case file closes: final score, words restored, best
    // streak, and how much of the thief the player caught.
    endGame() {
      this.screen = 'end';
      this.round = null;
      this.message = '';
      this.emit('end');
    },

    // streakMultiplier — the x1–x5 shown in the HUD.
    streakMultiplier() {
      return Math.min(this.streak + 1, CONFIG.maxStreak);
    },

    // caughtPercent — the "thief caught" meter on the end screen.
    caughtPercent() {
      return Math.round((this.restored / CONFIG.wordsPerGame) * 100);
    },

    // restart — R starts a fresh case from the title or the end screen.
    restart() {
      this.startGame();
    },
  };
  return game;
}
