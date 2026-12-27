// Writes public/sw.js with the list of files, so the drills also play with no signal.
import fs from 'node:fs'; import { createHash } from 'node:crypto';
const pub = new URL('../public/', import.meta.url), files = fs.readdirSync(pub, { recursive: true }).filter((f) => /\.(js|css|svg|mp3|woff2|html)$/.test(f) && f !== 'sw.js').sort();
const v = createHash('sha1'); files.forEach((f) => v.update(fs.readFileSync(new URL(f, pub))));
fs.writeFileSync(new URL('sw.js', pub), `const V = 'nt-${v.digest('hex').slice(0, 10)}', FILES = ${JSON.stringify(['./', ...files])};
addEventListener('install', (e) => { skipWaiting(); e.waitUntil(caches.open(V).then((c) => c.addAll(FILES))); });
addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== V).map((x) => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', (e) => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(fetch(e.request).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./')))); });
`);
console.log(files.length, 'files');
