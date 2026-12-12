// المُصيِّر: يفتح صفحة الفيديو في Chromium (Playwright المثبّت مسبقًا)،
// ويضبط الزمن إطارًا إطارًا عبر window.__seek، ثم يمرّر الصور إلى ffmpeg.
// الاستعمال: node videos/brand/render.mjs <ملف html> <ملف mp4> [ثوانٍ] [fps]
//            node videos/brand/render.mjs <ملف html> --stills <مجلد> 1.0 3.5 ...
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { mkdirSync } from 'node:fs';

const [html, out, ...rest] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.goto('file://' + resolve(html));
await page.evaluate(() => document.fonts.ready);
await page.waitForFunction(() => window.__ready === true);
await page.waitForTimeout(300);
const DUR = await page.evaluate(() => window.DURATION);

if (out === '--stills') {
  const dir = rest.shift(); mkdirSync(dir, { recursive: true });
  for (const t of rest.map(Number)) {
    await page.evaluate((t) => window.__seek(t), t);
    await page.screenshot({ path: `${dir}/t${t.toFixed(2)}.png` });
  }
} else {
  const dur = Number(rest[0] || DUR), fps = Number(rest[1] || 30);
  const n = Math.round(dur * fps);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < n; i++) {
    await page.evaluate((t) => window.__seek(t), i / fps);
    const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (i % 60 === 0) process.stdout.write(`\r${i}/${n}`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  console.log(`\nتم: ${out} (${n} إطارًا)`);
}
await browser.close();
