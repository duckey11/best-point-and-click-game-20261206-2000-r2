// Shot: pentaskan tiap screenshot dari keadaan game yang nyata, bukan gambar tempel.
// Setiap shot mengatur state lewat aturan yang sama seperti pemain sungguhan,
// lalu main.js melukisnya dua kali dengan waktu denyut yang tetap.
import { activateHotspot, chooseEnding, createState } from './state.js';

function setBell(state, seconds) {
  state.bellFixed = seconds;
}

export function stageShot(name, state) {
  const fresh = createState();
  Object.keys(fresh).forEach((key) => { state[key] = fresh[key]; });
  if (name === 'rook') {
    activateHotspot(state, 'rook');
    setBell(state, 3480);
    return;
  }
  if (name === 'bramble') {
    activateHotspot(state, 'rook');
    activateHotspot(state, 'basket');
    activateHotspot(state, 'bramble');
    activateHotspot(state, 'well');
    setBell(state, 3300);
    return;
  }
  if (name === 'ending') {
    activateHotspot(state, 'rook');
    activateHotspot(state, 'basket');
    activateHotspot(state, 'bramble');
    activateHotspot(state, 'well');
    activateHotspot(state, 'judge');
    chooseEnding(state, 'share');
    setBell(state, 3240);
    return;
  }
  // cover: keadaan awal apa adanya.
  setBell(state, 3540);
}
