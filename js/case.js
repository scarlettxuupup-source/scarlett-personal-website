import { PROJECTS, FILMS } from './content.js';
import { DotField, sampleImage } from './dots.js';
import { initChrome } from './chrome.js';
import { openPhotos } from './lightbox.js';

initChrome({ home: 'index.html' });

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// text in [brackets] is a note to Scarlett: show it muted so it is easy to spot and replace
const fill = (s) => esc(s).replace(/\[([^\]]+)\]/g, '<span class="todo">[$1]</span>');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const id = new URLSearchParams(location.search).get('p') || PROJECTS[0].id;
const i = Math.max(0, PROJECTS.findIndex((p) => p.id === id));
const p = PROJECTS[i];
const next = PROJECTS[(i + 1) % PROJECTS.length];
document.title = `${p.title} — Scarlett Xu`;

const c = p.case || {
  meta: [['Role', p.role], ['Team', '[Team]'], ['When', p.year], ['What', p.line]],
  sections: [
    ['Background', '[What was the situation, and what was the brief or the problem?]'],
    ['My part', `${p.role}. [What exactly did you own?]`],
    ['Thinking', '[How you approached it: the key decision and why.]'],
    ['Outcome', p.facts.map(([k, v]) => `${k}: ${v}`).join(' · ')],
    ['Team', '[Who you worked with.]'],
    ['Reflection', '[One honest thing you learned.]'],
  ],
  media: [{ type: 'grid', items: ['Photo', 'Photo', 'Screen recording'] }],
};

// first piece of media after the 2nd section, the rest after the 4th (or wherever the sections run out)
c.media = c.media || [];
const last = c.sections.length - 1;
const slotA = Math.min(1, last), slotB = Math.min(3, last);

const mediaHTML = (m) => {
  if (m.type === 'image') return `<figure class="c-fig fade"><img src="${m.src}" alt="${esc(m.caption || '')}" loading="lazy"><figcaption>${fill(m.caption || '')}</figcaption></figure>`;
  if (m.type === 'video') return `<figure class="c-fig fade"><div class="c-embed"><iframe src="${m.src}" title="${esc(m.caption || 'Video')}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe></div><figcaption>${fill(m.caption || '')}</figcaption></figure>`;
  if (m.type === 'pdf') return `<figure class="c-fig fade">${m.src
    ? `<div class="c-embed c-pdf"><iframe src="${m.src}" title="${esc(m.title)}" loading="lazy"></iframe></div>`
    : `<div class="c-slot"><span class="label">PDF</span><span>${esc(m.title)}</span><span class="todo">[${esc(m.note)}]</span></div>`}
    <figcaption>${esc(m.title)}</figcaption></figure>`;
  if (m.type === 'films') return `<div class="film-grid">${FILMS.map((f, k) => `
    <a class="fc fade" href="#" aria-label="${esc(f.title)} — view video">
      <div class="fc-media"><div class="ph" style="--x:${20 + ((k * 37) % 60)}%;--y:${25 + ((k * 23) % 50)}%"></div><span class="view">View video</span></div>
      <h4>${fill(f.title)}</h4>
      <p>Directed by ${fill(f.by)} · ${esc(f.role)} · ${fill(f.when)}</p>
    </a>`).join('')}</div>`;
  if (m.type === 'grid') return `<div class="c-grid fade">${m.items.map((t) => `<div class="c-slot small"><span class="todo">[${esc(t)}]</span></div>`).join('')}</div>`;
  return '';
};

document.getElementById('case').innerHTML = `
  <section class="c-hero">
    <a class="back inv" href="index.html#p-${p.id}">← All work</a>
    <p class="label c-kicker">${esc(p.line)}</p>
    <h1 class="c-title rv">${esc(p.title)}</h1>
    <p class="c-sub fade">${fill(p.sub)}</p>
    <dl class="c-meta fade">${c.meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${Array.isArray(v) ? v.map((x) => `<span class="c-line">${fill(x)}</span>`).join('') : fill(v)}</dd></div>`).join('')}</dl>
  </section>
  <div class="c-cover"><div class="p-media" id="cover"><img alt="${esc(p.title)}" ${p.img ? `src="${p.img}"` : ''}>${p.img ? '' : '<span class="ph-tag">Placeholder image</span>'}${c.video ? '<button class="c-play" id="coverPlay"><span class="play">Play the film</span></button>' : ''}</div></div>
  <section class="c-body">
    ${c.sections.map(([h, t], k) => `
      <div class="c-sec fade">
        <h2 class="label">${esc(h)}</h2>
        <p ${k === 0 ? 'class="c-lead"' : ''}>${fill(t)}</p>
      </div>
      ${k === slotA && c.media[0] ? mediaHTML(c.media[0]) : ''}
      ${k === slotB ? c.media.slice(1).map(mediaHTML).join('') : ''}`).join('')}
  </section>
  ${c.blocks ? `<section class="c-blocks">${c.blocks.map((b, bi) => `
    <article class="c-block">
      <p class="label fade">${esc(b.label)}</p>
      <h2 class="c-block-t fade">${esc(b.title)}</h2>
      ${b.overview ? `<p class="c-block-over fade">${fill(b.overview)}</p>` : ''}
      ${b.text ? `<p class="c-block-text fade">${fill(b.text)}</p>` : ''}
      ${b.line ? `<p class="c-block-line fade">${esc(b.line)}</p>` : ''}
      ${b.points ? `<div class="c-points fade">${b.points.map(([h, t]) => `<div><h3 class="label">${esc(h)}</h3><p>${fill(t)}</p></div>`).join('')}</div>` : ''}
      ${b.list ? `<div class="c-list fade"><h3 class="label">${esc(b.list.label)}</h3><ul>${b.list.items.map((t) => `<li>${fill(t)}</li>`).join('')}</ul></div>` : ''}
      ${b.figs ? `<div class="c-figs fade">${b.figs.map(([n, w, h, cap], k) => `<figure style="--a:${(w / h).toFixed(4)}"><button class="c-fig-btn" data-b="${bi}" data-f="${k}" aria-label="Open ${esc(cap)}"><img src="assets/img/work/ai/${n}.jpg" alt="${esc(cap)}" width="${w}" height="${h}" loading="lazy"></button><figcaption>${esc(cap)}</figcaption></figure>`).join('')}</div>` : ''}
      ${b.note ? `<p class="c-block-note fade">${fill(b.note)}</p>` : ''}
      ${b.galleryLabel ? `<h3 class="label c-gal-label fade">${esc(b.galleryLabel)}</h3>` : ''}
      <div class="c-jrows fade" data-b="${bi}"></div>
      ${b.team ? `<p class="c-block-team fade"><span class="label">Team</span> ${esc(b.team)}</p>` : ''}
    </article>`).join('')}</section>` : ''}
  ${c.brief ? `<section class="c-brief">${c.brief.map(([h, t]) => `<div class="fade"><h2 class="label">${esc(h)}</h2><p>${fill(t)}</p></div>`).join('')}</section>` : ''}
  ${c.slides ? `<section class="c-slides">${c.slides.map(([src, cap]) => `<figure class="fade"><img src="${esc(src)}" alt="${esc(cap)}" loading="lazy"><figcaption>${esc(cap)}</figcaption></figure>`).join('')}</section>` : ''}
  <a class="c-next" href="case.html?p=${next.id}">
    <span class="label">Next</span>
    <span class="c-next-title">${esc(next.title)} <span aria-hidden="true">→</span></span>
  </a>
  <footer class="foot c-foot"><span>© 2026 Scarlett Xu</span><a class="inv" href="index.html#contact">Say hello</a></footer>
`;

// word reveal + fades (same as home)
document.querySelectorAll('.rv').forEach((el) => {
  el.innerHTML = el.textContent.split(/(\s+)/).map((t) => (t.trim() ? `<span class="w">${esc(t)}</span>` : t)).join('');
  el.querySelectorAll('.w').forEach((w, k) => (w.style.transitionDelay = `${120 + k * 70}ms`));
});
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
document.querySelectorAll('.rv, .fade').forEach((el) => io.observe(el));

// cover: placeholder art if no image yet
const cover = document.getElementById('cover');
const img = cover.querySelector('img');
cover.classList.toggle('is-ph', !p.img);
if (c.blocks) {
  const rowsFor = (items, W, target, gap = 8) => {
    const rows = []; let row = [], sum = 0;
    for (const it of items) {
      row.push(it); sum += it[1] / it[2];
      if (sum * target + gap * (row.length - 1) >= W) { rows.push([row, (W - gap * (row.length - 1)) / sum]); row = []; sum = 0; }
    }
    if (row.length) { const h = (W - gap * (row.length - 1)) / sum; rows.push([row, Math.min(h, target)]); }
    return rows;
  };
  const layout = () => document.querySelectorAll('.c-jrows').forEach((el) => {
    const b = c.blocks[+el.dataset.b], W = el.clientWidth, target = innerWidth < 760 ? 96 : 150;
    el.innerHTML = rowsFor(b.gallery.map((g, k) => [...g, k]), W, target).map(([r, h]) => `<div class="c-jrow">${r.map(([n, w, hh, k]) => `
      <button class="c-thumb" data-b="${el.dataset.b}" data-k="${k}" style="width:${Math.floor((w / hh) * h)}px;height:${Math.floor(h)}px" aria-label="Open image ${k + 1} of ${b.gallery.length}, ${esc(b.title)}"><img src="assets/img/work/ai/thumbs/${n}.jpg" alt="" loading="lazy"></button>`).join('')}</div>`).join('');
    el.querySelectorAll('.c-thumb').forEach((t) => t.addEventListener('click', () => {
      openPhotos(b.gallery.map(([n]) => ({ src: `assets/img/work/ai/${n}.jpg`, title: b.title })), +t.dataset.k);
    }));
  });
  document.querySelectorAll('.c-fig-btn').forEach((t) => t.addEventListener('click', () => {
    const b = c.blocks[+t.dataset.b];
    openPhotos(b.figs.map(([n, , , cap]) => ({ src: `assets/img/work/ai/${n}.jpg`, title: cap })), +t.dataset.f);
  }));
  let lastW = 0;
  new ResizeObserver(() => { const w = document.querySelector('.c-jrows')?.clientWidth || 0; if (Math.abs(w - lastW) > 4) { lastW = w; layout(); } }).observe(document.querySelector('.c-blocks'));
}

// the film plays right where its cover gathered
const playBtn = document.getElementById('coverPlay');
if (playBtn) playBtn.addEventListener('click', () => {
  const v = document.createElement('video');
  v.src = encodeURI(c.video.file); v.poster = c.video.poster; v.controls = true; v.autoplay = true; v.playsInline = true;
  v.className = 'c-video';
  cover.appendChild(v); playBtn.remove(); cover.classList.add('playing');
});
if (!p.img) {
  const cv = document.createElement('canvas'); cv.width = 1600; cv.height = 900;
  const x = cv.getContext('2d');
  const g = x.createLinearGradient(0, 0, 1600, 900); g.addColorStop(0, '#23476D'); g.addColorStop(.55, '#101C39'); g.addColorStop(1, '#070B16');
  x.fillStyle = g; x.fillRect(0, 0, 1600, 900);
  img.src = cv.toDataURL('image/jpeg', .9);
}

// the cover gathers from dots on arrival, with the gold dot as its seal
if (reduced) cover.classList.toggle('ph-on', !p.img);
else {
  const field = new DotField(document.getElementById('dots'), document.getElementById('gold'));
  const form = field.add({
    el: cover, count: 0, pts: null, seal: { u: 0.975, v: 0.945, size: 9 }, dotFade: 0.6,
    gate: (r, H, t) => smooth(0.2, 1.4, t) * (1 - smooth(H * 0.2, H * 0.75, -r.top)),
    onReveal: (rv) => { img.style.opacity = rv.toFixed(3); cover.classList.toggle('ph-on', rv > 0.6 && !p.img); },
  });
  const ready = () => Object.assign(form, sampleImage(img, 16 / 9, field.N));
  if (img.complete && img.naturalWidth) ready(); else img.addEventListener('load', ready, { once: true });
  addEventListener('resize', () => field.resize());
  field.start();
}
