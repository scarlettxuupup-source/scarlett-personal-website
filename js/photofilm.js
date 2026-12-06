// Photo & Film page (films, student short films, two scrolling rows of photographs)
// and the Photography archive page (every photograph, newest first).
import { FILMS, PHOTOS } from './content.js';
import { openFilm, openPhotos } from './lightbox.js';
import { DotField } from './dots.js';
import { initChrome } from './chrome.js';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fill = (t) => esc(t).replace(/\[([^\]]+)\]/g, '<span class="todo">[$1]</span>');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const playable = (f) => f.youtube || f.vimeo || f.file;
const caption = (p) => `${p.when} · ${p.place}`;
const thumb = (src) => src.replace('/photos/', '/photos/thumbs/');
const TRI = '<span class="tri" aria-hidden="true"></span>'; // marks anything that is a video

initChrome({ home: 'index.html' });

// photographs open in the lightbox; the time-lapse opens as a film
const stills = PHOTOS.filter((p) => !p.video);
const openPhoto = (p) => {
  if (p.video) openFilm({ title: p.note || 'Time-lapse', role: p.note || 'Time-lapse', when: p.when, file: p.video, poster: p.src });
  else openPhotos(stills.map((s) => ({ src: s.src, title: caption(s) })), stills.indexOf(p));
};

// ───────── Films: one run of cards. Her own films first, then the student short films.
// Each film: the picture large on the left (it plays, with a triangle); on the right its title, one-line intro,
// roles, director (linked when we have it), camera notes and date.
const filmsEl = $('#films');
if (filmsEl) {
  const list = [...FILMS.filter((f) => f.kind === 'own'), ...FILMS.filter((f) => f.kind === 'crew')];
  const creditHTML = (f) => {
    if (f.kind !== 'crew' || !f.credit) return '';
    if (!f.creditUrl || !f.creditName || !f.credit.includes(f.creditName)) return `<span class="film-r">${esc(f.credit)}</span>`;
    const [before] = f.credit.split(f.creditName);
    return `<span class="film-r">${esc(before)}<a class="film-dir" href="${esc(f.creditUrl)}" target="_blank" rel="noopener" aria-label="${esc(f.creditName)} on ${esc(f.creditSite || 'LinkedIn')} (opens in a new tab)">${esc(f.creditName)}<span class="film-dir-i" aria-hidden="true">↗</span></a></span>`;
  };
  filmsEl.innerHTML = list.map((f, k) => {
    const act = playable(f) ? 'play' : f.stills ? 'stills' : '';
    const label = act === 'play' ? `Play ${f.title}` : act === 'stills' ? `View stills from ${f.title}` : '';
    const media = `${f.poster ? `<img src="${esc(f.poster)}" alt="" loading="lazy">` : ''}${act === 'play' ? TRI : ''}`;
    return `<div class="film fade" data-d="${k % 3}">
      ${act ? `<button class="film-media" data-film="${f.id}" aria-label="${esc(label)}">${media}</button>` : `<span class="film-media${f.poster ? '' : ' ph'}">${media}</span>`}
      <div class="film-body">
        <span class="film-t">${esc(f.title)}</span>
        ${f.line ? `<span class="film-l">${fill(f.line)}</span>` : ''}
        <span class="film-r film-role">${fill(f.role)}</span>
        ${creditHTML(f)}
        ${f.shot ? `<span class="film-s">${fill(f.shot)}</span>` : ''}
        <span class="film-d">${fill(f.when)}</span>
      </div>
    </div>`;
  }).join('');
  filmsEl.querySelectorAll('[data-film]').forEach((el) => {
    const f = FILMS.find((x) => x.id === el.dataset.film);
    if (playable(f)) el.addEventListener('click', () => openFilm(f));
    else if (f.stills) el.addEventListener('click', () => openPhotos(f.stills.map((src, k) => ({ src, title: `${f.title} · still ${k + 1}` })), 0));
  });
}

// ───────── Two rows of photographs drifting in opposite directions ─────────
const mqA = $('#mqA'), mqB = $('#mqB');
if (mqA) {
  const rowH = () => (innerWidth < 760 ? 150 : 230);
  const item = (p) => {
    const i = PHOTOS.indexOf(p);
    return `<button class="mq-item" data-i="${i}" style="--w:${(p.w / p.h).toFixed(4)}" aria-label="${esc(p.video ? `Play time-lapse, ${caption(p)}` : `Open photo, ${caption(p)}`)}">
      <span class="mq-img"><img src="${esc(thumb(p.src))}" alt="" loading="lazy" decoding="async">${p.video ? TRI : ''}</span>
      <span class="mq-t">${fill(caption(p))}</span>
    </button>`;
  };
  const rows = [PHOTOS.filter((_, i) => i % 2 === 0), PHOTOS.filter((_, i) => i % 2 === 1)];
  const lanes = [mqA, mqB].map((el, r) => {
    const html = rows[r].map(item).join('');
    // the row is laid out twice so the loop never shows a seam; the copy is hidden from keyboards and screen readers
    el.innerHTML = `<div class="mq-track">${html}<span class="mq-dup" aria-hidden="true" inert>${html}</span></div>`;
    el.querySelectorAll('.mq-item').forEach((b) => b.addEventListener('click', () => openPhoto(PHOTOS[+b.dataset.i])));
    const track = el.firstElementChild;
    const lane = { el, track, dir: r === 0 ? -1 : 1, x: 0, w: 0, hover: false };
    el.addEventListener('mouseenter', () => (lane.hover = true));
    el.addEventListener('mouseleave', () => (lane.hover = false));
    return lane;
  });
  const measure = () => {
    document.documentElement.style.setProperty('--mq-h', `${rowH()}px`);
    // one loop = the distance from the first photo to its copy, so the wrap lands exactly on the seam
    lanes.forEach((l) => { l.w = l.track.querySelector('.mq-dup .mq-item').offsetLeft - l.track.firstElementChild.offsetLeft; if (l.dir > 0 && l.x === 0) l.x = -l.w / 2; });
  };
  measure();
  addEventListener('resize', measure);

  if (!reduced) {
    // drift slowly on their own; scrolling the page pushes them along a little faster
    let last = 0, boost = 0, lastY = scrollY;
    addEventListener('scroll', () => { boost = Math.min(240, boost + Math.abs(scrollY - lastY) * 1.2); lastY = scrollY; }, { passive: true });
    const tick = (now) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      boost *= Math.pow(0.04, dt);
      for (const l of lanes) {
        if (!l.w) continue;
        const speed = (l.hover ? 0 : 22) + boost;
        l.x += l.dir * speed * dt;
        if (l.x <= -l.w) l.x += l.w;
        if (l.x > 0) l.x -= l.w;
        l.track.style.transform = `translate3d(${l.x.toFixed(2)}px, 0, 0)`;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  } else {
    lanes.forEach((l) => l.el.classList.add('static'));
  }
}

// ───────── Archive: every photograph, newest first ─────────
const archive = $('#archive');
if (archive) {
  const justify = (items, W, target, gap = 12) => {
    const rows = []; let row = [], sum = 0;
    for (const it of items) {
      row.push(it); sum += it.w / it.h;
      if (sum * target + gap * (row.length - 1) >= W) { rows.push([row, (W - gap * (row.length - 1)) / sum]); row = []; sum = 0; }
    }
    if (row.length) { const h = (W - gap * (row.length - 1)) / sum; rows.push([row, h <= target * 1.4 ? h : target]); }
    return rows;
  };
  const layout = () => {
    const W = archive.clientWidth, target = innerWidth < 760 ? 150 : 260;
    archive.innerHTML = justify(PHOTOS, W, target).map(([r, h]) => `<div class="jrow">${r.map((p) => `
      <button class="ph-item fade in" data-i="${PHOTOS.indexOf(p)}" style="width:${Math.floor((p.w / p.h) * h)}px" aria-label="${esc(p.video ? 'Play time-lapse' : 'Open photo')}, ${esc(caption(p))}">
        <span class="ph-img" style="height:${Math.floor(h)}px"><img src="${esc(thumb(p.src))}" alt="${esc(caption(p))}" loading="lazy">${p.video ? TRI : ''}</span>
        <span class="ph-t">${fill(caption(p))}</span>
      </button>`).join('')}</div>`).join('');
    archive.querySelectorAll('.ph-item').forEach((b) => b.addEventListener('click', () => openPhoto(PHOTOS[+b.dataset.i])));
  };
  let lastW = 0;
  new ResizeObserver(() => { if (Math.abs(archive.clientWidth - lastW) > 4) { lastW = archive.clientWidth; layout(); } }).observe(archive);
}

// ───────── Text reveal (same as the home page) ─────────
document.querySelectorAll('.rv').forEach((el) => {
  el.innerHTML = el.innerHTML.split(/(\s+)/).map((t) => (t.trim() ? `<span class="w">${t}</span>` : t)).join('');
  el.querySelectorAll('.w').forEach((w, i) => (w.style.transitionDelay = `${120 + i * 70}ms`));
});
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  e.target.style.transitionDelay = e.target.classList.contains('fade') ? `${(+e.target.dataset.d || 0) * 120}ms` : '';
  e.target.classList.add('in'); io.unobserve(e.target);
}), { rootMargin: '0px 0px -6% 0px' });
document.querySelectorAll('.rv, .fade').forEach((el) => io.observe(el));

// the same quiet, slowly turning sky as the rest of the site
if (!reduced) {
  const field = new DotField($('#dots'), $('#gold'));
  addEventListener('resize', () => field.resize());
  field.start();
}
