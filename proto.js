// The device frames. Each holds a working site, not a picture: it plays by itself, and "Try it" hands it to the visitor.
// Only frames that can be seen are loaded; the others are taken out, so a phone never runs more than two at once.
(() => {
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, wait = ms => new Promise(r => setTimeout(r, ms));
const all = [];

// How each one plays. on() is false once the frame is gone or in the visitor's hands.
const scroll = (first, top = 1800) => async (w, on) => {
  await wait(first); let y = w.scrollY, dir = 1, last = performance.now(), rest = 0;
  while (on()) {
    const now = await new Promise(requestAnimationFrame), dt = Math.min(50, now - last); last = now;
    if (rest > 0) { rest -= dt; continue; }
    const max = w.document.documentElement.scrollHeight - w.innerHeight; if (max < 8) { rest = 400; continue; }
    y += dir * dt * (dir > 0 ? .17 : 1.3); if (y >= max) { y = max; dir = -1; rest = 1600; } else if (y <= 0) { y = 0; dir = 1; rest = top; }
    w.scrollTo({ top: y, behavior: 'instant' });
  }
};
const PLAY = {
  mti: async (w, on) => { while (on()) { await wait(3400); if (on()) w.document.querySelector('.steps2 .btn:last-child')?.click(); } },
  health: scroll(8000, 8000), heroes: scroll(5000),
  math: async (w, on) => {                                    // plays the game and gets the answers right
    const B = () => [...w.document.querySelectorAll('button')];
    while (on()) {
      await wait(1500); if (!on()) return;
      const sum = [...w.document.querySelectorAll('div')].map(d => d.textContent).filter(t => t.length < 40).map(t => t.match(/(\d+)\s*([+−\-×*÷/])\s*(\d+)\s*=/)).find(Boolean);
      if (!sum) { (B().find(b => /start game|play again|try again/i.test(b.textContent)))?.click(); continue; }
      const a = +sum[1], b = +sum[3], r = { '+': a + b, '−': a - b, '-': a - b, '×': a * b, '*': a * b, '÷': a / b, '/': a / b }[sum[2]];
      B().find(x => x.innerText.trim().split(/\s+/).pop() === String(r) && /^\[\d\]/.test(x.innerText.trim()))?.click();
    }
  },
  art: async (w, on) => {                                     // shown in English here, without changing what a visitor chose on the real site
    const b = w.document.getElementById('language'), s = w.localStorage, was = Object.entries(s);
    if (w.document.documentElement.lang === 'ar') { b?.click(); for (const k of Object.keys(s)) if (!was.some(e => e[0] === k)) s.removeItem(k); for (const [k, v] of was) s.setItem(k, v); }
    await scroll(1500)(w, on);
  },
};

window.device = el => {
  let d = all.find(x => x.el === el); if (d) drop(d); else { d = { el }; all.push(d); }
  const { n, i, u } = el.dataset; el.classList.remove('held'); d.held = d.on = false;
  el.innerHTML = '<div class="bar"><i></i><i></i><i></i><span></span><button type="button"></button></div><div class="view"><img alt="" decoding="async"><button class="cover" type="button"></button></div>';
  d.bar = el.querySelector('.bar button'); d.view = el.querySelector('.view');
  el.querySelector('.bar span').textContent = el.dataset.p.startsWith('proto/') ? `${n} prototype` : u.replace(/^https:\/\//, '').replace(/\/$/, '');
  d.view.querySelector('img').src = `img/${i}.jpg`; d.view.querySelector('img').alt = `${n}, first screen`;
  const cover = d.view.querySelector('.cover'); cover.setAttribute('aria-label', `Try ${n} here`); cover.tabIndex = -1;
  d.bar.textContent = 'Try it'; d.bar.setAttribute('aria-label', `Try ${n} here`);
  d.bar.onclick = () => hold(d, !d.held); cover.onclick = () => hold(d, true);
};
function fit(d) {
  if (!d.f) return; const phone = innerWidth <= 760, vw = phone ? 390 : 1280, w = d.view.clientWidth, h = d.view.clientHeight, k = w / vw;
  d.f.style.width = vw + 'px'; d.f.style.height = Math.ceil(h / k) + 'px'; d.f.style.transform = `scale(${k})`;
}
function load(d) {
  if (d.f) return; const f = d.f = document.createElement('iframe'); f.title = d.el.dataset.n; f.allow = "autoplay 'none'"; f.inert = !d.held; f.src = d.el.dataset.p;   // no sound on its own, and it cannot take the keyboard
  f.onload = () => { if (d.f !== f) return; f.classList.add('ok'); play(d); };
  d.view.insertBefore(f, d.view.lastElementChild); fit(d);
}
function drop(d) { d.turn = (d.turn || 0) + 1; d.f?.remove(); d.f = null; }
function play(d) {
  const turn = d.turn = (d.turn || 0) + 1, f = d.f; if (calm || d.held || !f) return;
  try { f.contentWindow.document.body; } catch { return; }    // another address: it still works by hand, it only cannot play itself
  (PLAY[d.el.dataset.i] || scroll(2500))(f.contentWindow, () => d.turn === turn && d.f === f && !d.held).catch(() => {});
}
function hold(d, yes) {
  for (const x of all) if (yes && x !== d && x.held) hold(x, false);
  d.held = yes; d.el.classList.toggle('held', yes); d.bar.textContent = yes ? 'Done' : 'Try it'; d.bar.setAttribute('aria-label', yes ? `Leave ${d.el.dataset.n}` : `Try ${d.el.dataset.n} here`);
  if (yes) load(d); if (d.f) d.f.inert = !yes; if (!yes) play(d);
}
function look() {
  const bigs = [...document.querySelectorAll('.big')], more = document.getElementById('more');
  for (const d of all) {
    const r = d.view.getBoundingClientRect(), i = bigs.indexOf(d.el.closest('.big')), next = i < 0 ? null : bigs[i + 1] || more;
    const seen = !document.hidden && r.bottom > 40 && r.top < innerHeight - 40 && !(next && next.getBoundingClientRect().top < r.top + 60);
    if (seen) { d.away = 0; if (!d.f && !calm) load(d); } else if (d.f && !document.hidden) { d.away = (d.away || 0) + 1; if (d.held) hold(d, false); if (d.away > 6) drop(d); }
  }
}
document.querySelectorAll('.shot').forEach(window.device);
addEventListener('resize', () => all.forEach(fit)); setInterval(look, 350);
window.__frames = all;                                        // for tests
})();
