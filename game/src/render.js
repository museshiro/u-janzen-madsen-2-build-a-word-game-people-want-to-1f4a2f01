// render.js — draws the game into the DOM and keeps it there.
// One render pass rebuilds the screen when the screen or the round
// changes; updateDynamic refreshes the moving parts (timer bar, score,
// hearts, message) every frame without rebuilding the tiles, so clicks
// and keyboard focus never get torn down mid-word.

function makeRenderer(root) {
  const renderer = {
    root,
    lastKey: '',
    lastMessage: null,

    // render — full rebuild when the scene identity changes, then a
    // dynamic refresh for the numbers that move every frame. The key
    // includes the round text and the wild-card state, so spending Y or
    // opening a new round always redraws the tiles.
    render(game) {
      const key = `${game.screen}|${game.roundIndex}|${game.roundOver}|${game.wildUsed}|${game.screen === 'play' && game.round ? game.round.text : ''}`;
      if (key !== this.lastKey) {
        this.lastKey = key;
        if (game.screen === 'title') this.root.innerHTML = this.titleHtml(game);
        else if (game.screen === 'play') this.root.innerHTML = this.playHtml(game);
        else this.root.innerHTML = this.endHtml(game);
        this.lastMessage = null;
      }
      this.updateDynamic(game);
    },

    // heartsHtml — three hearts, filled or broken, as plain text glyphs.
    heartsHtml(game) {
      let out = '';
      for (let i = 0; i < CONFIG.hearts; i += 1) {
        out += `<span class="heart ${i < game.hearts ? 'alive' : 'lost'}">${i < game.hearts ? '♥' : '♡'}</span>`;
      }
      return out;
    },

    // titleHtml — the cover: WANTED poster, title, tagline, and the whole
    // how-to-play panel (rules, controls, twist) on one readable screen.
    titleHtml() {
      return `
      <div class="board title-board">
        <div class="wanted">
          <div class="wanted-stamp">WANTED</div>
          <div class="wanted-face" aria-hidden="true">?</div>
          <div class="wanted-name">THE VOWEL THIEF</div>
          <div class="wanted-crime">Last seen stealing A E I O U from innocent words</div>
        </div>
        <h1 class="game-title">${CONFIG.title}</h1>
        <p class="tagline">${CONFIG.tagline}</p>
        <div class="howto">
          <h2>HOW TO PLAY — DETECTIVE'S BRIEFING</h2>
          <ol>
            <li><b>The thief stole every vowel.</b> Each word shows only its consonants — blanks mark where the vowels were.</li>
            <li><b>Type the missing vowels</b> on your keyboard, in order, left to right — or click the vowel tiles. A right vowel lights green; a wrong one shakes, buzzes, and costs 2 seconds.</li>
            <li><b>Beat the clock.</b> 20 seconds per word. Lose the word if time runs out or after 3 wrong vowels. You have 3 hearts for 12 words.</li>
            <li><b>Score:</b> 100 points per word restored, plus a time bonus and a streak bonus up to ×5.</li>
          </ol>
          <div class="twist"><b>THE TWIST:</b> every 4th word is a <b>THIEF'S RANSOM</b> — a whole phrase to restore at once for 300 points. And <b>Y is the inside man</b>: press Y once per game and he slips the right vowel into the next blank, free.</div>
          <div class="controls">CONTROLS — type <b>A E I O U</b> to fill blanks · <b>Y</b> inside man (once) · <b>Enter</b> start · <b>R</b> play again · <b>M</b> mute · mouse: click the vowel tiles</div>
        </div>
        <button class="big-btn" data-action="start">START THE CASE — ENTER</button>
        <p class="foot">No network. No sign-up. Just you, the evidence board, and a thief to catch.</p>
      </div>`;
    },

    // skeletonHtml — the consonant skeleton as tiles: fixed letters in
    // chalk, blanks as empty frames, word gaps as spacers. The leftmost
    // empty blank carries the cursor.
    skeletonHtml(game) {
      const round = game.round;
      const cursor = game.currentBlank();
      let out = '<div class="skeleton" role="img" aria-label="word skeleton">';
      for (const slot of round.slots) {
        if (slot.kind === 'gap') {
          out += '<div class="tile gap"></div>';
        } else if (slot.kind === 'fixed') {
          out += `<div class="tile fixed">${slot.ch}</div>`;
        } else {
          const filled = slot.filled !== null;
          const cls = filled ? `filled ${slot.state}` : 'empty';
          const mark = slot === cursor ? ' cursor' : '';
          const shown = filled ? slot.filled : '_';
          out += `<div class="tile blank ${cls}${mark}">${shown}</div>`;
        }
      }
      out += '</div>';
      return out;
    },

    // bankHtml — the vowel tiles A E I O U plus Y, the inside man.
    bankHtml(game) {
      let out = '<div class="bank">';
      for (const v of CONFIG.vowels) {
        out += `<button class="vowel" data-letter="${v}" type="button">${v}</button>`;
      }
      const wildCls = game.wildAvailable ? '' : ' spent';
      const wildLabel = game.wildAvailable ? 'Y · INSIDE MAN ×1' : 'Y · SPENT';
      out += `<button class="vowel wild${wildCls}" data-letter="Y" type="button">${wildLabel}</button>`;
      out += '</div>';
      return out;
    },

    // playHtml — the case in progress: HUD, case label, skeleton, clue,
    // message, timer bar, vowel bank.
    playHtml(game) {
      const round = game.round;
      const label = round.isRansom
        ? `RANSOM ROUND — CASE ${game.roundIndex + 1} OF ${CONFIG.wordsPerGame}`
        : `CASE ${game.roundIndex + 1} OF ${CONFIG.wordsPerGame}`;
      return `
      <div class="board play-board ${round.isRansom ? 'ransom' : ''}">
        <div class="hud">
          <div class="hud-item">SCORE <b id="hud-score">${game.score}</b></div>
          <div class="hud-item">STREAK <b id="hud-streak">×${game.streakMultiplier()}</b></div>
          <div class="hud-item">HEARTS <span id="hud-hearts">${this.heartsHtml(game)}</span></div>
          <div class="hud-item">WORDS <b id="hud-restored">${game.restored}/${CONFIG.wordsPerGame}</b></div>
        </div>
        <div class="case-label">${label}</div>
        ${this.skeletonHtml(game)}
        <p class="clue">CLUE — ${round.clue}</p>
        <p class="message" id="msg"></p>
        <div class="timer"><div class="timer-fill" id="timer-fill"></div><span class="timer-text" id="timer-text"></span></div>
        ${this.bankHtml(game)}
        <p class="hint">Type A E I O U · Y = inside man (once per game) · M = mute</p>
      </div>`;
    },

    // endHtml — the case file closes: final score, words restored, best
    // streak, and the thief-caught meter.
    endHtml(game) {
      const pct = game.caughtPercent();
      const verdict = pct >= 75
        ? 'CASE CLOSED — THE THIEF IS IN CUSTODY'
        : pct >= 40
          ? 'CASE HALF CLOSED — THE THIEF SLIPPED AWAY, MOSTLY'
          : 'THE THIEF ESCAPED — THE VOWELS ARE STILL OUT THERE';
      return `
      <div class="board end-board">
        <div class="wanted-stamp">CASE FILE</div>
        <h1 class="game-title small">${verdict}</h1>
        <div class="final-score"><span>FINAL SCORE</span><b>${game.score}</b></div>
        <div class="stats">
          <div class="stat"><span>WORDS RESTORED</span><b>${game.restored} / ${CONFIG.wordsPerGame}</b></div>
          <div class="stat"><span>BEST STREAK</span><b>×${Math.min(game.bestStreak + 1, CONFIG.maxStreak)} (${game.bestStreak} in a row)</b></div>
          <div class="stat"><span>VOWELS RECOVERED</span><b>${pct}%</b></div>
        </div>
        <div class="meter"><div class="meter-fill" style="width:${pct}%"></div><span>THIEF CAUGHT — ${pct}%</span></div>
        <button class="big-btn" data-action="restart">PLAY AGAIN — PRESS R</button>
        <p class="foot">The vowels are gone. Steal them back, one word at a time.</p>
      </div>`;
    },

    // updateDynamic — refresh the moving numbers every frame: timer bar
    // and text, score, streak, hearts, and the message line.
    updateDynamic(game) {
      if (game.screen !== 'play' || !game.round) return;
      const fill = document.getElementById('timer-fill');
      const text = document.getElementById('timer-text');
      if (fill && text) {
        const pct = Math.max(0, (game.round.timeLeft / game.round.timeMax) * 100);
        fill.style.width = `${pct}%`;
        fill.className = `timer-fill${pct < 25 ? ' low' : ''}`;
        text.textContent = `${Math.ceil(game.round.timeLeft)}s`;
      }
      const score = document.getElementById('hud-score');
      if (score) score.textContent = String(game.score);
      const streak = document.getElementById('hud-streak');
      if (streak) streak.textContent = `×${game.streakMultiplier()}`;
      const hearts = document.getElementById('hud-hearts');
      if (hearts) hearts.innerHTML = this.heartsHtml(game);
      const restored = document.getElementById('hud-restored');
      if (restored) restored.textContent = `${game.restored}/${CONFIG.wordsPerGame}`;
      const msg = document.getElementById('msg');
      if (msg && game.message !== this.lastMessage) {
        this.lastMessage = game.message;
        msg.textContent = game.message;
        msg.className = `message ${game.messageKind || ''}`;
      }
    },
  };
  return renderer;
}
