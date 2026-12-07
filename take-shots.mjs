// Ambil 4 screenshot game dari kode game sendiri (Playwright + Chromium headless).
// Menjalankan serve.ts di localhost, membuka tiap ?shot= dari shots.json,
// menunggu window.__shotReady, lalu menyimpan JPEG 1280x800 ke screenshots/.
// Bila JPEG di atas 256 KiB, kualitas diturunkan dan shot diulang.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('/home/hatch/workspace/youtube-automation-agent/node_modules/playwright');

const here = fileURLToPath(new URL('.', import.meta.url));
const shots = JSON.parse(readFileSync(join(here, 'shots.json'), 'utf8'));
const PORT = 8901;
const MAX_BYTES = 262144;

const server = spawn('node', ['serve.ts', '--port', String(PORT)], { cwd: here, stdio: 'pipe' });
await new Promise((resolve) => setTimeout(resolve, 1200));

let failed = false;
try {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on('pageerror', (err) => {
    console.error('pageerror:', err.message);
    failed = true;
  });
  for (const shot of shots) {
    let quality = 82;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      await page.goto(`http://127.0.0.1:${PORT}/${shot.query}`, { waitUntil: 'load' });
      await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 10000 });
      await page.waitForTimeout(150);
      const out = join(here, 'screenshots', shot.name);
      await page.screenshot({ path: out, type: 'jpeg', quality });
      const bytes = statSync(out).size;
      console.log(`${shot.name}: ${bytes} bytes (quality ${quality})`);
      if (bytes <= MAX_BYTES) break;
      quality -= 14;
      if (attempt === 2) {
        console.error(`${shot.name}: masih di atas 256 KiB (${bytes} bytes)`);
        failed = true;
      }
    }
  }
  await browser.close();
} finally {
  server.kill();
}
if (failed) process.exitCode = 1;
