// audio.js — all sound is synthesized with WebAudio, no audio files.
// A small Sfx box: one lazy AudioContext, one tone helper, and a named
// sound for every game moment. Nothing plays before the player's first
// key or click, so browsers never block it, and M silences everything.

function makeSfx() {
  const sfx = {
    muted: false,
    ctx: null,

    // ensureContext — build the AudioContext on first use, inside a user
    // gesture if possible; fail silently when audio is unavailable.
    ensureContext() {
      if (!this.ctx) {
        try {
          const AC = window.AudioContext || window.webkitAudioContext;
          this.ctx = AC ? new AC() : null;
        } catch (err) {
          this.ctx = null;
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },

    // tone — one oscillator note: frequency, length, wave shape, volume.
    // Every sound in the game is one or more of these notes; there are
    // no audio files to load, so the game works fully offline.
    tone(freq, seconds, type, volume) {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type || 'sine';
        osc.frequency.value = freq;
        const now = ctx.currentTime;
        gain.gain.setValueAtTime(volume || 0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + seconds);
      } catch (err) {
        // A sound that cannot play must never break the game.
      }
    },

    // click — the soft tick of a vowel tile.
    click() {
      this.tone(660, 0.06, 'triangle', 0.06);
    },

    // ding — a correct vowel lights up: two rising notes.
    ding() {
      this.tone(880, 0.1, 'sine', 0.12);
      const self = this;
      window.setTimeout(() => self.tone(1318, 0.14, 'sine', 0.1), 70);
    },

    // buzz — a wrong vowel: a low sawtooth growl.
    buzz() {
      this.tone(140, 0.22, 'sawtooth', 0.1);
    },

    // giggle — the thief laughs when a ransom round opens: three quick
    // notes sliding down, like a snicker in the dark.
    giggle() {
      const self = this;
      [740, 620, 520].forEach((freq, i) => {
        window.setTimeout(() => self.tone(freq, 0.09, 'square', 0.05), i * 90);
      });
    },

    // wild — the inside man Y steps in: a bright little arpeggio.
    wild() {
      const self = this;
      [523, 659, 784].forEach((freq, i) => {
        window.setTimeout(() => self.tone(freq, 0.1, 'triangle', 0.1), i * 60);
      });
    },

    // fanfare — the case is closed: four rising notes at the end screen.
    fanfare() {
      const self = this;
      [523, 659, 784, 1046].forEach((freq, i) => {
        window.setTimeout(() => self.tone(freq, 0.18, 'triangle', 0.12), i * 120);
      });
    },

    // toggleMute — M flips the sound off and on, and reports the state.
    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    },
  };
  return sfx;
}
