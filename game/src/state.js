// State: seluruh aturan rantai puzzle, dialog, inventory, dan papan clue.
// Tidak ada gambar di sini, hanya logika yang bisa diuji dari play-test.
//
// Tahap: 0 awal, 1 Rook memberi pita, 2 Bramble mengaku, 3 stoples ketemu,
// 4 memilih akhir di depan Hakim, 5 layar ending.
import { CHOICES, CLUE_TEXTS, ENDINGS, INTRO_LINE } from './config.js';

export function createState() {
  return {
    stage: 0,
    inventory: ['button', 'emptyJar'],
    selected: null,
    clues: [false, false, false],
    speaker: INTRO_LINE.speaker,
    line: INTRO_LINE.text,
    ending: null,
    stars: 0,
    muted: false,
    hover: null,
    focusIndex: 0,
    bucketRaised: false,
    brambleOut: false,
    bellSeconds: 3540,
    bellFixed: null,
    justSolved: null,
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

function takeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item !== id);
  if (state.selected === id) state.selected = null;
}

function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function say(state, speaker, text) {
  state.speaker = speaker;
  state.line = text;
}

function setClue(state, index) {
  state.clues[index] = true;
}

/** Dialog Mabel yang berubah mengikuti progres, dipakai beberapa hotspot. */
function mabelHint(state) {
  if (state.stage === 0) return 'Rook di atas sana suka benda berkilau. Kancing kuninganku mungkin bisa membujuknya bicara.';
  if (state.stage === 1) return 'Rook bilang bayangan kecil berjejak lengket. Kotak di bawah meja itu bergerak-gerak...';
  if (state.stage === 2) return 'Bramble bilang stoplesnya di ember sumur. Tarik talinya, cepat!';
  return 'Stoplesnya kembali! Sekarang bicara dengan Hakim Anjing untuk penjurian.';
}

/**
 * Klik sebuah hotspot. Mengembalikan 'solved' | 'info' | 'wrong' | 'choice'
 * supaya audio dan play-test tahu apa yang terjadi.
 */
export function activateHotspot(state, id) {
  state.justSolved = null;
  if (state.stage === 5) {
    if (id === 'mabel') say(state, 'Mabel', 'Petualangan selesai! Tekan Main lagi untuk bermain dari awal.');
    return 'info';
  }
  if (state.stage === 4 && id !== 'judge') {
    say(state, 'Hakim Anjing', 'Pilih dulu: tuduh, maafkan, atau jual stoples kosong? Keputusan ada di tanganmu.');
    return 'info';
  }
  switch (id) {
    case 'mabel':
      say(state, 'Mabel', mabelHint(state));
      return 'info';
    case 'rook': {
      if (state.stage === 0) {
        if (state.selected === 'button' || hasItem(state, 'button')) {
          takeItem(state, 'button');
          giveItem(state, 'ribbon');
          setClue(state, 0);
          state.stage = 1;
          state.justSolved = 'rook';
          say(state, 'Rook', 'Kraa! Kancing berkilau! Baiklah: kulihat bayangan kecil berjejak lengket ke arah sumur. Ini pita sobek yang jatuh darinya.');
          return 'solved';
        }
        say(state, 'Rook', 'Kraa! Tanpa kilau, tanpa cerita. Bawa benda berkilau, baru paruhku mau terbuka.');
        return 'info';
      }
      say(state, 'Rook', 'Sudah kubilang: bayangan kecil, jejak lengket, ke arah sumur. Kraa!');
      return 'info';
    }
    case 'basket': {
      if (state.stage === 0) {
        say(state, 'Mabel', 'Stroberinya manis, tapi tanya Rook dulu sebelum mengambilnya.');
        return 'info';
      }
      if (hasItem(state, 'strawberry')) {
        say(state, 'Mabel', 'Stroberi sudah di tangan. Berikan pada si penghuni kotak di bawah meja.');
        return 'info';
      }
      if (state.stage >= 2) {
        say(state, 'Mabel', 'Keranjangnya hampir kosong, sisanya untuk hiasan stan.');
        return 'info';
      }
      giveItem(state, 'strawberry');
      say(state, 'Mabel', 'Stroberi segar! Ini pasti bisa membujuk si penghuni kotak keluar.');
      return 'solved';
    }
    case 'bramble': {
      if (state.stage < 1) {
        say(state, 'Bramble', '... (kotak itu bergerak pelan. Ada yang bersembunyi di dalam.)');
        return 'info';
      }
      if (state.stage === 1) {
        if (state.selected === 'strawberry' || hasItem(state, 'strawberry')) {
          takeItem(state, 'strawberry');
          setClue(state, 1);
          state.stage = 2;
          state.brambleOut = true;
          state.justSolved = 'bramble';
          say(state, 'Bramble', 'Stroberi! Maaf, maaf! Aku hanya mencicipi... stoplesnya kusembunyikan di ember sumur. Aku kembalikan, janji!');
          return 'solved';
        }
        say(state, 'Bramble', '... (sesuatu mendengus dari kotak. Baunya seperti stroberi?)');
        return 'info';
      }
      say(state, 'Bramble', 'Aku sudah mengaku! Stoplesnya di ember sumur, tarik talinya!');
      return 'info';
    }
    case 'well': {
      if (state.stage < 2) {
        say(state, 'Mabel', 'Tali sumur menggantung dan embernya terasa berat, tapi belum saatnya menarik.');
        return 'info';
      }
      if (state.stage === 2) {
        giveItem(state, 'marmalade');
        setClue(state, 2);
        state.stage = 3;
        state.bucketRaised = true;
        state.justSolved = 'well';
        say(state, 'Mabel', 'Itu dia! Stoples marmalade di ember sumur! Penjurian bisa lanjut!');
        return 'solved';
      }
      say(state, 'Mabel', 'Sumur sudah kosong, stoplesnya aman di tanganku.');
      return 'info';
    }
    case 'judge': {
      if (state.stage < 3) {
        say(state, 'Hakim Anjing', 'Penjurian satu jam lagi. Temukan stoples itu, Mabel, atau stan ini gugur.');
        return 'info';
      }
      state.stage = 4;
      say(state, 'Hakim Anjing', 'Stoples ketemu! Sekarang katakan di depan semua orang: apa yang sebenarnya terjadi?');
      return 'choice';
    }
    default:
      return 'info';
  }
}

/** Pilihan akhir di depan Hakim. Hanya berlaku di tahap 4. */
export function chooseEnding(state, choiceId) {
  if (state.stage !== 4) return false;
  if (!CHOICES.some((choice) => choice.id === choiceId)) return false;
  const ending = ENDINGS[choiceId];
  state.ending = choiceId;
  state.stars = ending.stars;
  state.stage = 5;
  say(state, 'Hakim Anjing', 'Permainan selesai! Lihat hasil penjurian di atas, lalu tekan Main lagi untuk bermain dari awal.');
  return true;
}

export function resetGame(state) {
  const fresh = createState();
  fresh.muted = state.muted;
  Object.keys(fresh).forEach((key) => { state[key] = fresh[key]; });
}

export function clueLabel(index) {
  return CLUE_TEXTS[index];
}
