import { PIECES, HE, EN } from './data.js';
import PREVIEW from './previews.js';

const $ = id => document.getElementById(id), all = q => [...document.querySelectorAll(q)];
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} } };
const euro = n => '€' + n.toLocaleString('en-US');
let seenIntro = false; try { seenIntro = !!sessionStorage.getItem('orlavanti.intro'); sessionStorage.setItem('orlavanti.intro', 1) } catch {}
if (seenIntro || location.hash) document.documentElement.classList.add('quick');   // the opening plays once a visit
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const piece = id => PIECES.find(p => p.id === id);

// ---- language ----------------------------------------------------------
all('[data-t]').forEach(e => EN[e.dataset.t] ??= e.textContent);
let lang = store.get('ring.lang', /^(he|iw)/i.test(navigator.language) ? 'he' : 'en');
const t = k => (lang === 'he' ? HE : EN)[k] ?? EN[k];
function setLang(l) {
  lang = l; store.set('ring.lang', l);
  const r = document.documentElement; r.lang = l; r.dir = l === 'he' ? 'rtl' : 'ltr'; document.title = t('title');
  all('[data-t]').forEach(e => e.textContent = t(e.dataset.t));
  all('[data-l]').forEach(e => e.setAttribute('aria-label', t(e.dataset.l)));
  all('[data-a]').forEach(e => e.alt = t(e.dataset.a));
  all('[data-c]').forEach(e => e.setAttribute('aria-label', t(e.dataset.c)));
  all('[data-p]').forEach(e => e.placeholder = t(e.dataset.p));
  $('lang').textContent = l === 'he' ? 'English' : 'עברית'; $('lang').lang = l === 'he' ? 'en' : 'he';
  $('visitMsg').textContent = $('newsMsg').textContent = '';
  grids(); drawBag(); tick(); bar(0); words(); setAbout(about); all('.err').forEach(e => e.textContent = '');
}
$('lang').onclick = () => setLang(lang === 'he' ? 'en' : 'he');

// ---- collection --------------------------------------------------------
// A photo holds its place with a tiny blurred preview and a slow sweep of light, then fades in once decoded.
const photo = (k, sizes, lazy = true) => `<span class="ph" style="--pv:url(${PREVIEW[k]})"><img src="img/${k}.webp" srcset="img/${k}-s.webp 560w, img/${k}.webp 1000w" sizes="${sizes}" alt="" ${lazy ? 'loading="lazy"' : ''} decoding="async"></span>`;
const thumb = k => `<span class="ph" style="--pv:url(${PREVIEW[k]})"><img src="img/${k}-s.webp" alt="" decoding="async"></span>`;
const ready = async e => { const box = e.closest('.ph'); if (!box) return; try { await e.decode() } catch {} box.classList.add('in') };
document.addEventListener('load', e => e.target.nodeName === 'IMG' && ready(e.target), true);
document.addEventListener('error', e => {   // one quiet retry; after that the preview stays, without the sweep
  const i = e.target; if (i.nodeName !== 'IMG' || !i.closest('.ph')) return;
  if (i.dataset.again) return i.closest('.ph').classList.add('off');
  i.dataset.again = 1; const src = i.src; setTimeout(() => { i.removeAttribute('srcset'); i.src = src + '?again' }, 1500);
}, true);
all('.ph[data-q]').forEach(e => e.style.setProperty('--pv', `url(${PREVIEW[e.dataset.q]})`));
all('.ph img').forEach(i => i.complete && i.naturalWidth && ready(i));
const CARD = '(max-width:820px) 100vw, 34vw', LEAD = '96vw', SHEET = '(max-width:820px) 100vw, 560px';
const media = (p, sizes = CARD, lazy = true) => photo(p.img, sizes, lazy) + (p.vid ? `<video muted loop playsinline preload="none" src="${p.vid}" aria-hidden="true"></video>` : '');
const card = p => `<button class="card" data-open="${p.id}"><div class="pic">${media(p, p.id === 'arco' ? LEAD : CARD)}</div><strong><bdi>${p.name}</bdi></strong><span>${p[lang].line}</span><span><bdi>${euro(p.price)}</bdi></span></button>`;
const watchVideos = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => {
  if (!on) return v.pause();
  v.playbackRate = v.closest(".pic") ? 1.3 : 1; v.play().then(() => v.classList.add('go')).catch(() => {});
}), { threshold: .35 });
const live = root => { if (!calm) root.querySelectorAll('video').forEach(v => watchVideos.observe(v)) };
function grids() {
  $('gW').innerHTML = PIECES.filter(p => p.kind === 'watch').map(card).join('');
  $('gJ').innerHTML = PIECES.filter(p => p.kind === 'jewel').map(card).join('');
  live($('gW')); live($('gJ'));
}

// ---- one piece ---------------------------------------------------------
let current;
// The tapped photo grows into the piece's own photo.
function morph(from, show) {
  const img = from?.querySelector('.pic');
  if (!img || !document.startViewTransition || calm) return show();
  img.style.viewTransitionName = 'piece';
  const tr = document.startViewTransition(() => { img.style.viewTransitionName = ''; $('pPic').style.viewTransitionName = 'piece'; show() });
  tr.finished.finally(() => $('pPic').style.viewTransitionName = '');
}
const ring = p => p.en.opt[0] === 'Ring size';
function openPiece(id) {
  const p = current = piece(id), d = p[lang], n = 1 + p.more.length;
  $('pPic').innerHTML = `<div class="gal" tabindex="0"><div class="shot">${media(p, SHEET, false)}</div>${p.more.map(m => `<div class="shot">${photo(m, SHEET, false)}</div>`).join('')}</div>
    <button class="step pv" data-g="-1" aria-label="${t('prevP')}">‹</button><button class="step nx" data-g="1" aria-label="${t('nextP')}">›</button><p class="dots" aria-hidden="true">${'<i></i>'.repeat(n)}</p>`;
  live($('pPic')); const g = $('pPic').firstElementChild, dots = [...$('pPic').querySelectorAll('.dots i')];
  const mark = () => { const at = Math.round(Math.abs(g.scrollLeft) / g.clientWidth) || 0; dots.forEach((e, i) => e.classList.toggle('on', i === at)); g.dataset.at = at };
  g.onscroll = mark; mark();
  $('pName').textContent = p.name; $('pPrice').textContent = euro(p.price); $('pText').textContent = d.text;
  $('pSpec').innerHTML = d.spec.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  // sizes start empty, so nobody orders the first one by accident; other options have a safe default
  const must = /size/i.test(p.en.opt[0]);
  $('pOpt').innerHTML = `<legend>${d.opt[0]}</legend>` + d.opt[1].map((o, i) => `<label class="pick"><input type="radio" name="opt" id="opt${i}" value="${i}" ${!must && !i ? 'checked' : ''}><span>${o}</span></label>`).join('');
  $('guide').hidden = !ring(p); $('guide').open = false;
  if (ring(p)) $('gRows').innerHTML = d.opt[1].map(o => `<tr><td>${o}</td><td>${(o / Math.PI).toFixed(1)} ${t('mm')}</td></tr>`).join('');
  buyLabel(); $('piece').open || $('piece').showModal(); $('piece').querySelector('.sheet').scrollTop = 0;
}
const chosen = () => $('pOpt').querySelector(':checked');
function buyLabel() { $('pAdd').innerHTML = chosen() ? `<span>${t('add')}</span><span>${euro(current.price)}</span>` : `<span>${t('pick')}</span>`; $('pAdd').classList.toggle('wait', !chosen()) }
const slide = i => { const g = $('pPic').firstElementChild, e = g.children[i]; e && g.scrollTo({ left: (document.dir === 'rtl' ? -1 : 1) * i * g.clientWidth, behavior: calm ? 'auto' : 'smooth' }) };
$('pOpt').onchange = e => { buyLabel(); if (current.id === 'aperta') slide(e.target.value === '1' ? 1 : 0) };
$('pPic').onclick = e => {
  const b = e.target.closest('[data-g]'), g = $('pPic').firstElementChild;
  if (b) return slide((+g.dataset.at + +b.dataset.g + g.children.length) % g.children.length);
  const s = e.target.closest('.shot'); if (!s) return;   // tap to look closer, tap again to step back
  const r = s.getBoundingClientRect(); s.style.setProperty('--x', (e.clientX - r.left) / r.width * 100 + '%'); s.style.setProperty('--y', (e.clientY - r.top) / r.height * 100 + '%'); s.classList.toggle('zoom');
};
$('pPic').onpointermove = e => { const s = e.pointerType === 'mouse' && e.target.closest('.zoom'); if (s) { const r = s.getBoundingClientRect(); s.style.setProperty('--x', (e.clientX - r.left) / r.width * 100 + '%'); s.style.setProperty('--y', (e.clientY - r.top) / r.height * 100 + '%') } };
$('pPic').onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); slide(+$('pPic').firstElementChild.dataset.at + d * (document.dir === 'rtl' ? -1 : 1)) } };

// Each piece has its own address, so it can be shared and Back closes it.
let from = null, pushed = false;
const here = () => piece(location.hash.slice(1));
function visit(id, card) { from = card; pushed = true; if (here()?.id === id) route(); else location.hash = id }
function route() {
  const p = here();
  if (p) { const f = from; from = null; morph(f, () => openPiece(p.id)) } else if ($('piece').open) $('piece').close();
}
addEventListener('hashchange', route);

// ---- bag ---------------------------------------------------------------
let bag = store.get('ring.bag', []).filter(b => piece(b.id));
function drawBag(note = '') {
  store.set('ring.bag', bag);
  const n = bag.reduce((s, b) => s + b.n, 0); $('count').textContent = n; $('count').hidden = !n;
  $('items').innerHTML = bag.length ? bag.map((b, i) => { const p = piece(b.id), [k, os] = p[lang].opt;
    return `<li><div class="th">${thumb(b.id === 'aperta' && b.o === 1 ? 'stone' : p.img)}</div><div><strong>${p.name}</strong><small>${k}: ${os[b.o]}</small><small>${euro(p.price)}</small><div class="qty"><button data-q="${i},-1" aria-label="${t('less')}">−</button><b>${b.n}</b><button data-q="${i},1" aria-label="${t('more')}">+</button><button class="rm" data-q="${i},0">${t('remove')}</button></div></div></li>` }).join('') : `<li style="display:block">${t('empty')}</li>`;
  $('sum').innerHTML = bag.length ? `<div><span>${t('total')}</span><span>${euro(bag.reduce((s, b) => s + b.n * piece(b.id).price, 0))}</span></div><button class="btn" id="pay">${t('pay')}</button><p class="msg" role="status">${note}</p>` : '';
}
$('pAdd').onclick = () => {
  if (!chosen()) { $('pOpt').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); $('pOpt').classList.remove('nudge'); void $('pOpt').offsetWidth; $('pOpt').classList.add('nudge'); return }
  const o = +chosen().value, had = bag.find(b => b.id === current.id && b.o === o);
  had ? had.n++ : bag.push({ id: current.id, o, n: 1 });
  drawBag(); $('piece').close(); $('bag').showModal();
};
$('bagBtn').onclick = () => { drawBag(); $('bag').showModal() };

document.addEventListener('click', e => {
  const o = e.target.closest('[data-open]'), q = e.target.closest('[data-q]');
  const gift = e.target.closest('[data-gift]')?.dataset.gift;
  if (gift) {
    $('giftH').textContent = t(gift === 'small' ? 'gS' : 'gB');
    $('giftList').innerHTML = PIECES.filter(p => (p.price < 3000) === (gift === 'small')).map(card).join('');
    live($('giftList')); $('gift').showModal();
  }
  if (o) { $('gift').open && $('gift').close(); visit(o.dataset.open, o) }
  if (q) { const [i, d] = q.dataset.q.split(',').map(Number); d ? bag[i].n += d : bag[i].n = 0; bag = bag.filter(b => b.n > 0); drawBag() }
  if (e.target.id === 'pay') drawBag(t('demoPay'));
  if (e.target.closest('[data-close]') || e.target.nodeName === 'DIALOG') e.target.closest('dialog').close();
  if (e.target.closest('header nav a')) menu(false);
});
$('piece').addEventListener('close', () => {
  $('pPic').innerHTML = ''; if (!here()) return;
  if (pushed) history.back(); else try { history.replaceState(null, '', location.pathname + location.search) } catch {}
  pushed = false;
});
let about = '';
function setAbout(id) { about = id; $('about').hidden = !id; $('about').firstElementChild.textContent = id ? `${t('about')} ${piece(id).name}` : '' }
$('aboutX').onclick = () => setAbout('');
$('pTry').onclick = () => { setAbout(current.id); $('piece').close(); setTimeout(() => $('appointment').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }), 120) };

// ---- header ------------------------------------------------------------
const head = document.querySelector('header');
const menu = on => { document.documentElement.style.setProperty('--h', head.getBoundingClientRect().bottom + 'px'); head.classList.toggle('open', on); $('menuBtn').setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : '' };
$('menuBtn').onclick = () => menu(!head.classList.contains('open'));
addEventListener('keydown', e => e.key === 'Escape' && menu(false));
new IntersectionObserver(([x]) => head.classList.toggle('on', !x.isIntersecting), { rootMargin: '-36% 0px 0px' }).observe(document.querySelector('.hero'));

// ---- the live dial: CSS turns the hands, this only sets where they start
function tick() {
  const d = new Date(), s = d.getHours() % 12 * 3600 + d.getMinutes() * 60 + d.getSeconds() + d.getMilliseconds() / 1000;
  all('.hand').forEach(h => h.style.setProperty('--w', -s + 's'));
  $('clock').textContent = d.toLocaleTimeString(lang === 'he' ? 'he-IL' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
  clearTimeout(tick.t); tick.t = setTimeout(tick, 60000 - d.getSeconds() * 1000 - d.getMilliseconds() + 20);
}
document.addEventListener('visibilitychange', () => document.hidden || tick());

// ---- forms: connect these two handlers to your backend or booking tool --
const mailOk = e => e.value.trim() && e.checkValidity();
const day = new Date(); day.setDate(day.getDate() + 1);
$('date').min = [day.getFullYear(), String(day.getMonth() + 1).padStart(2, '0'), String(day.getDate()).padStart(2, '0')].join('-');
const RULES = { date: [e => e.value && e.checkValidity(), 'eDate'], name: [e => e.value.trim(), 'eName'], email: [mailOk, 'eMail'] };
function check(id) { const [ok, msg] = RULES[id], good = !!ok($(id)); $(id + 'E').textContent = good ? '' : t(msg); $(id).setAttribute('aria-invalid', !good); return good }
Object.keys(RULES).forEach(id => $(id).addEventListener('input', () => $(id + 'E').textContent && check(id)));
$('visit').onsubmit = e => { e.preventDefault(); const bad = Object.keys(RULES).filter(id => !check(id)); $('visitMsg').textContent = bad.length ? '' : t('demo'); if (bad.length) $(bad[0]).focus() };
$('news').onsubmit = e => { e.preventDefault(); $('newsMsg').textContent = mailOk($('nmail')) ? t('demo') : t('needMail') };

// ---- announcement bar ---------------------------------------------------
let at = 0;
function bar(step) {
  const m = t('bar'); at = (at + step + m.length) % m.length; const p = $('barT');
  p.textContent = m[at];
  if (step && !calm) p.animate([{ opacity: 0, translate: `${step * 18}px 0` }, { opacity: 1, translate: '0 0' }], { duration: 500, easing: 'cubic-bezier(.2,.7,.1,1)' });
  clearTimeout(bar.t); if (!calm) bar.t = setTimeout(() => bar(1), 5200);
}
$('barP').onclick = () => bar(-1); $('barN').onclick = () => bar(1);

// ---- the statement inks in word by word ----------------------------------
const say = document.querySelector('.say');
function words() { say.innerHTML = say.textContent.split(' ').map(w => `<span>${w}</span>`).join(' '); paint() }

// ---- everything tied to scroll runs in one frame loop --------------------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const story = $('story'), steps = [...story.querySelectorAll('.steps>div')], cv = $('orbit'), cx = cv.getContext('2d');
const FRAMES = 157, KEEP = 12, blobs = [], maps = new Map(), busy = new Set();
let ease = 0, last = 0, drawn = '', got = 0;
// Frames stay compressed; only the ones around the current position are decoded, off the main thread.
function warm(at) {
  for (const i of maps.keys()) if (Math.abs(i - at) > KEEP + 4) { maps.get(i).close(); maps.delete(i) }
  for (let k = 0; k <= KEEP; k++) for (const i of k ? [at + k, at - k] : [at]) if (blobs[i] && !maps.has(i) && !busy.has(i) && busy.size < 6) {
    busy.add(i); createImageBitmap(blobs[i]).then(m => { maps.set(i, m); paint() }).catch(() => {}).finally(() => busy.delete(i));
  }
}
const near = i => { for (let k = 0; k < FRAMES; k++) { if (maps.has(i - k)) return i - k; if (maps.has(i + k)) return i + k } return -1 };
function draw(x) {   // mixes the two frames on either side of the exact position, so there are no steps
  const a = Math.floor(x), b = Math.min(FRAMES - 1, a + 1), f = x - a; warm(Math.round(x));
  const both = maps.has(a) && maps.has(b), i = both ? a : near(Math.round(x)); if (i < 0) return;
  const id = both ? a + ':' + f.toFixed(2) : 'n' + i; if (id === drawn) return; drawn = id;
  cx.globalAlpha = 1; cx.drawImage(maps.get(i), 0, 0, cv.width, cv.height);
  if (both && f > .02) { cx.globalAlpha = f; cx.drawImage(maps.get(b), 0, 0, cv.width, cv.height) }
  story.classList.add('on');
}
async function load() {   // coarse frames first, so scrolling works before the rest arrive
  for (let n = 0; n < 5; n++) try {
    for (const [i, data] of await (await fetch(`img/orbit-${n}.json`)).json()) { blobs[i] = new Blob([Uint8Array.from(atob(data), c => c.charCodeAt(0))], { type: 'image/webp' }); got++ }
    drawn = ''; paint();
  } catch {}
}
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { load(); o.disconnect() } }, { rootMargin: '2200px' }).observe(story);

let queued = false;
function paint() { if (!queued) { queued = true; requestAnimationFrame(run) } }
function run(now) {
  queued = false; const H = innerHeight;
  const s = say.getBoundingClientRect(), n = say.children.length, k = calm ? 1 : clamp((H * .92 - s.top) / (H * .55 + s.height * .5));
  [...say.children].forEach((w, i) => w.style.opacity = .28 + .72 * clamp(k * (n + 6) - i, 0, 6) / 6);
  const b = story.getBoundingClientRect(), p = clamp(-b.top / (b.height - H));
  const dt = Math.min(64, now - last || 16); last = now;   // same glide on 60 and 120 Hz screens
  ease += (p - ease) * (calm ? 1 : 1 - Math.exp(-dt / 70)); if (Math.abs(p - ease) > .0004) paint(); else ease = p;
  if (b.top < H * 1.5 && b.bottom > -H * .5) draw(ease * (FRAMES - 1));
  const st = ease < .32 ? 0 : ease < .68 ? 1 : 2; steps.forEach((e, j) => { e.classList.toggle('now', j === st); e.inert = j !== st });
}
// the header steps aside while reading down, and returns on the way up
let lastY = 0;
addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - lastY) > 8) { head.classList.toggle('away', y > lastY && y > innerHeight && !head.classList.contains('open')); lastY = y } }, { passive: true });
head.addEventListener('focusin', () => head.classList.remove('away'));
// the film is shoppable: the caption follows the shot
const film = $('heroVid'), CUTS = [[0, 'arco'], [2.9, 'aperta'], [6.1, 'goccia'], [11.2, 'arco']];
let onScreen = 'arco';
film.addEventListener('timeupdate', () => { const id = CUTS.findLast(c => film.currentTime >= c[0])[1]; if (id !== onScreen) { onScreen = id; $('seenName').textContent = piece(id).name } });
$('seen').onclick = () => visit(onScreen, null);
addEventListener('scroll', paint, { passive: true }); addEventListener('resize', paint);

setLang(lang); paint(); if (here()) route();
if (!calm) {
  all('[data-v]').forEach(v => watchVideos.observe(v));
  const v = $('heroVid'); setTimeout(() => v.play().catch(() => addEventListener('pointerdown', () => v.play(), { once: true })), seenIntro ? 0 : 1000);   // the film starts as the iris opens
}
$('guide').addEventListener('toggle', () => $('guide').open && $('guide').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }));
