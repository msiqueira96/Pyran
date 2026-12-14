// Quebra um vídeo em frames WebP para o scroll (canvas + ScrollTrigger).
// Uso: node tools/frames.mjs <video> <pasta-saida> [--fps 30] [--width 1600] [--q 78] [--crop 9:16]
// Gera <pasta>/0001.webp… e <pasta>/manifest.json { count, fps, width, height, ext, bytes }.
// --crop corta pelo centro na proporção pedida antes de reduzir (versão vertical para celular).
// O ffmpeg do Homebrew não tem encoder WebP: os frames saem em PNG e passam pelo cwebp.
import { mkdir, readdir, rm, stat, writeFile, mkdtemp } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir, availableParallelism } from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { parseArgs } from 'node:util';

const run = promisify(execFile);
const { values: o, positionals: [src, out] } = parseArgs({
  allowPositionals: true,
  options: {
    fps: { type: 'string', default: '30' },
    width: { type: 'string', default: '1600' },
    q: { type: 'string', default: '78' },
    crop: { type: 'string' },
  },
});
if (!src || !out) throw new Error('uso: node tools/frames.mjs <video> <pasta-saida> [--fps 30] [--width 1600] [--q 78] [--crop 9:16]');

const filters = [`fps=${o.fps}`];
if (o.crop) {
  const [a, b] = o.crop.split(':').map(Number);
  filters.push(`crop='min(iw,ih*${a}/${b})':'min(ih,iw*${b}/${a})'`);
}
filters.push(`scale=${o.width}:-2:flags=lanczos`);

const tmp = await mkdtemp(join(tmpdir(), 'frames-'));
await run('ffmpeg', ['-v', 'error', '-i', src, '-vf', filters.join(','), join(tmp, '%04d.png')]);
const pngs = (await readdir(tmp)).filter(f => f.endsWith('.png')).sort();

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
const queue = [...pngs];
await Promise.all(Array.from({ length: availableParallelism() }, async () => {
  for (let f; (f = queue.shift()); ) await run('cwebp', ['-quiet', '-q', o.q, '-m', '6', join(tmp, f), '-o', join(out, f.replace('.png', '.webp'))]);
}));
await rm(tmp, { recursive: true });

const { stdout } = await run('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', join(out, '0001.webp')]);
const [width, height] = stdout.trim().split(',').map(Number);
let bytes = 0;
for (const f of await readdir(out)) bytes += (await stat(join(out, f))).size;
await writeFile(join(out, 'manifest.json'), JSON.stringify({ count: pngs.length, fps: Number(o.fps), width, height, ext: 'webp', bytes }, null, 2));
console.log(`${out}: ${pngs.length} frames ${width}×${height}, ${(bytes / 1e6).toFixed(1)} MB (média ${(bytes / pngs.length / 1e3).toFixed(0)} KB)`);
