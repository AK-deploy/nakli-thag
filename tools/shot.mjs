// node tools/shot.mjs URL OUT.png W H [scale]
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.PW || import.meta.url)('playwright');
const [u, o, w, h, s = 1] = process.argv.slice(2); const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +s }); await p.goto(u); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500); await p.screenshot({ path: o }); await b.close();
