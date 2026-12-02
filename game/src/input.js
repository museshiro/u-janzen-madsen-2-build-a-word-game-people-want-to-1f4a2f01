// input.js — keyboard and mouse, the player's two ways in.
// One keydown listener and one delegated click listener on the app root:
// vowel keys and vowel tiles feed the same game.typeLetter, Enter starts,
// R restarts, M mutes. Nothing here draws anything — it only translates
// a press or a click into a game action.

function bindControls(root, game, sfx, renderer) {
  // refresh — redraw after any action that may have changed state.
  function refresh() {
    renderer.render(game);
  }

  // onKey — keyboard: vowels and Y during play; Enter to start from the
  // title; R to play again from the end screen; M to mute anywhere.
  // Letter keys are matched case-insensitively via toUpperCase.
  function onKey(event) {
    const key = event.key ? event.key.toUpperCase() : '';
    if (key === 'M') {
      const muted = sfx.toggleMute();
      game.message = muted ? 'Sound off — the case goes quiet.' : 'Sound on.';
      game.messageKind = '';
      refresh();
      return;
    }
    if (game.screen === 'title') {
      if (key === 'ENTER' || key === ' ') {
        event.preventDefault();
        sfx.click();
        game.startGame();
        refresh();
      }
      return;
    }
    if (game.screen === 'end') {
      if (key === 'R' || key === 'ENTER') {
        sfx.click();
        game.startGame();
        refresh();
      }
      return;
    }
    if (game.screen === 'play') {
      if (key === 'R') {
        game.startGame();
        refresh();
        return;
      }
      if (CONFIG.vowels.includes(key) || key === CONFIG.wildLetter) {
        event.preventDefault();
        game.typeLetter(key);
        refresh();
      }
    }
  }

  // onClick — mouse: vowel tiles type their letter; the big buttons
  // start or restart the game. Delegated, so rebuilt tiles just work.
  function onClick(event) {
    const tile = event.target.closest('[data-letter]');
    if (tile) {
      sfx.click();
      game.typeLetter(tile.getAttribute('data-letter'));
      refresh();
      return;
    }
    const action = event.target.closest('[data-action]');
    if (action) {
      const name = action.getAttribute('data-action');
      if (name === 'start' || name === 'restart') {
        sfx.click();
        game.startGame();
        refresh();
      }
    }
  }

  document.addEventListener('keydown', onKey);
  root.addEventListener('click', onClick);
}
