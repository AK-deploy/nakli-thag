// Pictures of the PPTX as Apple's renderer draws it. node tools/ql.mjs PREVIEW_DIR OUT.png
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.PW)('playwright'); const [d, o] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 1360, height: 900 } });
await p.goto('file://' + d + '/Preview.html'); await p.waitForTimeout(600); await p.screenshot({ path: o, fullPage: true }); await b.close();
