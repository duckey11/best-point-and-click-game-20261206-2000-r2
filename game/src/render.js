// Render: semua gambar digambar dengan bentuk vektor di canvas, tanpa aset luar.
// Satu-satunya file yang tahu cara melukis pekan raya, karakter, dialog,
// inventory, papan clue, dan layar ending.
import {
  CHOICES, CLUE_TEXTS, DIALOG_HEIGHT, DIALOG_Y, ENDINGS, HOTSPOTS,
  INVENTORY_HEIGHT, INVENTORY_Y, ITEMS, SCENE_HEIGHT, TITLE, VIEW_HEIGHT, VIEW_WIDTH,
} from './config.js';
import { clueLabel } from './state.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function drawLabel(ctx, x, y, text, pulse) {
  ctx.font = 'bold 15px sans-serif';
  const w = ctx.measureText(text).width + 22;
  const bx = x - w / 2;
  ctx.fillStyle = 'rgba(43,33,24,0.85)';
  rr(ctx, bx, y, w, 24, 12);
  ctx.fill();
  ctx.strokeStyle = `rgba(255,214,90,${0.55 + 0.45 * pulse})`;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff3d6';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 13);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function drawHotspotGlow(ctx, spot, pulse) {
  ctx.save();
  ctx.strokeStyle = `rgba(255,214,90,${0.35 + 0.35 * pulse})`;
  ctx.lineWidth = 3;
  rr(ctx, spot.x - 6, spot.y - 6, spot.w + 12, spot.h + 12, 14);
  ctx.stroke();
  ctx.restore();
}

function drawSun(ctx) {
  ctx.fillStyle = '#ffd94d';
  circle(ctx, 330, 72, 34);
  ctx.fill();
  ctx.strokeStyle = '#ffb703';
  ctx.lineWidth = 4;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(330 + Math.cos(a) * 42, 72 + Math.sin(a) * 42);
    ctx.lineTo(330 + Math.cos(a) * 54, 72 + Math.sin(a) * 54);
    ctx.stroke();
  }
  ctx.fillStyle = '#fff7cc';
  circle(ctx, 322, 64, 10);
  ctx.fill();
}

function drawCloud(ctx, x, y, s) {
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  circle(ctx, x, y, 22 * s);
  ctx.fill();
  circle(ctx, x + 24 * s, y - 8 * s, 26 * s);
  ctx.fill();
  circle(ctx, x + 52 * s, y, 20 * s);
  ctx.fill();
  ellipse(ctx, x + 26 * s, y + 10 * s, 46 * s, 12 * s);
  ctx.fill();
}

function drawBunting(ctx) {
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(300, 52);
  ctx.quadraticCurveTo(640, 108, 990, 58);
  ctx.stroke();
  const colors = ['#e14b6a', '#f2c14e', '#3fa7d6', '#7bc96f', '#9b7ede'];
  for (let i = 0; i < 12; i += 1) {
    const t = i / 11;
    const x = 300 + t * 690;
    const y = 52 + Math.sin(t * Math.PI) * 34 + t * 6;
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.moveTo(x - 13, y);
    ctx.lineTo(x + 13, y);
    ctx.lineTo(x, y + 26);
    ctx.closePath();
    ctx.fill();
  }
}

function drawTree(ctx) {
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(92, 320, 26, 150);
  ctx.fillStyle = '#3e8f3e';
  circle(ctx, 105, 250, 72);
  circle(ctx, 55, 285, 48);
  circle(ctx, 155, 285, 48);
  ctx.fill();
  ctx.fillStyle = '#57a857';
  circle(ctx, 90, 225, 34);
  circle(ctx, 130, 235, 30);
  ctx.fill();
  ctx.fillStyle = '#e14b6a';
  circle(ctx, 70, 260, 7);
  circle(ctx, 140, 270, 7);
  circle(ctx, 105, 210, 7);
  ctx.fill();
}

function drawStall(ctx) {
  // Atap garis merah-putih.
  for (let i = 0; i < 10; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#d64545' : '#fff6e8';
    ctx.beginPath();
    ctx.moveTo(330 + i * 59, 150);
    ctx.lineTo(330 + (i + 1) * 59, 150);
    ctx.lineTo(330 + (i + 1) * 59 - 14, 205);
    ctx.lineTo(330 + i * 59 - 14, 205);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(348, 205, 14, 230);
  ctx.fillRect(878, 205, 14, 230);
  // Meja: papan atas dan dua kaki, kolong terbuka supaya kotak terlihat.
  ctx.fillStyle = '#a06a35';
  rr(ctx, 360, 425, 540, 20, 6);
  ctx.fill();
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(380, 445, 16, 100);
  ctx.fillRect(848, 445, 16, 100);
  // Stoples selai warna-warni di atas meja.
  const jars = ['#f08c1e', '#e14b6a', '#7bc96f', '#9b7ede', '#3fa7d6', '#f2c14e'];
  jars.forEach((color, i) => {
    const x = 600 + i * 46;
    ctx.fillStyle = color;
    rr(ctx, x, 388, 34, 38, 8);
    ctx.fill();
    ctx.fillStyle = '#5b3a1a';
    rr(ctx, x + 2, 380, 30, 10, 4);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    rr(ctx, x + 8, 398, 18, 12, 3);
    ctx.fill();
  });
  // Keranjang stroberi.
  ctx.fillStyle = '#8a5a2b';
  rr(ctx, 436, 408, 116, 26, 8);
  ctx.fill();
  ctx.strokeStyle = '#5b3a1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(436, 414);
  ctx.lineTo(552, 414);
  ctx.stroke();
  for (let i = 0; i < 5; i += 1) {
    const x = 452 + i * 20;
    ctx.fillStyle = '#e23b3b';
    circle(ctx, x, 398, 11);
    ctx.fill();
    ctx.fillStyle = '#3e8f3e';
    ctx.beginPath();
    ctx.moveTo(x - 6, 390);
    ctx.lineTo(x + 6, 390);
    ctx.lineTo(x, 382);
    ctx.closePath();
    ctx.fill();
  }
}

function drawWell(ctx, bucketRaised) {
  // Atap sumur dan tiang.
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(1006, 330, 12, 120);
  ctx.fillRect(1118, 330, 12, 120);
  ctx.fillStyle = '#d64545';
  ctx.beginPath();
  ctx.moveTo(990, 336);
  ctx.lineTo(1068, 296);
  ctx.lineTo(1146, 336);
  ctx.closePath();
  ctx.fill();
  // Badan sumur dari batu.
  ctx.fillStyle = '#9a9a9a';
  rr(ctx, 1000, 440, 136, 84, 10);
  ctx.fill();
  ctx.strokeStyle = '#6e6e6e';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(1000, 462 + i * 22);
    ctx.lineTo(1136, 462 + i * 22);
    ctx.stroke();
  }
  ctx.fillStyle = '#3a2c1c';
  ellipse(ctx, 1068, 444, 58, 12);
  ctx.fill();
  // Tali dan ember.
  const bucketY = bucketRaised ? 372 : 428;
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1068, 336);
  ctx.lineTo(1068, bucketY);
  ctx.stroke();
  ctx.fillStyle = '#8a5a2b';
  rr(ctx, 1046, bucketY, 44, 30, 5);
  ctx.fill();
  ctx.fillStyle = '#5b3a1a';
  ctx.fillRect(1046, bucketY, 44, 6);
  if (bucketRaised) {
    ctx.fillStyle = '#f08c1e';
    rr(ctx, 1052, bucketY - 22, 32, 24, 7);
    ctx.fill();
    ctx.fillStyle = '#5b3a1a';
    rr(ctx, 1054, bucketY - 26, 28, 7, 3);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SELAI', 1068, bucketY - 8);
    ctx.textAlign = 'left';
  }
}

function drawMabel(ctx, t) {
  const bob = Math.sin(t * 2) * 2;
  // Ekor.
  ctx.strokeStyle = '#e8821e';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(178, 470);
  ctx.quadraticCurveTo(150, 440 + bob, 168, 400 + bob);
  ctx.stroke();
  // Badan dan apron biru.
  ctx.fillStyle = '#f08c1e';
  ellipse(ctx, 228, 440, 42, 62);
  ctx.fill();
  ctx.fillStyle = '#3fa7d6';
  rr(ctx, 196, 420, 64, 62, 12);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  circle(ctx, 228, 452, 9);
  ctx.fill();
  // Kepala, telinga, wajah.
  ctx.fillStyle = '#f08c1e';
  circle(ctx, 228, 332, 40);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(196, 306);
  ctx.lineTo(188, 268);
  ctx.lineTo(218, 292);
  ctx.closePath();
  ctx.moveTo(260, 306);
  ctx.lineTo(268, 268);
  ctx.lineTo(238, 292);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffb703';
  ctx.beginPath();
  ctx.moveTo(200, 300);
  ctx.lineTo(196, 280);
  ctx.lineTo(210, 292);
  ctx.closePath();
  ctx.moveTo(256, 300);
  ctx.lineTo(260, 280);
  ctx.lineTo(246, 292);
  ctx.closePath();
  ctx.fill();
  // Mata, hidung, kumis.
  ctx.fillStyle = '#2b2118';
  circle(ctx, 214, 328, 5);
  circle(ctx, 242, 328, 5);
  ctx.fill();
  ctx.fillStyle = '#e14b6a';
  ctx.beginPath();
  ctx.moveTo(222, 344);
  ctx.lineTo(234, 344);
  ctx.lineTo(228, 350);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(196, 342);
  ctx.lineTo(214, 346);
  ctx.moveTo(196, 350);
  ctx.lineTo(214, 350);
  ctx.moveTo(260, 342);
  ctx.lineTo(242, 346);
  ctx.moveTo(260, 350);
  ctx.lineTo(242, 350);
  ctx.stroke();
  // Kaki.
  ctx.fillStyle = '#e8821e';
  ellipse(ctx, 210, 506, 14, 8);
  ellipse(ctx, 246, 506, 14, 8);
  ctx.fill();
}

function drawRook(ctx, t) {
  const bob = Math.sin(t * 3) * 2;
  // Ekor dan sayap.
  ctx.fillStyle = '#1c1c22';
  ctx.beginPath();
  ctx.moveTo(856, 128 + bob);
  ctx.lineTo(830, 148 + bob);
  ctx.lineTo(858, 142 + bob);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, 898, 122 + bob, 34, 24);
  ctx.fill();
  // Kepala dan paruh.
  circle(ctx, 928, 100 + bob, 18);
  ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.moveTo(944, 96 + bob);
  ctx.lineTo(962, 103 + bob);
  ctx.lineTo(944, 110 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff';
  circle(ctx, 932, 96 + bob, 4);
  ctx.fill();
  ctx.fillStyle = '#1c1c22';
  circle(ctx, 933, 96 + bob, 2);
  ctx.fill();
  // Kaki mencengkeram tali bunting.
  ctx.strokeStyle = '#1c1c22';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(892, 144 + bob);
  ctx.lineTo(892, 152);
  ctx.moveTo(906, 144 + bob);
  ctx.lineTo(906, 152);
  ctx.stroke();
}

function drawBramble(ctx, state, t) {
  if (!state.brambleOut) {
    // Bersembunyi: kotak kayu dengan dua mata mengintip.
    ctx.fillStyle = '#8a5a2b';
    rr(ctx, 596, 492, 112, 58, 8);
    ctx.fill();
    ctx.strokeStyle = '#5b3a1a';
    ctx.lineWidth = 3;
    ctx.strokeRect(596, 492, 112, 58);
    ctx.beginPath();
    ctx.moveTo(596, 512);
    ctx.lineTo(708, 512);
    ctx.stroke();
    ctx.fillStyle = '#2b2118';
    circle(ctx, 636, 500, 5);
    circle(ctx, 668, 500, 5);
    ctx.fill();
    ctx.fillStyle = '#fff';
    circle(ctx, 638, 498, 2);
    circle(ctx, 670, 498, 2);
    ctx.fill();
    return;
  }
  // Keluar dari kotak: landak kecil di samping kotak.
  ctx.fillStyle = '#8a5a2b';
  rr(ctx, 596, 516, 112, 34, 8);
  ctx.fill();
  const bob = Math.sin(t * 2) * 1.5;
  ctx.fillStyle = '#6b4a2f';
  circle(ctx, 660, 480 + bob, 34);
  ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  for (let i = 0; i < 9; i += 1) {
    const a = Math.PI * (0.15 + (i / 8) * 0.7);
    ctx.beginPath();
    ctx.moveTo(660 + Math.cos(a) * 26, 480 + bob - Math.sin(a) * 26);
    ctx.lineTo(660 + Math.cos(a) * 40, 480 + bob - Math.sin(a) * 40);
    ctx.lineTo(660 + Math.cos(a + 0.2) * 26, 480 + bob - Math.sin(a + 0.2) * 26);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#d9a066';
  circle(ctx, 688, 484 + bob, 16);
  ctx.fill();
  ctx.fillStyle = '#2b2118';
  circle(ctx, 692, 480 + bob, 3);
  ctx.fill();
  ctx.fillStyle = '#e14b6a';
  circle(ctx, 702, 486 + bob, 4);
  ctx.fill();
}

function drawJudge(ctx, t) {
  const bob = Math.sin(t * 1.5) * 1.5;
  // Badan berjas dan dasi kupu-kupu.
  ctx.fillStyle = '#2f3a56';
  rr(ctx, 1168, 420, 72, 92, 14);
  ctx.fill();
  ctx.fillStyle = '#fff6e8';
  ctx.beginPath();
  ctx.moveTo(1204, 424);
  ctx.lineTo(1190, 470);
  ctx.lineTo(1218, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e14b6a';
  ctx.beginPath();
  ctx.moveTo(1204, 428);
  ctx.lineTo(1194, 434);
  ctx.lineTo(1204, 440);
  ctx.lineTo(1214, 434);
  ctx.closePath();
  ctx.fill();
  // Kepala anjing, telinga terkulai.
  ctx.fillStyle = '#b07a45';
  circle(ctx, 1204, 372, 34);
  ctx.fill();
  ellipse(ctx, 1174, 372 + bob, 12, 26);
  ellipse(ctx, 1234, 372 + bob, 12, 26);
  ctx.fill();
  ctx.fillStyle = '#d9a066';
  ellipse(ctx, 1204, 388, 18, 12);
  ctx.fill();
  ctx.fillStyle = '#2b2118';
  circle(ctx, 1192, 366, 4);
  circle(ctx, 1216, 366, 4);
  ctx.fill();
  circle(ctx, 1204, 384, 5);
  ctx.fill();
  // Papan klip di tangan.
  ctx.fillStyle = '#8a5a2b';
  rr(ctx, 1236, 452, 26, 36, 4);
  ctx.fill();
  ctx.fillStyle = '#fff6e8';
  rr(ctx, 1239, 456, 20, 28, 2);
  ctx.fill();
  ctx.strokeStyle = '#3fa7d6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1242, 464);
  ctx.lineTo(1256, 464);
  ctx.moveTo(1242, 472);
  ctx.lineTo(1256, 472);
  ctx.stroke();
  // Kaki.
  ctx.fillStyle = '#2f3a56';
  ctx.fillRect(1180, 508, 18, 14);
  ctx.fillRect(1216, 508, 18, 14);
}

function drawItemIcon(ctx, id, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  if (id === 'button') {
    ctx.fillStyle = '#f2c14e';
    circle(ctx, 0, 0, 16);
    ctx.fill();
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 2;
    circle(ctx, 0, 0, 12);
    ctx.stroke();
    ctx.fillStyle = '#7a5a00';
    circle(ctx, -5, -5, 2.5);
    circle(ctx, 5, -5, 2.5);
    circle(ctx, -5, 5, 2.5);
    circle(ctx, 5, 5, 2.5);
    ctx.fill();
  } else if (id === 'emptyJar') {
    ctx.fillStyle = 'rgba(188,214,232,0.75)';
    rr(ctx, -13, -14, 26, 30, 7);
    ctx.fill();
    ctx.strokeStyle = '#5b7a8a';
    ctx.lineWidth = 2;
    rr(ctx, -13, -14, 26, 30, 7);
    ctx.stroke();
    ctx.fillStyle = '#8a9aa5';
    ctx.fillRect(-10, -20, 20, 7);
  } else if (id === 'ribbon') {
    ctx.fillStyle = '#e14b6a';
    ctx.beginPath();
    ctx.moveTo(-18, -6);
    ctx.lineTo(18, -10);
    ctx.lineTo(12, 2);
    ctx.lineTo(18, 10);
    ctx.lineTo(-18, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#a52a44';
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(4, -8);
    ctx.lineTo(0, 8);
    ctx.lineTo(-4, 8);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'strawberry') {
    ctx.fillStyle = '#e23b3b';
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.quadraticCurveTo(-16, -2, -11, -10);
    ctx.quadraticCurveTo(0, -16, 11, -10);
    ctx.quadraticCurveTo(16, -2, 0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3e8f3e';
    ctx.beginPath();
    ctx.moveTo(-8, -10);
    ctx.lineTo(8, -10);
    ctx.lineTo(0, -18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd6d6';
    circle(ctx, -6, -2, 1.8);
    circle(ctx, 6, -2, 1.8);
    circle(ctx, 0, 5, 1.8);
    ctx.fill();
  } else if (id === 'marmalade') {
    ctx.fillStyle = '#f08c1e';
    rr(ctx, -13, -14, 26, 30, 7);
    ctx.fill();
    ctx.fillStyle = '#5b3a1a';
    ctx.fillRect(-10, -20, 20, 7);
    ctx.fillStyle = '#fff3d6';
    rr(ctx, -9, -4, 18, 13, 3);
    ctx.fill();
    ctx.fillStyle = '#b3541e';
    ctx.font = 'bold 7px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SELAI', 0, 6);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}

function drawClueBoard(ctx, state) {
  ctx.fillStyle = '#f7ead0';
  rr(ctx, 14, 56, 250, 132, 10);
  ctx.fill();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 3;
  rr(ctx, 14, 56, 250, 132, 10);
  ctx.stroke();
  ctx.fillStyle = '#5b3a1a';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('Petunjuk', 26, 78);
  ctx.font = '13px sans-serif';
  let y = 94;
  for (let i = 0; i < 3; i += 1) {
    const found = state.clues[i];
    ctx.fillStyle = found ? '#2f7a2f' : '#8a7a6a';
    const mark = found ? '✓' : '○';
    const text = found ? clueLabel(i) : '??? (belum ditemukan)';
    const lines = wrapText(ctx, `${mark} ${text}`, 226);
    for (const line of lines) {
      ctx.fillText(line, 26, y);
      y += 14;
    }
    y += 2;
  }
}

function drawTitleAndBell(ctx, state) {
  ctx.fillStyle = '#d64545';
  rr(ctx, 440, 8, 400, 38, 19);
  ctx.fill();
  ctx.strokeStyle = '#fff6e8';
  ctx.lineWidth = 2;
  rr(ctx, 440, 8, 400, 38, 19);
  ctx.stroke();
  ctx.fillStyle = '#fff6e8';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(TITLE, 640, 35);
  ctx.textAlign = 'left';
  const seconds = state.bellFixed ?? state.bellSeconds;
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  ctx.fillStyle = 'rgba(43,33,24,0.85)';
  rr(ctx, 1024, 10, 242, 34, 10);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.moveTo(1040, 18);
  ctx.lineTo(1052, 18);
  ctx.lineTo(1056, 30);
  ctx.lineTo(1036, 30);
  ctx.closePath();
  ctx.fill();
  circle(ctx, 1046, 33, 3);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`Lonceng ${mm}:${ss}`, 1064, 33);
  // Tombol musik.
  ctx.fillStyle = state.muted ? '#8a7a6a' : '#3fa7d6';
  rr(ctx, 1196, 52, 70, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.muted ? 'Suara: OFF' : 'Suara: ON', 1231, 72);
  ctx.textAlign = 'left';
}

function drawDialog(ctx, state) {
  ctx.fillStyle = '#fff6e8';
  rr(ctx, 14, DIALOG_Y, VIEW_WIDTH - 28, DIALOG_HEIGHT, 12);
  ctx.fill();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 3;
  rr(ctx, 14, DIALOG_Y, VIEW_WIDTH - 28, DIALOG_HEIGHT, 12);
  ctx.stroke();
  ctx.fillStyle = '#d64545';
  rr(ctx, 26, DIALOG_Y + 6, 150, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.speaker, 101, DIALOG_Y + 24);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#2b2118';
  ctx.font = '17px sans-serif';
  if (state.stage === 4) {
    const lines = wrapText(ctx, state.line, 920);
    ctx.fillText(lines[0] ?? '', 200, DIALOG_Y + 26);
    ctx.font = 'bold 14px sans-serif';
    CHOICES.forEach((choice, i) => {
      const y = 600 + i * 22;
      ctx.fillStyle = state.hover === 'choice' ? '#f2c14e' : '#f7ead0';
      rr(ctx, 330, y, 620, 20, 10);
      ctx.fill();
      ctx.strokeStyle = '#8a5a2b';
      ctx.lineWidth = 1.5;
      rr(ctx, 330, y, 620, 20, 10);
      ctx.stroke();
      ctx.fillStyle = '#2b2118';
      ctx.fillText(`${i + 1}. ${choice.label}`, 340, y + 15);
    });
  } else {
    const lines = wrapText(ctx, state.line, 1052);
    lines.slice(0, 2).forEach((line, i) => {
      ctx.fillText(line, 200, DIALOG_Y + 62 + i * 26);
    });
    ctx.fillStyle = '#8a7a6a';
    ctx.font = '13px sans-serif';
    ctx.fillText('Klik hotspot berlabel, atau tekan tombol 1-6. Klik item di inventory untuk memilihnya.', 200, DIALOG_Y + 100);
  }
}

function drawInventory(ctx, state) {
  ctx.fillStyle = '#5b3a1a';
  rr(ctx, 14, INVENTORY_Y, VIEW_WIDTH - 28, INVENTORY_HEIGHT, 12);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('Tas Mabel', 26, INVENTORY_Y + 24);
  ctx.font = '12px sans-serif';
  ctx.fillStyle = '#e8dcc8';
  ctx.fillText('Klik item untuk memilih.', 26, INVENTORY_Y + 48);
  state.inventory.forEach((id, i) => {
    const x = 190 + i * 108;
    const y = INVENTORY_Y + 10;
    const selected = state.selected === id;
    ctx.fillStyle = selected ? '#ffd94d' : '#fff6e8';
    rr(ctx, x, y, 96, 94, 10);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#d64545';
      ctx.lineWidth = 3;
      rr(ctx, x, y, 96, 94, 10);
      ctx.stroke();
    }
    drawItemIcon(ctx, id, x + 48, y + 34, 1.15);
    ctx.fillStyle = '#2b2118';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    const words = wrapText(ctx, ITEMS[id].name, 88);
    words.slice(0, 2).forEach((word, j) => ctx.fillText(word, x + 48, y + 72 + j * 14));
    ctx.textAlign = 'left';
  });
  if (state.inventory.length === 0) {
    ctx.fillStyle = '#e8dcc8';
    ctx.font = '14px sans-serif';
    ctx.fillText('Tas kosong.', 200, INVENTORY_Y + 55);
  }
}

function drawEnding(ctx, state) {
  ctx.fillStyle = 'rgba(43,33,24,0.72)';
  ctx.fillRect(0, 0, VIEW_WIDTH, SCENE_HEIGHT);
  const ending = ENDINGS[state.ending];
  ctx.fillStyle = '#fff6e8';
  rr(ctx, 240, 70, 800, 420, 16);
  ctx.fill();
  ctx.strokeStyle = '#d64545';
  ctx.lineWidth = 4;
  rr(ctx, 240, 70, 800, 420, 16);
  ctx.stroke();
  ctx.fillStyle = '#d64545';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(ending.title, 640, 130);
  let stars = '';
  for (let i = 0; i < 3; i += 1) stars += i < state.stars ? '★' : '☆';
  ctx.fillStyle = '#f2a007';
  ctx.font = '44px sans-serif';
  ctx.fillText(stars, 640, 190);
  ctx.fillStyle = '#2b2118';
  ctx.font = '19px sans-serif';
  const lines = wrapText(ctx, ending.text, 700);
  lines.forEach((line, i) => ctx.fillText(line, 640, 240 + i * 28));
  ctx.fillStyle = '#8a7a6a';
  ctx.font = '15px sans-serif';
  ctx.fillText('Mabel, Rook, Bramble, dan Hakim Anjing mengucapkan terima kasih sudah bermain.', 640, 240 + lines.length * 28 + 26);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#3e8f3e';
  rr(ctx, 540, 452, 200, 52, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Main lagi', 640, 485);
  ctx.textAlign = 'left';
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    draw(state, t) {
      ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
      const pulse = (Math.sin(t * 3) + 1) / 2;
      // Langit, rumput, dan jalan tanah.
      const sky = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
      sky.addColorStop(0, '#7ec8f2');
      sky.addColorStop(1, '#cfeefc');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, VIEW_WIDTH, SCENE_HEIGHT);
      drawSun(ctx);
      drawCloud(ctx, 480, 92, 1);
      drawCloud(ctx, 1080, 130, 0.8);
      drawBunting(ctx);
      ctx.fillStyle = '#7bc96f';
      ctx.fillRect(0, 470, VIEW_WIDTH, SCENE_HEIGHT - 470);
      ctx.fillStyle = '#e8d3a2';
      ellipse(ctx, 640, 556, 560, 26);
      ctx.fill();
      drawTree(ctx);
      drawStall(ctx);
      drawWell(ctx, state.bucketRaised);
      drawMabel(ctx, t);
      drawRook(ctx, t);
      drawBramble(ctx, state, t);
      drawJudge(ctx, t);
      drawClueBoard(ctx, state);
      drawTitleAndBell(ctx, state);
      // Hotspot: label + denyut selalu terlihat.
      for (const spot of HOTSPOTS) {
        const dimmed = state.stage === 5;
        if (!dimmed) drawHotspotGlow(ctx, spot, pulse);
        const labelY = spot.y - 28;
        drawLabel(ctx, spot.x + spot.w / 2, labelY, `${spot.key} ${spot.label}`, pulse);
      }
      drawDialog(ctx, state);
      drawInventory(ctx, state);
      if (state.stage === 5) drawEnding(ctx, state);
    },
  };
}
