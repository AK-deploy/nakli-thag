// Static checks on the drills: every path ends, every line has both languages and a sound file.
import { drills, clip } from '../public/drills.js';
import fs from 'node:fs';
let bad = 0; const say = (m) => { bad++; console.log('BAD', m); };
for (const d of drills) {
  const seen = new Set(), ends = new Set(), go = (n) => {
    if (n === 'FELL' || n === 'DONE') return ends.add(n);
    if (seen.has(n)) return; seen.add(n);
    const it = d.nodes[n]; if (!it) return say(`${d.id}: no node ${n}`);
    if (!it.hi || !it.en) say(`${d.id}.${n}: language`);
    for (const w of ['m', 'p']) if (!fs.existsSync(new URL('../public/' + clip(d, n, w), import.meta.url))) say(clip(d, n, w));
    if (it.sheet) ends.add('FELL');
    if (!it.replies.length && !it.sheet) d.real ? ends.add('DONE') : say(`${d.id}.${n}: dead end`);
    it.replies.forEach((r) => go(r.to));
  };
  go('a');
  if (seen.size !== Object.keys(d.nodes).length) say(`${d.id}: unreachable node`);
  if (!ends.has(d.real ? 'DONE' : 'FELL')) say(`${d.id}: ending never reached`);
  if (d.real && ends.has('FELL')) say(`${d.id}: a real call can con`);
}
console.log(bad ? `${bad} problems` : `ok: ${drills.length} calls, ${drills.reduce((a, d) => a + Object.keys(d.nodes).length, 0)} lines`); process.exit(bad ? 1 : 0);
