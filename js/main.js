import { PROJECTS, FOCUS, WORK_MENU, roleOf, PHOTOS, FILMS, PREVIEW } from './content.js';
import { openFilm } from './lightbox.js';
import { DotField, sampleText, sampleImage } from './dots.js';
import { initChrome, fullName } from './chrome.js';

const $ = (s, el = document) => el.querySelector(s);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TILE_ASPECT = 4 / 3;

const { nova } = initChrome();

// ───────── Work: a simple grid. Each tile shows a name over a very dark version of its photo;
// point at it and the dots gather into the photo itself.
const grid = $('#grid');
grid.innerHTML = PROJECTS.map((p, i) => `
  <a class="tile fade" href="case.html?p=${p.id}" data-p="${i}" data-d="${i % 4}">
    <span class="tile-media"><span class="tile-bg" aria-hidden="true"></span><img alt="" decoding="async"><span class="tile-name">${esc(p.name)}</span>${p.full ? `<span class="tile-full">${fullName(p.full)}</span>` : ''}</span>
    <span class="tile-line">${esc(roleOf(p))}</span>
  </a>`).join('');
const tiles = [...grid.querySelectorAll('.tile')];
const tileImgs = tiles.map((t) => t.querySelector('img'));

// a soft placeholder for projects whose photos haven't arrived yet (no words, so it never competes with the name)
function placeholderCover(i) {
  const W = 1200, H = 900;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  const spots = [[0.78, 0.3], [0.22, 0.72], [0.66, 0.7], [0.3, 0.28], [0.52, 0.5]];
  const [gx, gy] = spots[i % spots.length];
  const bg = c.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#23476D'); bg.addColorStop(0.55, '#101C39'); bg.addColorStop(1, '#070B16');
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  const glow = c.createRadialGradient(gx * W, gy * H, 0, gx * W, gy * H, W * 0.6);
  glow.addColorStop(0, 'rgba(117,158,196,.7)'); glow.addColorStop(1, 'rgba(117,158,196,0)');
  c.fillStyle = glow; c.fillRect(0, 0, W, H);
  return cv.toDataURL('image/jpeg', 0.85);
}
const coverOf = (p, i) => p.tile || p.img || placeholderCover(i);
// the dim picture behind each name, there from the start (and still there while the dots gather)
// each photo is dimmed by its own brightness, so a bright product shot and a dark stage end up in the same night tone
tiles.forEach((t, i) => {
  const src = coverOf(PROJECTS[i], i), bg = t.querySelector('.tile-bg');
  bg.style.backgroundImage = `url("${src}")`;
  const im = new Image();
  im.onload = () => {
    try {
      const c = document.createElement('canvas'); c.width = 24; c.height = 18;
      const x = c.getContext('2d'); x.drawImage(im, 0, 0, 24, 18);
      const d = x.getImageData(0, 0, 24, 18).data; let sum = 0;
      for (let k = 0; k < d.length; k += 4) sum += (0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2]) / 255;
      const mean = sum / (d.length / 4);
      t.style.setProperty('--dim', clamp(0.085 / Math.max(mean, 0.01), 0.12, 0.3).toFixed(3));
    } catch (_) { /* keep the default */ }
  };
  im.src = src;
});

// which tile is "on": the one under the pointer; on touch screens, the one in the middle of the screen
let active = -1;
const setActive = (i) => {
  if (i === active) return;
  active = i;
  tiles.forEach((t, k) => t.classList.toggle('on', k === i));
};
const canHover = matchMedia('(hover: hover)').matches;
tiles.forEach((t, i) => {
  let tm;
  t.addEventListener('mouseenter', () => { tm = setTimeout(() => setActive(i), 60); });
  t.addEventListener('mouseleave', () => { clearTimeout(tm); if (active === i) setActive(-1); });
  t.addEventListener('focus', () => setActive(i));
  t.addEventListener('blur', () => { if (active === i) setActive(-1); });
});
if (!canHover) {
  const pick = () => {
    const mid = innerHeight / 2;
    let best = -1, bd = innerHeight * 0.22;
    tiles.forEach((t, i) => { const r = t.querySelector('.tile-media').getBoundingClientRect(); const d = Math.abs(r.top + r.height / 2 - mid); if (d < bd) { bd = d; best = i; } });
    setActive(best);
  };
  addEventListener('scroll', pick, { passive: true });
  pick();
}

// ───────── Photo & Film preview: two photographs and one film still. Photos lead to the page; the film plays here.
const pfRow = $('#pfPreview');
if (pfRow) {
  const photos = PREVIEW.photos.map((slug) => PHOTOS.find((p) => p.src.endsWith(`/${slug}.jpg`))).filter(Boolean);
  const film = FILMS.find((f) => f.id === PREVIEW.film);
  pfRow.innerHTML = [
    ...photos.map((p, k) => `<a class="pfp-item fade" data-d="${k}" href="photo-film.html#photoTitle" style="--a:${(p.w / p.h).toFixed(4)}" aria-label="${esc(`Photograph, ${p.when} · ${p.place}. Open Photo & Film`)}"><img src="${esc(p.src.replace('/photos/', '/photos/thumbs/'))}" alt="" loading="lazy" decoding="async"></a>`),
    film && film.poster ? `<button class="pfp-item pfp-film fade" data-d="2" style="--a:${16 / 9}" aria-label="${esc(`Play ${film.title}`)}"><img src="${esc(film.poster)}" alt="" loading="lazy" decoding="async"><span class="tri" aria-hidden="true"></span></button>` : '',
  ].join('');
  pfRow.querySelector('.pfp-film')?.addEventListener('click', () => openFilm(film));
}

// ───────── Work filter: a small menu under the Work heading (All work, or one category), also set by Nova's
// "Show these projects" and by index.html?focus=…#work ─────────
const wf = $('#workFilter');
const caret = '<svg class="caret" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4"/></svg>';
wf.innerHTML = `
  <button class="wf-btn" type="button" aria-haspopup="true" aria-expanded="false"><span class="wf-label">All work</span>${caret}</button>
  <div class="wf-menu" role="menu" aria-label="Show work by category">${['', ...WORK_MENU].map((k) => `
    <button type="button" role="menuitemradio" aria-checked="${k ? 'false' : 'true'}" data-k="${k}"><span class="dd-name">${k ? esc(FOCUS[k].label) : 'All work'}</span>${k ? `<span class="dd-line">${esc(FOCUS[k].line)}</span>` : ''}</button>`).join('')}
  </div>`;
const wfBtn = wf.querySelector('.wf-btn');
const setWf = (v) => { wf.classList.toggle('open', v); wfBtn.setAttribute('aria-expanded', v); };
wfBtn.addEventListener('click', () => setWf(!wf.classList.contains('open')));
document.addEventListener('click', (e) => { if (!wf.contains(e.target)) setWf(false); });
wf.addEventListener('keydown', (e) => { if (e.key === 'Escape') { setWf(false); wfBtn.focus(); } });
function applyFocus(key) {
  const f = FOCUS[key];
  tiles.forEach((t, i) => { t.hidden = !!f && !f.ids.includes(PROJECTS[i].id); });
  wf.querySelector('.wf-label').textContent = f ? f.label : 'All work';
  wf.querySelectorAll('[data-k]').forEach((b) => b.setAttribute('aria-checked', String((b.dataset.k || null) === (f ? key : null))));
  if (tiles[active] && tiles[active].hidden) setActive(-1);
}
wf.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => {
  const k = b.dataset.k;
  history.pushState(null, '', k ? `${location.pathname}?focus=${encodeURIComponent(k)}#work` : `${location.pathname}#work`);
  applyFocus(k || null);
  setWf(false);
}));
const focusFromURL = () => new URLSearchParams(location.search).get('focus');
applyFocus(focusFromURL());
addEventListener('nova:focus', (e) => {
  history.pushState(null, '', `${location.pathname}?focus=${encodeURIComponent(e.detail)}#work`);
  applyFocus(e.detail);
  $('#work').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
});
addEventListener('popstate', () => applyFocus(focusFromURL()));

// ───────── Word-by-word reveal + fades ─────────
document.querySelectorAll('.rv').forEach((el) => {
  const parts = [];
  el.childNodes.forEach((n) => {
    if (n.nodeType === 3) n.data.split(/(\s+)/).forEach((t) => parts.push(t.trim() ? `<span class="w">${esc(t)}</span>` : t));
    else parts.push(`<span class="w">${n.outerHTML}</span>`);
  });
  el.innerHTML = parts.join('');
  el.querySelectorAll('.w').forEach((w, i) => (w.style.transitionDelay = `${i * 70}ms`));
});
const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    const d = +(e.target.dataset.d || 0);
    e.target.style.transitionDelay = e.target.classList.contains('fade') ? `${d * 120}ms` : '';
    e.target.classList.add('in');
    io.unobserve(e.target);
  }
}, { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.rv, .fade').forEach((el) => { if (!el.closest('.hero')) io.observe(el); });

// hero lines appear quickly, so the role is readable within the first seconds
setTimeout(() => document.querySelectorAll('.hero .fade').forEach((el) => {
  el.style.transitionDelay = `${(+el.dataset.d || 0) * 140}ms`; el.classList.add('in');
}), reduced ? 0 : 2100);

// Nova waves when you reach the end
new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && nova.wave()), { threshold: 0.5 }).observe($('#contactHead'));

// ───────── Dots ─────────
async function startDots() {
  const field = new DotField($('#dots'), $('#gold'), { meteor: true, trails: true, horizon: $('#horizon') });
  try {
    await Promise.all([
      document.fonts.load('400 120px "Geist"'),
      document.fonts.load('300 120px "Geist"'),
      document.fonts.load('italic 400 120px "Instrument Serif"'),
    ]);
  } catch (_) { /* fall back to system fonts */ }
  await document.fonts.ready;

  const nameEl = $('#name'), contactEl = $('#contactHead');
  const textForms = [];
  const addText = (el, gate, max, extra = {}) => {
    const s = sampleText(el, max);
    const f = field.add({ el, ...s, gate, dotFade: 0.94, onReveal: (r) => (el.style.opacity = r.toFixed(3)), ...extra });
    if (f.sweep) f.pd = sweep(f);
    textForms.push([f, max]);
  };
  // the name gathers from left to right, as if written
  const sweep = (f) => {
    const d = new Float32Array(f.count);
    for (let q = 0; q < f.count; q++) d[q] = clamp(f.pts[q * 5] * 0.82 + Math.random() * 0.18, 0, 1);
    return d;
  };

  // hero: stars appear, a meteor lands as the period, then the stars gather into the name; scatters as you scroll away
  addText(nameEl, (r, H, t) => smooth(0.9, 3.5, t) * (1 - smooth(0.02, 0.34, scrollY / H)), Math.round(field.N * 0.6), { sweep: true, spread: 0.62 });

  // work tiles: one formation per tile. The tile you point at gathers; the one you leave lets go first.
  const weight = PROJECTS.map(() => 0);
  let lastT = null;
  const stepWeights = (t) => {
    if (t === lastT) return;
    const dt = lastT === null ? 0 : Math.min(0.5, t - lastT);
    lastT = t;
    let others = 0;
    weight.forEach((w, j) => { if (j !== active) others = Math.max(others, w); });
    weight.forEach((w, j) => {
      if (j === active) { if (others < 0.25) weight[j] = Math.min(1, w + dt / 0.42); }
      else weight[j] = Math.max(0, w - dt / 0.22);
    });
  };
  PROJECTS.forEach((p, i) => {
    const img = tileImgs[i], media = tiles[i].querySelector('.tile-media');
    const form = field.add({
      el: media, count: 0, pts: null, dotFade: 0.7, settle: 7, revealIn: 0.13,
      gate: (r, H, t) => {
        stepWeights(t);
        const vis = r.bottom > 0 && r.top < H ? 1 : 0;
        return vis * weight[i];
      },
      onReveal: (rv) => { img.style.opacity = rv.toFixed(3); },
    });
    const ready = () => Object.assign(form, sampleImage(img, TILE_ASPECT, Math.round(field.N * 0.75)));
    img.addEventListener('load', ready, { once: true });
    img.src = coverOf(p, i);
  });

  // closing line echoes the hero
  addText(contactEl, (r, H) => 1 - smooth(H * 0.12, H * 0.46, Math.abs(r.top + r.height / 2 - H * 0.5)), Math.round(field.N * 0.6));

  let lastW = innerWidth, to;
  addEventListener('resize', () => {
    field.resize();
    clearTimeout(to);
    to = setTimeout(() => {
      if (Math.abs(innerWidth - lastW) < 2) return;
      lastW = innerWidth;
      for (const [f, max] of textForms) { Object.assign(f, sampleText(f.el, max)); if (f.sweep) f.pd = sweep(f); }
    }, 180);
  });

  field.start();
}

if (!reduced) startDots();
else tileImgs.forEach((im, i) => { im.src = coverOf(PROJECTS[i], i); }); // CSS shows the photo on hover
