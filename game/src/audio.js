// Audio: semua bunyi dibuat dengan WebAudio, tanpa file suara.
// Klik, denting saat puzzle terpecahkan, fanfare ending, dan musik latar
// sederhana berupa arpeggio pentatonik yang dijadwalkan tiap ketukan.
export function createAudio() {
  let ctx = null;
  let master = null;
  let musicTimer = null;
  let muted = false;
  let step = 0;
  const NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 783.99, 659.25];

  function ensure() {
    if (ctx) return true;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, start, duration, type, volume) {
    if (!ctx || !master) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(volume, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain);
      gain.connect(master);
      osc.start(start);
      osc.stop(start + duration + 0.05);
    } catch {
      // Audio tidak pernah boleh mematikan game.
    }
  }

  function startMusic() {
    if (musicTimer !== null || !ctx) return;
    musicTimer = window.setInterval(() => {
      if (muted || !ctx) return;
      try {
        if (ctx.state === 'suspended') void ctx.resume();
        const now = ctx.currentTime;
        tone(NOTES[step % NOTES.length], now, 0.34, 'triangle', 0.10);
        tone(NOTES[step % NOTES.length] / 2, now, 0.4, 'sine', 0.06);
        step += 1;
      } catch {
        // Diam saja kalau jadwal bunyi gagal.
      }
    }, 420);
  }

  return {
    unlock() {
      if (ensure()) {
        if (ctx.state === 'suspended') void ctx.resume();
        startMusic();
      }
    },
    click() {
      if (!ensure()) return;
      tone(660, ctx.currentTime, 0.08, 'square', 0.08);
    },
    solved() {
      if (!ensure()) return;
      const now = ctx.currentTime;
      tone(523.25, now, 0.16, 'triangle', 0.14);
      tone(659.25, now + 0.12, 0.16, 'triangle', 0.14);
      tone(783.99, now + 0.24, 0.3, 'triangle', 0.14);
    },
    fanfare() {
      if (!ensure()) return;
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => tone(freq, now + i * 0.14, 0.35, 'triangle', 0.15));
    },
    setMuted(value) {
      muted = value;
      if (master) master.gain.value = value ? 0 : 0.5;
    },
    isMuted() {
      return muted;
    },
  };
}
