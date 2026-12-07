// Play-test Mabel's Marmalade Mystery: klik seluruh rantai puzzle dengan mouse
// sungguhan (koordinat canvas) sampai ketiga ending, plus keyboard dan mute.
// Setiap cek mencetak PASS/FAIL; keluar 1 bila ada yang gagal.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('/home/hatch/workspace/youtube-automation-agent/node_modules/playwright');

const here = fileURLToPath(new URL('.', import.meta.url));
const PORT = 8902;

let passed = 0;
let failed = 0;
const errors = [];
function check(name, cond) {
  if (cond) {
    passed += 1;
    console.log(`PASS ${name}`);
  } else {
    failed += 1;
    console.log(`FAIL ${name}`);
  }
}

const server = spawn('node', ['serve.ts', '--port', String(PORT)], { cwd: here, stdio: 'pipe' });
await new Promise((resolve) => setTimeout(resolve, 1200));

try {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load' });
  await page.waitForTimeout(400);

  const snap = () => page.evaluate(() => {
    const s = window.__game.state;
    return {
      stage: s.stage, inventory: [...s.inventory], selected: s.selected,
      clues: [...s.clues], speaker: s.speaker, line: s.line,
      ending: s.ending, stars: s.stars, muted: s.muted,
      brambleOut: s.brambleOut, bucketRaised: s.bucketRaised,
    };
  });
  const clickAt = async (x, y) => {
    await page.mouse.click(x, y);
    await page.waitForTimeout(120);
  };

  check('1 canvas 1280x800 tampil', await page.evaluate(() => {
    const c = document.getElementById('game');
    return c && c.width === 1280 && c.height === 800;
  }));
  let s = await snap();
  check('2 inventory awal: kancing + stoples kosong', s.inventory.includes('button') && s.inventory.includes('emptyJar') && s.inventory.length === 2);
  check('3 tahap awal 0, dialog pembuka menyebut penjurian', s.stage === 0 && s.line.includes('penjurian'));
  check('4 papan clue awal masih kosong', s.clues.every((c) => c === false));

  await clickAt(493, 415); // keranjang sebelum Rook
  s = await snap();
  check('5 keranjang sebelum Rook: stroberi belum diberikan', s.stage === 0 && !s.inventory.includes('strawberry'));

  await clickAt(903, 115); // Rook
  s = await snap();
  check('6 Rook diberi kancing: tahap 1', s.stage === 1);
  check('7 pita sobek masuk inventory, kancing hilang', s.inventory.includes('ribbon') && !s.inventory.includes('button'));
  check('8 clue 1 terisi, dialog Rook menyebut pita', s.clues[0] === true && s.speaker === 'Rook' && s.line.includes('pita sobek'));
  check('9 dialog selalu terisi sesudah aksi', s.line.length > 20);

  await clickAt(652, 520); // Bramble tanpa stroberi
  s = await snap();
  check('10 Bramble tanpa stroberi: tetap tahap 1', s.stage === 1 && s.brambleOut === false);

  await clickAt(493, 415); // keranjang sesudah Rook
  s = await snap();
  check('11 stroberi masuk inventory', s.inventory.includes('strawberry'));

  await clickAt(652, 520); // Bramble dengan stroberi
  s = await snap();
  check('12 Bramble mengaku: tahap 2, Bramble keluar', s.stage === 2 && s.brambleOut === true);
  check('13 stroberi habis dipakai, clue 2 terisi', !s.inventory.includes('strawberry') && s.clues[1] === true);
  check('14 dialog Bramble menyebut ember sumur', s.speaker === 'Bramble' && s.line.includes('ember sumur'));

  await clickAt(1068, 460); // sumur
  s = await snap();
  check('15 tarik ember: tahap 3, stoples marmalade didapat', s.stage === 3 && s.inventory.includes('marmalade'));
  check('16 clue 3 terisi, ember terangkat', s.clues[2] === true && s.bucketRaised === true);
  check('17 semua clue terisi di tahap 3', s.clues.every((c) => c === true));

  await clickAt(1204, 420); // Hakim
  s = await snap();
  check('18 Hakim membuka pilihan akhir (tahap 4)', s.stage === 4 && s.speaker === 'Hakim Anjing');

  await clickAt(640, 632); // pilihan berbagi selai
  s = await snap();
  check('19 ending berbagi selai: tahap 5, 3 bintang', s.stage === 5 && s.ending === 'share' && s.stars === 3);
  check('20 layar ending: dialog penutup singkat dari Hakim', s.line.includes('Permainan selesai'));

  await clickAt(640, 478); // Main lagi
  s = await snap();
  check('21 Main lagi: kembali ke tahap 0 dengan inventory awal', s.stage === 0 && s.inventory.includes('button') && s.inventory.includes('emptyJar') && s.ending === null);

  // Jalur kedua: tuduh Bramble (2 bintang).
  await clickAt(903, 115);
  await clickAt(493, 415);
  await clickAt(652, 520);
  await clickAt(1068, 460);
  await clickAt(1204, 420);
  await clickAt(640, 610); // tuduh
  s = await snap();
  check('22 ending tuduh Bramble: 2 bintang', s.stage === 5 && s.ending === 'accuse' && s.stars === 2);

  // Restart lewat keyboard, lalu jalur ketiga sepenuhnya lewat keyboard.
  await page.keyboard.press('r');
  await page.waitForTimeout(150);
  s = await snap();
  check('23 tombol R memulai ulang game', s.stage === 0);
  await page.keyboard.press('2'); // Rook
  await page.waitForTimeout(120);
  await page.keyboard.press('3'); // keranjang
  await page.waitForTimeout(120);
  await page.keyboard.press('4'); // Bramble
  await page.waitForTimeout(120);
  await page.keyboard.press('5'); // sumur
  await page.waitForTimeout(120);
  await page.keyboard.press('6'); // Hakim
  await page.waitForTimeout(120);
  s = await snap();
  check('24 keyboard 2-6 menyelesaikan rantai sampai pilihan akhir', s.stage === 4);
  await page.keyboard.press('3'); // jual stoples kosong
  await page.waitForTimeout(120);
  s = await snap();
  check('25 ending jual stoples kosong: 1 bintang', s.stage === 5 && s.ending === 'sell' && s.stars === 1);

  // Mute dan pilih item inventory.
  await page.keyboard.press('r');
  await page.waitForTimeout(150);
  await clickAt(1231, 67); // tombol Suara
  s = await snap();
  check('26 tombol Suara mematikan bunyi', s.muted === true);
  await clickAt(1231, 67);
  s = await snap();
  check('27 tombol Suara menyalakan bunyi lagi', s.muted === false);
  await clickAt(238, 737); // slot kancing
  s = await snap();
  check('28 klik item inventory memilih kancing', s.selected === 'button');
  await clickAt(238, 737);
  s = await snap();
  check('29 klik item yang sama membatalkan pilihan', s.selected === null);
  check('30 tidak ada error halaman selama play-test', errors.length === 0);

  await browser.close();
} finally {
  server.kill();
}

console.log(`\n${passed}/${passed + failed} PASS`);
if (failed > 0 || errors.length > 0) {
  if (errors.length > 0) console.log('page errors:', errors.join(' | '));
  process.exitCode = 1;
}
