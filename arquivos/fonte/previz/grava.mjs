// Grava o rascunho quadro a quadro em headless (GPU de verdade) e monta o MP4 que vai para o gerador de vídeo.
//   node grava.mjs                  → quadros/ + rascunho.mp4 (1280×720, 24 fps)
//   node grava.mjs --fotos 0,.5,1   → só alguns quadros soltos em fotos/, para conferir
// Precisa do Vite rodando (npm run dev) e do ffmpeg instalado
import { mkdir, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';

const launch = () => chromium.launch();

const URL = 'http://localhost:5190/?grava';
const [W, H] = [1280, 720];
const fotos = process.argv.includes('--fotos') ? process.argv[process.argv.indexOf('--fotos') + 1].split(',').map(Number) : null;

const browser = await launch();
const page = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })).newPage();
page.on('pageerror', e => console.error('erro na página:', e.message));
await page.goto(URL);
await page.waitForFunction(() => window.previz);
const { total, fps } = await page.evaluate(() => ({ total: window.previz.total, fps: window.previz.fps }));

const colisões = await page.evaluate(() => window.previz.colisões());
if (colisões.length) console.log('colisões:', JSON.stringify(colisões));
else console.log('sem colisões');
const giros = await page.evaluate(() => window.previz.giros());
const pico = giros.reduce((a, b) => (b.giro > a.giro ? b : a));
console.log(`giro máximo: ${pico.giro}°/s aos ${pico.s} s · inclinação máxima: ${Math.max(...giros.map(g => g.inclina))}°`);
console.log('acima de 60°/s:', [...new Set(giros.filter(g => g.giro > 60).map(g => Math.floor(g.s)))].join(', ') || 'nenhum');

const pasta = fotos ? 'fotos' : 'quadros';
await rm(pasta, { recursive: true, force: true });
await mkdir(pasta);
const índices = fotos ? fotos.map(t => Math.round(t * (total - 1))) : [...Array(total).keys()];
for (const i of índices) {
  await page.evaluate(i => window.previz.quadro(i), i);
  await page.screenshot({ path: `${pasta}/${String(i).padStart(4, '0')}.png` });
  if (!fotos && i % 24 === 0) console.log(`quadro ${i}/${total}`);
}
await browser.close();

if (!fotos) {
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', 'quadros/%04d.png',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '14', '-movflags', '+faststart', 'rascunho.mp4']);
  console.log('rascunho.mp4 pronto');
}
