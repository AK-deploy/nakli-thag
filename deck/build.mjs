// slides.html -> pptx (node deck/build.mjs URL OUT.pptx): art and lettering as one picture a slide, the words as real, editable text.
import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'; import path from 'node:path'; import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const { chromium } = createRequire(process.env.PW)('playwright'), Pptx = createRequire(process.env.PPTX || process.env.PW)('pptxgenjs');
const here = path.dirname(fileURLToPath(import.meta.url)), url = process.argv[2] || 'http://localhost:4174/deck/slides.html', out = process.argv[3] || `${here}/Nakli-Thag-6-slides.pptx`;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
await p.goto(url); await p.waitForSelector('body[data-ready]'); await p.waitForTimeout(400);
const gone = await p.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src)); if (gone.length) throw new Error('missing pictures: ' + gone.join(' '));
const x = new Pptx(); x.defineLayout({ name: 'W', width: 13.3333, height: 7.5 }); x.layout = 'W'; x.title = 'Nakli Thag'; x.author = 'Team Nakli Thag'; x.theme = { headFontFace: 'Arial', bodyFontFace: 'Arial' };
const notes = ['Title and team', 'Problem statement', 'Proposed solution', 'Technical approach', 'Feasibility, innovation and impact', 'Prototype and future scope'];
const secs = p.locator('section');
for (let i = 0; i < await secs.count(); i++) {
  const s = secs.nth(i);
  const texts = await s.evaluate((el) => { const o = el.getBoundingClientRect(); return [...el.querySelectorAll('.t')].map((t) => { const r = t.getBoundingClientRect(), c = getComputedStyle(t); return { s: t.textContent, x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height, f: parseFloat(c.fontSize), b: +c.fontWeight > 500, c: c.color.match(/\d+/g).slice(0, 3).map((v) => (+v).toString(16).padStart(2, '0')).join(''), l: t.dataset.link }; }); });
  await s.screenshot({ path: `${path.dirname(out)}/preview-${i + 1}.png` });
  await p.evaluate(() => document.body.classList.add('measure'));
  const data = (await s.screenshot({ type: 'jpeg', quality: 90 })).toString('base64');
  await p.evaluate(() => document.body.classList.remove('measure'));
  const sl = x.addSlide(); sl.addImage({ data: 'image/jpeg;base64,' + data, x: 0, y: 0, w: 13.3333, h: 7.5, altText: await s.getAttribute('data-alt') });
  for (const t of texts) sl.addText(t.s, { isTextBox: true, x: t.x / 96, y: t.y / 96, w: (t.w + 10) / 96, h: (t.h + 6) / 96, margin: 0, valign: 'top', align: 'left', fontFace: 'Arial', fontSize: t.f * 0.75, bold: t.b, color: t.c, lineSpacingMultiple: 1.06, ...(t.l ? { hyperlink: { url: t.l } } : {}) });
  sl.addNotes(await s.getAttribute('data-note') || notes[i]);
}
await x.writeFile({ fileName: out }); execFileSync('zip', ['-dq', out, '*/']); await b.close(); console.log('built', (fs.statSync(out).size / 1e6).toFixed(1), 'MB');
