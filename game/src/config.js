// Config: ukuran canvas, hotspot, item, dan semua teks game.
// Satu-satunya sumber angka layout; render.js dan state.js membaca dari sini.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;
export const SCENE_HEIGHT = 556;
export const DIALOG_Y = 562;
export const DIALOG_HEIGHT = 112;
export const INVENTORY_Y = 680;
export const INVENTORY_HEIGHT = 114;

export const TITLE = "Mabel's Marmalade Mystery";

// Hotspot: id, label yang selalu tampil, kotak klik, dan tombol keyboard.
export const HOTSPOTS = [
  { id: 'mabel', label: 'Mabel', key: '1', x: 168, y: 300, w: 120, h: 220 },
  { id: 'rook', label: 'Rook si Gagak', key: '2', x: 838, y: 58, w: 130, h: 110 },
  { id: 'basket', label: 'Keranjang Stroberi', key: '3', x: 428, y: 372, w: 130, h: 90 },
  { id: 'bramble', label: 'Kotak Misterius', key: '4', x: 592, y: 488, w: 120, h: 68 },
  { id: 'well', label: 'Sumur & Ember', key: '5', x: 996, y: 300, w: 140, h: 220 },
  { id: 'judge', label: 'Hakim Anjing', key: '6', x: 1148, y: 320, w: 120, h: 200 },
];

// Item inventory: id, nama, warna ikon.
export const ITEMS = {
  button: { name: 'Kancing Kuningan', color: '#f2c14e' },
  emptyJar: { name: 'Stoples Kosong', color: '#bcd6e8' },
  ribbon: { name: 'Pita Sobek', color: '#e14b6a' },
  strawberry: { name: 'Stroberi', color: '#e23b3b' },
  marmalade: { name: 'Stoples Marmalade', color: '#f08c1e' },
};

export const INTRO_LINE = {
  speaker: 'Mabel',
  text: 'Satu jam lagi penjurian, tapi stoples marmalade juaraku hilang! Tolong cari sebelum lonceng pekan raya berbunyi.',
};

export const ENDINGS = {
  share: {
    title: 'Berbagi Selai, Berbagi Tawa',
    stars: 3,
    text: 'Mabel memaafkan Bramble. Mereka berbagi selai dengan semua pengunjung, dan juri memberi nilai tertinggi untuk rasa dan kebaikan.',
  },
  accuse: {
    title: 'Keadilan Pekan Raya',
    stars: 2,
    text: 'Bramble diusir dari pekan raya di depan semua orang. Mabel menang, tapi stan terasa sepi tanpa teman kecilnya.',
  },
  sell: {
    title: 'Marmalade Tak Terlihat',
    stars: 1,
    text: 'Mabel menjual stoples kosong sebagai marmalade tak terlihat. Satu pembeli tertawa, yang lain minta uang kembali.',
  },
};

export const CHOICES = [
  { id: 'accuse', label: 'Tuduh Bramble di depan semua orang' },
  { id: 'share', label: 'Maafkan Bramble dan berbagi selai' },
  { id: 'sell', label: 'Jual stoples kosong sebagai marmalade tak terlihat' },
];

export const CLUE_TEXTS = [
  'Pita sobek: bayangan kecil berjejak lengket',
  'Pengakuan Bramble: stoples di ember sumur',
  'Stoples marmalade ditemukan di sumur',
];
