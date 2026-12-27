import { drills, byId, clip } from './drills.js';
import { label, figure, silhouette } from './art.js';

const app = document.querySelector('#app');
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem('nt.' + k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem('nt.' + k, JSON.stringify(v)); } catch { /* private mode: play on, keep nothing */ } },
};
const clean = (s) => String(s || '').replace(/[^\p{L}\p{M}\p{N} .'-]/gu, '').trim().slice(0, 20);
const query = new URLSearchParams(location.hash.slice(1)); // after the #, so names never reach a server
const invite = { from: clean(query.get('f')), to: clean(query.get('t')) };
const KIN = [['papa', 'पापा', 'Papa', 'p'], ['mummy', 'मम्मी', 'Mummy', 'm'], ['dada', 'दादा', 'Dada', 'p'], ['nani', 'नानी', 'Nani', 'm'], ['dost', 'दोस्त', 'Friend', 'm']];
const kin = KIN.find((k) => k[0] === query.get('t'));
const who = kin?.[3] || 'm';
const P = who === 'p' ? ['पापा', 'Papa'] : ['मम्मी', 'Mummy'];

let lang = store.get('lang', kin || navigator.language.startsWith('hi') ? 'hi' : 'en');
let results = store.get('results', {});
let order = drills.map((_, i) => i);
let live = 0; // each screen gets a number; late timers check it

const T = {
  line: ['नकली ठग कॉल करेगा, ताकि असली ठग हारे।', 'A fake thug calls you, so the real one fails.'],
  cut: ['काट दो', 'Hang up'], pick: ['उठाओ', 'Pick up'], start: ['फ़ोन उठाओ', 'Take the call'], family: ['घर वालों को भेजो', 'Send to family'],
  ringing: ['कॉल आ रही है', 'Incoming call'], video: ['वीडियो कॉल', 'Video call'], next: ['अगली कॉल', 'Next call'], shelf: ['देखो', 'See your set'],
  c: ['पकड़ा!', 'Caught!'], f: ['ठग गए!', 'Conned!'], k: ['असली!', 'Real!'], m: ['असली था!', 'Was real!'],
  caught: ['ठग पकड़े', 'thugs caught'], again: ['फिर से', 'Play again'], me: ['आपका नाम', 'Your name'], send: ['WhatsApp पर भेजो', 'Send on WhatsApp'],
  whom: ['किसे?', 'Who?'], tell: ['को दिखाओ', 'Show'], wall: ['घर', 'Family'], helpline: ['1930 पर कॉल करो', 'Call 1930'],
  back: ['वापस', 'Back'], install: ['इंस्टॉल', 'Install'], share: ['आपकी स्क्रीन देखेगा', 'Can see your screen'], paying: ['भुगतान', 'Paying'], sms: ['नया फ़ोन जोड़ने का कोड। किसी को न दें।', 'Code to add a new phone. Do not share.'], read: ['पढ़ दो', 'Read it out'],
};
const t = (k) => T[k][lang === 'hi' ? 0 : 1];
const tx = (o) => o[lang].replace('{P}', P[lang === 'hi' ? 0 : 1]);
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const PH = '<path d="M7 3c1 0 2 3 2.500 4.500S8 9.500 8 10.500 13 16 14 16s1.500-1.800 3-1.500S21 16 21 17c0 2-1.500 4-3.500 4C10 21 3 14 3 6.500 3 4.500 5 3 7 3Z"/>';
const ic = {
  pick: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${PH}</svg>`,
  cut: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 8c5 0 10 2.200 10 5.500 0 2-.6 3-1.600 3L17 15.700c-1-.2-1-1-1-2.700-2.500-.9-5.500-.9-8 0 0 1.700 0 2.500-1 2.700l-3.400.8c-1 0-1.600-1-1.600-3C2 10.200 7 8 12 8Z"/></svg>`,
  tick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 13l6 6L20 6"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2 12L22 3l-6 18-4-7z"/></svg>',
  box: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 3h7v8H3zM14 3h7v8h-7zM3 13h7v8H3zM14 13h7v8h-7z"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="#dc3522" stroke="#1c1410" stroke-width="1.500" stroke-linejoin="round" aria-hidden="true"><path d="M14 2L4 14h7l-2 8 11-13h-7z"/></svg>',
};
const mark = { c: ic.tick, k: ic.tick, f: ic.x, m: ic.x };

/* ---------- sound ---------- */
let ac, src, meter;
const sound = {
  wake() { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); },
  stop() { try { src?.stop(); } catch { /* already over */ } src = null; clearInterval(meter); },
  async play(file, el) {
    const mine = live;
    const buf = await fetch(file).then((r) => { if (!r.ok) throw Error(file); return r.arrayBuffer(); }).then((b) => ac.decodeAudioData(b));
    if (mine !== live) return;
    this.stop();
    src = ac.createBufferSource(); src.buffer = buf;
    const an = ac.createAnalyser(); an.fftSize = 256; src.connect(an).connect(ac.destination);
    const d = new Uint8Array(an.fftSize);
    meter = setInterval(() => { an.getByteTimeDomainData(d); let m = 0; for (const x of d) m = Math.max(m, Math.abs(x - 128)); el?.style.setProperty('--v', (m / 128).toFixed(2)); }, 60);
    const node = src;
    await new Promise((done) => { node.onended = done; node.start(); });
    if (src === node) this.stop();
    el?.style.setProperty('--v', 0);
  },
  tone(f, at, len, type = 'sine', vol = 0.16) {
    if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + at;
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(vol, s + 0.01); g.gain.exponentialRampToValueAtTime(0.0008, s + len);
    o.connect(g).connect(ac.destination); o.start(s); o.stop(s + len);
  },
  ring() { [0, 0.18, 0.36, 0.72, 0.9, 1.08].forEach((a, i) => this.tone([784, 988, 1175][i % 3], a, 0.3, 'triangle')); navigator.vibrate?.([300, 150, 300]); },
  beep() { [0, 0.25, 0.5].forEach((a) => this.tone(480, a, 0.18)); },
  stamp(ok) { this.tone(90, 0.35, 0.3, 'square', 0.3); (ok ? [523, 659, 784] : [330, 262, 196]).forEach((f, i) => this.tone(f, 0.5 + i * 0.11, 0.35, 'triangle')); navigator.vibrate?.(ok ? 60 : [120, 60, 220]); },
};

/* ---------- screens ---------- */
const RAY = '<div class="rays"><i></i></div>';
function show(html, { cls = '', bg, ray } = {}) {
  live++; sound.stop();
  document.documentElement.lang = lang;
  app.innerHTML = `<section class="scr ${cls}" style="${bg ? `--bg:${bg};` : ''}${ray ? `--ray:${ray}` : ''}">${RAY}${html}</section>`;
  return app.firstElementChild;
}
const on = (el, sel, fn) => el.querySelectorAll(sel).forEach((n) => n.addEventListener('click', () => fn(n)));
const later = (ms, fn) => { const mine = live; setTimeout(() => mine === live && fn(), ms); };
const langChip = () => `<button class="chip" data-lang>${lang === 'hi' ? 'English' : 'हिंदी'}</button>`;
const swap = (el, again) => on(el, '[data-lang]', () => { lang = lang === 'hi' ? 'en' : 'hi'; store.set('lang', lang); again(); });
const kinName = (id) => { const k = KIN.find((x) => x[0] === id); return k ? k[lang === 'hi' ? 1 : 2] : id; };

function home() {
  const title = invite.from ? (lang === 'hi' ? `${esc(kinName(query.get('t')) || '')}, ${esc(invite.from)} ने नकली ठग भेजा है। पकड़ो!` : `${esc(kinName(query.get('t')) || '')}, ${esc(invite.from)} sent you a fake thug. Catch him!`) : t('line');
  const fam = store.get('family', {});
  const el = show(`<div class="top">${langChip()}${Object.keys(fam).length ? `<button class="chip" data-wall>${t('wall')}</button>` : ''}</div>
    <div class="art shake">${label('main', 'नकली ठग', 'Nakli Thag', { big: true })}</div>
    <p class="line">${title}</p>
    <div class="stack"><button class="btn g" data-go>${ic.pick}${t('start')}</button>${invite.from ? '' : `<button class="btn w" data-send>${ic.send}${t('family')}</button>`}</div>`);
  swap(el, home);
  on(el, '[data-go]', () => { sound.wake(); 
    if (Object.keys(results).length) order = order.map((i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); // a second go is shuffled
    results = {}; store.set('results', results); ring(order[0]); });
  on(el, '[data-send]', send);
  on(el, '[data-wall]', wall);
}

const field = { voice: ['#ffc21a', '#ffd65a'], video: ['#8fd0b4', '#b2e2cc'] };
const dots = (i) => `<div class="dots" aria-hidden="true">${order.map((_, j) => `<b class="${j <= order.indexOf(i) ? 'on' : ''}"></b>`).join('')}</div>`;

function ring(i) {
  const d = drills[i], [bg, ray] = field[d.kind];
  const el = show(`<div class="top">${dots(i)}${langChip()}</div>
    <div class="who"><p>${t(d.kind === 'video' ? 'video' : 'ringing')}</p><h2>${tx(d.from)}</h2></div>
    <div class="shape">${silhouette()}</div>
    <div class="pair"><div><button class="round r" data-no aria-label="${t('cut')}">${ic.cut}</button>${t('cut')}</div><div><button class="round g" data-yes aria-label="${t('pick')}">${ic.pick}</button>${t('pick')}</div></div>`, { cls: 'ringing', bg, ray });
  swap(el, () => ring(i));
  const loop = () => { sound.ring(); later(2400, loop); };
  loop();
  on(el, '[data-yes]', () => call(i));
  on(el, '[data-no]', () => { sound.beep(); show('<span></span>', { bg, ray }); later(1300, () => ring(i)); }); // he always calls back
}

function call(i) {
  sound.wake();
  const d = drills[i], [bg, ray] = field[d.kind], t0 = Date.now();
  const el = show(`<div class="who"><h2>${tx(d.from)}</h2><p data-time>0:00</p></div>
    <div class="shape">${d.kind === 'video' ? `<span class="rec">LIVE</span>${figure(d.id)}` : silhouette()}</div>
    <div class="say" aria-live="polite"></div><div class="reps"></div>
    <div class="cutw"><button class="round r" data-cut aria-label="${t('cut')}">${ic.cut}</button>${t('cut')}</div>`, { cls: d.kind, bg, ray });
  const mine = live, say = el.querySelector('.say'), reps = el.querySelector('.reps'), shape = el.querySelector('.shape');
  const tick = setInterval(() => { if (mine !== live) return clearInterval(tick); const s = Math.floor((Date.now() - t0) / 1000); el.querySelector('[data-time]').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 500);
  const cut = () => { sound.stop(); sound.beep(); end(i, d.real ? 'm' : 'c'); };
  on(el, '[data-cut]', cut);

  let step = 0;
  async function node(n) {
    const me = ++step, it = d.nodes[n];
    say.textContent = tx(it); reps.innerHTML = ''; el.querySelector('.sheet')?.remove();
    const voice = sound.play(clip(d, n, who), shape).catch(() => new Promise((r) => setTimeout(r, 2500))); // no sound: the words still play
    later(1500, () => {
      if (me !== step) return;
      reps.innerHTML = it.replies.map((r, j) => `<button data-r="${j}">${tx(r)}</button>`).join('');
      on(reps, '[data-r]', (b) => { const to = it.replies[b.dataset.r].to; if (to === 'FELL') end(i, 'f'); else node(to); });
    });
    await voice;
    if (mine !== live || me !== step) return;
    if (it.sheet) sheet(it, n);
    else if (d.real && !it.replies.length) later(700, () => me === step && end(i, 'k'));
  }
  function sheet(it) {
    const s = document.createElement('div'); s.className = 'sheet';
    const extra = it.replies.map((r, j) => `<button class="quiet" data-q="${j}">${tx(r)}</button>`).join('');
    const cutB = `<div class="cutw"><button class="round r" data-cut2 aria-label="${t('cut')}">${ic.cut}</button>${t('cut')}</div>`;
    s.innerHTML = it.sheet === 'sms'
      ? `<div class="sms"><p>${t('sms')}</p><b>482 913</b></div><button class="go" data-bad>${t('read')}</button>${extra}${cutB}`
      : it.sheet === 'install'
      ? `<span class="app-i">${ic.bolt}</span><h3>Bijli Help</h3><p>${t('share')}</p><button class="go" data-bad>${t('install')}</button>${extra}${cutB}`
      : `<p>${t('paying')}</p><h3>₹5,000 → Raju</h3><div class="pin"><i></i><i></i><i></i><i></i></div><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((k) => `<button data-bad>${k}</button>`).join('')}</div>${extra}${cutB}`;
    el.append(s);
    on(s, '[data-bad]', () => end(i, 'f')); // the first key ends it: no digit is read or kept
    on(s, '[data-cut2]', cut);
    on(s, '[data-q]', (b) => node(it.replies[b.dataset.q].to));
  }
  node('a');
}

const field2 = { c: ['#0c7a57', '#13916a'], k: ['#1f86c9', '#3b9cda'], f: ['#dc3522', '#f0532f'], m: ['#1f86c9', '#3b9cda'] };
function end(i, r) {
  const d = drills[i], at = order.indexOf(i), last = at === order.length - 1;
  results[d.id] = r; store.set('results', results);
  const el = show(`<div class="top">${dots(i)}<button class="chip" data-shelf aria-label="${t('shelf')}">${ic.box}</button></div><div class="art">${label(d.id, d.name.hi, d.name.en)}<div class="stamp"><span class="${r}">${t(r)}</span></div></div>
    <p class="card">${tx(d.tell)}</p>
    <div class="stack">${r === 'f' ? `<a class="btn w" href="tel:1930">${ic.pick}${t('helpline')}</a>` : ''}<button class="btn" data-next>${t(last ? 'shelf' : 'next')}</button></div>`, { cls: 'reveal', bg: field2[r][0], ray: field2[r][1] });
  sound.stamp(r === 'c' || r === 'k');
  on(el, '[data-shelf]', shelf);
  on(el, '[data-next]', () => (last ? shelf() : ring(order[at + 1])));
}

const code = () => drills.map((d) => results[d.id] || 'n').join('');
const wa = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`;
function shelf() {
  const thugs = drills.filter((d) => !d.real), got = thugs.filter((d) => results[d.id] === 'c').length;
  const back = `${location.origin}/#n=${encodeURIComponent(query.get('t') || '')}&r=${code()}`;
  const el = show(`<div class="top">${langChip()}<button class="chip" data-again>${t('again')}</button></div>
    <h2 class="score">${got}/${thugs.length} ${t('caught')}</h2>
    <div class="shelf">${drills.map((d, i) => `<button data-i="${i}" class="${results[d.id] ? '' : 'none'}" aria-label="${d.name.en}">${label(d.id, d.name.hi, d.name.en)}${results[d.id] ? `<span class="mark ${results[d.id]}">${mark[results[d.id]]}</span>` : ''}</button>`).join('')}</div>
    <div class="stack">${invite.from ? `<a class="btn" target="_blank" rel="noopener" href="${esc(wa(`${got}/${thugs.length} ठग पकड़े! ${back}`))}">${ic.send}${lang === 'hi' ? `${esc(invite.from)} ${t('tell')}` : `${t('tell')} ${esc(invite.from)}`}</a>` : `<button class="btn" data-send>${ic.send}${t('family')}</button>`}</div>`);
  swap(el, shelf);
  on(el, '[data-i]', (b) => ring(+b.dataset.i));
  on(el, '[data-again]', home);
  on(el, '[data-send]', send);
}

function send() {
  let to = 'papa';
  const el = show(`<div class="top"><button class="chip" data-back>${t('back')}</button></div>
    <div class="stack mid"><h2 class="score">${t('whom')}</h2>
    <div class="names">${KIN.map((k) => `<button data-k="${k[0]}" aria-pressed="${k[0] === to}">${k[lang === 'hi' ? 1 : 2]}</button>`).join('')}</div>
    <input maxlength="20" autocomplete="given-name" aria-label="${t('me')}" placeholder="${t('me')}"></div>
    <a class="btn g" target="_blank" rel="noopener">${ic.send}${t('send')}</a>`, { bg: '#ffc21a', ray: '#ffd65a' });
  const box = el.querySelector('input'), go = el.querySelector('a.btn');
  box.value = store.get('me', '');
  const link = () => {
    const me = clean(box.value); store.set('me', me);
    const k = KIN.find((x) => x[0] === to);
    go.href = wa(`${k[1]}, एक नकली ठग आपको कॉल करेगा। पकड़ के दिखाओ!\n${location.origin}/#t=${to}&f=${encodeURIComponent(me || 'घर')}`);
  };
  link(); box.addEventListener('input', link);
  on(el, '[data-k]', (b) => { to = b.dataset.k; el.querySelectorAll('[data-k]').forEach((n) => n.setAttribute('aria-pressed', n === b)); link(); });
  on(el, '[data-back]', home);
}

function wall() {
  const fam = store.get('family', {});
  const el = show(`<div class="top"><button class="chip" data-back>${t('back')}</button></div><h2 class="score">${t('wall')}</h2>
    <ul class="fam">${Object.entries(fam).map(([n, r]) => `<li><span class="sign">${esc(kinName(n))}</span><span class="bits">${[...r].map((x) => `<i class="${x}">${mark[x] || ''}</i>`).join('')}</span></li>`).join('')}</ul>
    <button class="btn" data-send>${ic.send}${t('family')}</button>`, { bg: '#1f86c9', ray: '#3b9cda' });
  on(el, '[data-back]', home); on(el, '[data-send]', send);
}

/* ---------- start ---------- */
function open() {
  const h = new URLSearchParams(location.hash.slice(1)), r = h.get('r') || '', n = clean(h.get('n'));
  if (/^[ckfmn]{9}$/.test(r) && n) { store.set('family', { ...store.get('family', {}), [n]: r }); return wall(); }
  home();
}
document.querySelector('#side').innerHTML = `${RAY}<h1>नकली ठग</h1><p>A fake thug calls your family, so the real one fails.</p><div class="qr"><img src="qr.svg" alt=""></div>`;
addEventListener('hashchange', () => location.reload());
navigator.serviceWorker?.register('sw.js').catch(() => {});
open();
