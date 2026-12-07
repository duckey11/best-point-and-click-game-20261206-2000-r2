// Boot dan satu loop: input dibaca lewat event, dunia digambar tiap frame,
// dan ?shot=cover|rook|bramble|ending melukis satu keadaan tetap untuk screenshot.
//
// ?shot=cover   keadaan awal: Mabel, stan, semua hotspot berlabel, dialog pembuka.
// ?shot=rook    sesudah kancing diberikan ke Rook: pita sobek di inventory.
// ?shot=bramble sesudah Bramble mengaku dan ember sumur ditarik naik.
// ?shot=ending  layar ending berbagi selai, tiga bintang, tombol Main lagi.
import { createState, activateHotspot, chooseEnding, resetGame } from './state.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createState();
const renderer = createRenderer(canvas);
const audio = createAudio();

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  stageShot(name, state);
  // Waktu denyut tetap supaya screenshot deterministik.
  let painted = 0;
  function paint() {
    renderer.draw(state, 1.2);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const start = performance.now();
  let last = start;

  createInput(canvas, state, {
    onGesture() {
      audio.unlock();
    },
    onMute() {
      audio.unlock();
      state.muted = !state.muted;
      audio.setMuted(state.muted);
      audio.click();
    },
    onRestart() {
      audio.unlock();
      resetGame(state);
      audio.click();
      announce('Mabel\'s Marmalade Mystery. Permainan dimulai dari awal.');
    },
    onSelectItem(id) {
      audio.unlock();
      state.selected = state.selected === id ? null : id;
      audio.click();
    },
    onChoice(id) {
      audio.unlock();
      if (chooseEnding(state, id)) {
        audio.fanfare();
        announce('Permainan selesai.');
      }
    },
    onHotspot(id) {
      audio.unlock();
      const result = activateHotspot(state, id);
      if (result === 'solved') audio.solved();
      else audio.click();
      announce(`${state.speaker}: ${state.line}`);
    },
    onEmpty() {
      audio.click();
    },
  });

  function frame(now) {
    requestAnimationFrame(frame);
    const elapsed = (now - start) / 1000;
    if (state.bellFixed === null) {
      state.bellSeconds = Math.max(0, 3540 - Math.floor(elapsed));
    }
    renderer.draw(state, elapsed);
    last = now;
  }

  announce('Mabel\'s Marmalade Mystery. Klik hotspot atau tekan 1 sampai 6.');
  requestAnimationFrame(frame);
}

window.__game = { state, activateHotspot, chooseEnding, resetGame };

if (shot) runShot(shot);
else runGame();
