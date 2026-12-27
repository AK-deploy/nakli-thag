// Plays the running app in a browser. node tools/walk.mjs URL OUTDIR
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.PW || import.meta.url)('playwright');
const [url, out] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const errs = [];
const open = async (name, w, h, q = '', o = {}) => { const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, locale: 'en-IN', isMobile: w < 600, hasTouch: w < 600, ...o }); const p = await c.newPage(); p.on('pageerror', (e) => errs.push(name + ' ' + e)); p.on('console', (m) => m.type() === 'error' && errs.push(name + ' ' + m.text())); p.on('requestfailed', (r) => errs.push(name + ' ' + r.url())); await p.goto(url + q); await p.waitForTimeout(500); return p; };
const shot = (p, n) => p.screenshot({ path: `${out}/${n}.png` });
const ok = (c, m) => { console.log(c ? 'ok ' : 'BAD', m); if (!c) process.exitCode = 1; };
const fits = async (p, m) => ok(await p.evaluate(() => [...document.querySelectorAll('#app button,#app a,#app .say,#app h2,#app .bits i')].every((e) => { const r = e.getBoundingClientRect(), a = document.querySelector('#app').getBoundingClientRect(); return r.bottom <= a.bottom + 1 && r.right <= a.right + 1 && r.left >= a.left - 1 && r.top >= a.top - 1; })), 'fits: ' + m);
const rep = async (p, i = 0) => { await p.locator('.reps button').nth(i).click({ timeout: 9000 }); };

const pick = async (p) => { await p.click('[data-yes]'); };
const next = async (p) => { await p.click('[data-next]'); if (await p.locator('[data-yes]').count()) await pick(p); };
const stamp = (p, c, m) => p.waitForSelector('.stamp .' + c, { timeout: 12000 }).then(() => ok(true, m), () => ok(false, m));
const best = async () => { // hang up on thugs, hear real callers out
  const p = await open('best', 390, 844); await shot(p, '1-home'); await fits(p, 'home');
  await p.click('[data-go]'); await p.waitForTimeout(400); await shot(p, '2-ring'); await fits(p, 'ring');
  await pick(p); await rep(p); await p.waitForTimeout(1900); await shot(p, '3-video'); await fits(p, 'video');
  await p.click('[data-cut]'); await p.waitForTimeout(900); await shot(p, '4-caught'); await fits(p, 'caught');
  await next(p); await rep(p, 0); await stamp(p, 'k', 'courier ends well'); await p.waitForTimeout(800); await shot(p, '5-real');
  await next(p); await rep(p, 1); await rep(p, 0); await p.waitForSelector('.sheet', { timeout: 12000 }); await p.click('[data-q]'); await p.waitForSelector('.sheet', { timeout: 12000 }); await p.waitForTimeout(400); await shot(p, '6-otp'); await fits(p, 'otp'); await p.click('[data-cut2]');
  await next(p); await rep(p); await p.waitForSelector('.sheet', { timeout: 12000 }); await p.waitForTimeout(400); await shot(p, '7-install'); await fits(p, 'install'); await p.click('[data-cut2]');
  await next(p); await rep(p, 0); await p.waitForSelector('.sheet', { timeout: 12000 }); await p.waitForTimeout(400); await shot(p, '8-pin'); await fits(p, 'pin'); await p.click('[data-cut2]');
  await next(p); await rep(p, 0); await stamp(p, 'k', 'lab ends well');
  await next(p); await rep(p, 1); await p.waitForTimeout(1900); await shot(p, '9-lottery'); await p.click('[data-cut]');
  await next(p); await rep(p, 1); await p.waitForTimeout(1900); await shot(p, '10-clone'); await fits(p, 'clone'); await p.click('[data-cut]');
  await next(p); await rep(p, 0); await stamp(p, 'k', 'daughter ends well'); await p.click('[data-next]'); await p.waitForTimeout(400);
  ok((await p.textContent('.score')).startsWith('6/6'), 'best run scores 6/6'); await shot(p, '11-shelf'); await fits(p, 'shelf');
  await p.click('[data-send]'); await p.fill('input', '<b>Asish'); await p.click('[data-k=nani]'); const h = await p.getAttribute('a.btn', 'href'); ok(h.startsWith('https://wa.me/?text=') && decodeURIComponent(h).includes('#t=nani&f=bAsish'), 'invite link is clean'); await p.fill('input', 'Asish'); await p.waitForTimeout(200); await shot(p, '12-send'); await fits(p, 'send');
};
const worst = async () => { // fall for everything, hang up on real callers
  const p = await open('worst', 390, 844), fell = (m) => stamp(p, 'f', m);
  await p.click('[data-go]'); await pick(p); await rep(p, 0); await rep(p, 1); await rep(p, 0); await rep(p, 1); await rep(p, 0); await fell('inspector cons'); await p.waitForTimeout(800); await shot(p, '13-conned'); await fits(p, 'conned');
  await next(p); await p.click('[data-cut]'); await stamp(p, 'm', 'cutting a real call is named');
  await next(p); await rep(p, 0); await p.click('[data-bad]', { timeout: 12000 }); await fell('otp cons');
  await next(p); await rep(p); await p.click('[data-bad]', { timeout: 12000 }); await fell('install cons');
  await next(p); await rep(p); await p.locator('[data-bad]').nth(4).click({ timeout: 12000 }); await fell('first PIN key cons');
  await next(p); await p.click('[data-cut]');
  await next(p); await rep(p, 0); await rep(p, 0); await fell('lottery cons');
  await next(p); await rep(p, 0); await rep(p, 0); await fell('clone cons');
  await next(p); await p.click('[data-cut]'); await p.click('[data-next]');
  ok((await p.textContent('.score')).startsWith('0/6'), 'worst run scores 0/6');
};
const family = async () => {
  const p = await open('invite', 390, 844, '/#t=papa&f=Asish'); await shot(p, '14-invite'); await fits(p, 'invite'); ok((await p.textContent('.line')).includes('पापा'), 'invite greets Papa in Hindi');
  const w = await open('wall', 390, 844, '/#n=papa&r=ckccfkcck'); await p.waitForTimeout(100); await w.goto(url + '/#n=nani&r=ckccckccm'); await w.waitForTimeout(400); ok(await w.locator('.fam li').count() === 2, 'two results on the family wall'); await shot(w, '15-wall'); await fits(w, 'wall');
  const x = await open('bad link', 390, 844, '/#t=%3Cimg%3E&f=%3Cimg%20src=x%20onerror=alert(1)%3E&n=a&r=zzz'); ok(await x.locator('.line img').count() === 0 && await x.locator('.fam').count() === 0, 'a bad link is harmless');
  const s = await open('small', 360, 640); await shot(s, '16-small'); await fits(s, 'small home'); await s.click('[data-go]'); await s.click('[data-yes]'); await s.waitForTimeout(1900); await shot(s, '17-small-call'); await fits(s, 'small call');
  const d = await open('laptop', 1440, 800, '', { deviceScaleFactor: 1 }); await shot(d, '18-laptop'); await fits(d, 'laptop home'); await d.click('[data-go]'); await d.click('[data-yes]'); await d.waitForTimeout(2200); await shot(d, '19-laptop-call'); await fits(d, 'laptop call');
};
const offline = async () => { // a village with no signal
  const p = await open('offline', 390, 844); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(1500);
  await p.context().setOffline(true); await p.reload(); await p.waitForTimeout(500); await p.click('[data-go]'); await pick(p); await rep(p);
  ok((await p.textContent('.say')).includes('digital arrest'), 'plays with no signal');
};
await Promise.all([best(), worst(), family(), offline()].map((r) => r.catch((e) => ok(false, e.message.split('\n').slice(0, 4).join(' ')))));
ok(!errs.length, 'no page errors ' + errs.slice(0, 5).join(' | '));
await b.close();
