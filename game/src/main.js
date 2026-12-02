// main.js — boot the game: wire the pieces together, stage a ?shot=
// scene when asked, and run the clock. Sounds are played here, from the
// events game.js emits, so the rules never depend on audio existing.

(function boot() {
  const root = document.getElementById('app');
  const game = makeGame();
  const sfx = makeSfx();
  const renderer = makeRenderer(root);

  // Sounds follow the game's events: a ding for a right vowel, a buzz
  // for a wrong one, a giggle when a ransom note arrives, a little
  // arpeggio when the inside man steps in, a fanfare at the case file.
  game.onEvent = function onGameEvent(type) {
    if (type === 'correct') sfx.ding();
    else if (type === 'wrong') sfx.buzz();
    else if (type === 'ransom') sfx.giggle();
    else if (type === 'wild') sfx.wild();
    else if (type === 'solved') sfx.ding();
    else if (type === 'end') sfx.fanfare();
  };

  bindControls(root, game, sfx, renderer);

  // A ?shot= scene stages a fixed moment for a screenshot; without one
  // the game opens on the title screen like any player would see it.
  const params = new URLSearchParams(window.location.search);
  applyShot(game, params);

  // The clock: tick the game, then refresh the moving numbers. The
  // renderer only rebuilds the screen when the scene itself changes, and
  // dt is clamped so a tab that slept does not eat the whole round.
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    game.tick(dt);
    renderer.render(game);
    window.requestAnimationFrame(frame);
  }
  renderer.render(game);
  window.requestAnimationFrame(frame);
})();
