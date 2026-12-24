import { PROJECTS, FILMS } from './content.js';
import { DotField, sampleImage } from './dots.js';
import { initChrome, fullName, plainName } from './chrome.js';
import { openPhotos } from './lightbox.js';
import { absolutHTML, initAbsolut, PHONES } from './absolut.js';

initChrome({ home: 'index.html' });

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// text in [brackets] is a note to Scarlett: show it muted so it is easy to spot and replace
const fill = (s) => esc(s)
  .replace(/\{([^|{}]+)\|([^{}\s]+)\}/g, '<a class="c-inline" href="$2" target="_blank" rel="noopener">$1</a>')
  .replace(/\[([^\]]+)\]/g, '<span class="todo">[$1]</span>');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const id = new URLSearchParams(location.search).get('p') || PROJECTS[0].id;
const i = Math.max(0, PROJECTS.findIndex((p) => p.id === id));
const p = PROJECTS[i];
const next = PROJECTS[(i + 1) % PROJECTS.length];
document.title = `${p.title} — Scarlett Xu`;

const c = p.case || {
  meta: [['Role', p.role], ['When', p.year], ['Where', p.where || '[Where]'], ['My Part', p.part || '[What you did]']],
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

// modules (used by TEDxXuhui Youth): talks with their videos, and sections of photos.
// Images live in assets/img/work/<project id>/, with smaller copies in thumbs/; any photo or poster opens full size.
const base = `assets/img/work/${p.id}/`;
const yt = (id) => `https://www.youtube.com/watch?v=${id}`;
const moduleHTML = (m, mi) => {
  const head = !(m.label || m.title || m.text) ? '' : `<div class="c-mod-head fade"><h2 class="label">${esc(m.label || '')}</h2><div>${m.title ? `<h3 class="c-mod-title">${esc(m.title)}</h3>` : ''}${m.text ? `<p class="c-mod-text">${fill(m.text)}</p>` : ''}${m.headNote ? `<p class="c-mod-note">${fill(m.headNote)}</p>` : ''}</div></div>`;
  // each talk: the video first (its real thumbnail; it plays here on click), then the title, the speaker, one line about them
  if (m.kind === 'talks') return `
    <section class="c-mod c-talks"${m.id ? ` id="${esc(m.id)}"` : ''}>${head}
      <ol class="c-talk-list">${m.talks.map((t, k) => `
        <li class="c-talk fade">
          <div class="c-talk-video" data-m="${mi}" data-k="${k}">
            <button class="c-talk-play" aria-label="${esc(`Play the talk: ${t.title}, ${t.name}`)}">
              <img src="https://i.ytimg.com/vi/${t.id}/maxresdefault.jpg" alt="" width="1280" height="720" loading="lazy" onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/${t.id}/hqdefault.jpg'">
              <span class="c-talk-btn" aria-hidden="true"></span>
            </button>
          </div>
          <div class="c-talk-body">
            <div class="c-talk-text">
              <h3 class="c-talk-title">${esc(t.title)}</h3>
              <p class="c-talk-zh" lang="zh">${esc(t.zhTitle)}</p>
              <p class="c-talk-name">${esc(t.name)} <span lang="zh">${esc(t.zh)}</span></p>
              <p class="c-talk-bio">${esc(t.bio)}</p>
              <p class="c-talk-links"><a href="${yt(t.id)}" target="_blank" rel="noopener">Watch on YouTube <span aria-hidden="true">↗</span></a><button class="c-talk-poster-link" data-m="${mi}" data-k="${k}">View Speaker Poster</button></p>
            </div>
            <button class="c-talk-poster" data-m="${mi}" data-k="${k}" aria-label="${esc(`View speaker poster: ${t.name}`)}"><img src="${base}thumbs/poster-${t.poster}.jpg" alt="" width="519" height="720" loading="lazy"></button>
          </div>
        </li>`).join('')}
      </ol>
    </section>`;
  // a section in the middle of the modules (same look as the page's sections): label and photo left, text right
  if (m.kind === 'sec') return `<section class="c-mod c-mod-sec">${secHTML(m, `data-mp="${mi}"`)}</section>`;
  // numbered cards in a row, and a closing line (the challenge)
  if (m.kind === 'cards') return `
    <section class="c-mod c-cards-mod">${head}
      <ol class="c-cards fade">${m.items.map(([h, t], k) => `<li class="c-card"><span class="c-card-n">${String(k + 1).padStart(2, '0')}</span><h4 class="c-card-t">${esc(h)}</h4><p>${fill(t)}</p></li>`).join('')}</ol>
      ${m.close ? `<p class="c-cards-close fade">${fill(m.close)}</p>` : ''}
    </section>`;
  // a process in steps (the same row as a film's workflow), then the channels it runs on
  if (m.kind === 'flow') return `
    <section class="c-mod c-flow-mod">${head}
      <ol class="c-steps fade">${m.steps.map(([h, t], k) => `<li><span class="c-step-n">${k + 1}</span><p class="c-step-tool">${esc(h)}</p><p class="c-step-t">${fill(t)}</p></li>`).join('')}</ol>
      ${m.channels ? `<div class="c-chips fade"><span class="label">${esc(m.chipsLabel || 'Channels')}</span>${m.channels.map((ch) => `<span class="c-chip">${esc(ch)}</span>`).join('')}</div>` : ''}
    </section>`;
  // a small table recreated from a tracker (no contacts), with its legend and a note
  if (m.kind === 'tracker') return `
    <section class="c-mod c-tracker-mod">${head}
      <div class="c-tracker-wrap fade"><table class="c-tracker">
        <thead><tr>${m.cols.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>
        <tbody>${m.rows.map((r) => `<tr>${r.map((v, j) => j === 0 ? `<th scope="row">${esc(v)}</th>` : j === r.length - 1 ? `<td><span class="c-status ${v === 'Complete' ? 'ok' : 'wip'}">${esc(v)}</span></td>` : `<td class="${{ '✓': 'is-done', '◷': 'is-wait', '✕': 'is-no' }[v] || 'is-none'}">${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table></div>
      <p class="c-tracker-legend fade">${esc(m.legend)}</p>
      ${m.note ? `<p class="c-note fade">${fill(m.note)}</p>` : ''}
    </section>`;
  // weeks in a row: when, the phase, its milestones (a check for the ones recorded as done)
  if (m.kind === 'timeline') return `
    <section class="c-mod c-timeline-mod">${head}
      <ol class="c-timeline fade">${m.weeks.map((w) => `<li><p class="c-tl-when">${esc(w.when)}</p><h4 class="c-tl-what">${esc(w.what)}</h4><ul>${w.items.map(([t, done]) => `<li class="${done ? 'done' : ''}">${esc(t)}</li>`).join('')}</ul></li>`).join('')}</ol>
    </section>`;
  // a few figures, each with what it counts and where it comes from, and a note on sources
  if (m.kind === 'metrics') return `
    <section class="c-mod c-metrics-mod">${head}
      <dl class="c-metrics fade" style="--n:${m.items.length}">${m.items.map(([v, k, src]) => `<div class="c-metric"><dd class="c-metric-v">${esc(v)}</dd><dt class="c-metric-k">${esc(k)}</dt>${src ? `<dd class="c-metric-src">${esc(src)}</dd>` : ''}</div>`).join('')}</dl>
      ${m.note ? `<p class="c-note fade">${fill(m.note)}</p>` : ''}
    </section>`;
  // external links: platform, what it is, opens in a new tab. In groups (each with a small label) when given groups;
  // a fourth field lists where the same article also ran.
  if (m.kind === 'links') {
    const list = (items) => `<ul class="c-links fade">${items.map(([plat, what, url, also]) => `<li><a href="${esc(url)}" target="_blank" rel="noopener"><span class="c-link-plat">${esc(plat)}</span><span class="c-link-what">${esc(what)}</span><span class="c-link-arr" aria-hidden="true">↗</span></a>${also ? `<p class="c-link-also">Also published by ${also.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join(', ')}</p>` : ''}</li>`).join('')}</ul>`;
    return `
    <section class="c-mod c-links-mod">${head}
      ${m.groups ? m.groups.map((g) => `<h3 class="label c-links-group fade">${esc(g.label)}</h3>${list(g.items)}`).join('') : list(m.items)}
    </section>`;
  }
  // films that play here on click (YouTube), two side by side, and where they come from
  if (m.kind === 'videos') return `
    <section class="c-mod c-videos-mod">${head}
      <div class="c-vids">${m.items.map(([vid, t], k) => `
        <figure class="c-vid fade">
          <div class="c-talk-video" data-m="${mi}" data-k="${k}">
            <button class="c-talk-play" aria-label="${esc(`Play: ${t}`)}">
              <img src="https://i.ytimg.com/vi/${vid}/maxresdefault.jpg" alt="" width="1280" height="720" loading="lazy" onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/${vid}/hqdefault.jpg'">
              <span class="c-talk-btn" aria-hidden="true"></span>
            </button>
          </div>
          <figcaption>${esc(t)}</figcaption>
        </figure>`).join('')}
      </div>
      ${m.source ? `<a class="c-vid-src fade" href="${esc(m.source[1])}" target="_blank" rel="noopener">${esc(m.source[0])} <span aria-hidden="true">↗</span></a>` : ''}
    </section>`;
  // working files, simplified: the run of show, the materials list zone by zone, the volunteer team
  if (m.kind === 'workfiles') {
    const r = m.rundown, mt = m.materials, tm = m.team;
    return `
    <section class="c-mod c-work-mod">${head}
      <div class="wk-grid fade">
        <article class="wk-card">
          <header><h3>${esc(r.title)}</h3><p>${esc(r.sub)}</p></header>
          <ol class="wk-rows">${r.rows.map(([tme, what]) => `<li><span>${esc(tme)}</span><b>${esc(what)}</b></li>`).join('')}</ol>
          <ol class="wk-miles">${r.milestones.map(([d, what]) => `<li><span>${esc(d)}</span>${esc(what)}</li>`).join('')}</ol>
        </article>
        <article class="wk-card">
          <header><h3>${esc(mt.title)}</h3><p>${esc(mt.sub)}</p></header>
          <dl class="wk-zones">${mt.zones.map(([z, items]) => `<div><dt>${esc(z)}</dt><dd>${items.map(([n, q]) => `<span>${esc(n)}${q ? ` <em>×${q}</em>` : ''}</span>`).join('')}</dd></div>`).join('')}</dl>
        </article>
        <article class="wk-card wk-team">
          ${photoHTML(tm.photo, `data-mp="${mi}"`, 'wk-photo')}
          <header><h3>${esc(tm.title)}</h3><p>${esc(tm.sub)}</p></header>
          <p class="wk-text">${fill(tm.text)}</p>
        </article>
      </div>
    </section>`;
  }
  // community distribution: three figures, the steps, and six channels that each open an archive (see openArchive)
  if (m.kind === 'distribution') return `
    <section class="c-mod c-dist-mod">${head}
      <dl class="c-dist-metrics fade" style="--n:${m.metrics.length}">${m.metrics.map(([v, k]) => `<div><dd>${esc(v)}</dd><dt>${esc(k)}</dt></div>`).join('')}</dl>
      ${m.steps ? `<ol class="c-steps c-dist-steps fade">${m.steps.map(([h, t], k) => `<li><span class="c-step-n">${k + 1}</span><p class="c-step-tool">${esc(h)}</p><p class="c-step-t">${fill(t)}</p></li>`).join('')}</ol>` : ''}
      <div class="c-chan-head fade"><h3 class="label">Channels</h3>${m.channelsNote ? `<p>${esc(m.channelsNote)}</p>` : ''}</div>
      <ul class="c-chans fade">${m.channels.map((ch, k) => `
        <li><button class="c-chan" data-m="${mi}" data-c="${k}" aria-haspopup="dialog" aria-label="${esc(`${ch.name}: open the archive`)}">
          <span class="c-chan-icon" aria-hidden="true">${iconHTML(ch.icon)}</span>
          <span class="c-chan-text"><span class="c-chan-name">${esc(ch.name)}</span><span class="c-chan-sub">${esc(ch.sub)}</span></span>
          <span class="c-chan-tag">${esc(ch.tag)}</span>
          <span class="c-chan-arr" aria-hidden="true">→</span>
        </button></li>`).join('')}
      </ul>
    </section>`;
  if (m.kind === 'gallery') return `
    <section class="c-mod c-gallery-mod">${head}
      ${m.rows.map((r, ri) => r.layout === 'strip' ? `
        <div class="c-strip-group c-gal-strip">
          <div class="c-strip-head fade">
            <h3 class="label">${esc(r.label)}</h3><span class="c-strip-count">${r.photos.length}</span>
            <span class="c-strip-nav"><button class="c-strip-go" data-dir="-1" aria-label="Scroll back">←</button><button class="c-strip-go" data-dir="1" aria-label="Scroll for more">→</button></span>
          </div>
          <div class="c-strip fade" tabindex="0" aria-label="${esc(`${r.label}: scroll sideways for more`)}">${r.photos.map(([n, w, h, alt], k) => `<button class="c-strip-item c-gal-btn" data-m="${mi}" data-r="${ri}" data-k="${k}" style="--a:${(w / h).toFixed(4)}" aria-label="${esc(`Open: ${alt}`)}"><img src="${base}thumbs/${n}.jpg" alt="${esc(alt)}" loading="lazy"></button>`).join('')}</div>
        </div>` : `
        ${r.label ? `<h3 class="label c-gal-row-label fade">${esc(r.label)}</h3>` : ''}
        <div class="c-pgrid c-gal-row ${r.layout || 'pairs'} fade">${r.photos.map(([n, w, h, alt], k) => `
          <figure style="--a:${(w / h).toFixed(4)}"><button class="c-pbtn c-gal-btn" data-m="${mi}" data-r="${ri}" data-k="${k}" aria-label="${esc(`Open: ${alt}`)}"><img src="${base}${r.layout === 'stack' ? '' : 'thumbs/'}${n}.jpg" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy"></button><figcaption>${fill(alt)}</figcaption></figure>`).join('')}
        </div>`).join('')}
    </section>`;
  if (m.kind === 'stages') return `
    <section class="c-mod c-stages-mod">${head}
      <div class="c-stages">${m.items.map((it, k) => `
        <article class="c-stage fade">
          <p class="label">${esc(it.when)}</p>
          <h3 class="c-stage-t">${esc(it.title)}</h3>
          ${photoHTML(it.photo, `data-m="${mi}" data-k="${k}"`, 'c-stage-photo')}
          <p class="c-stage-text">${fill(it.text)}</p>
          ${it.link ? `<a class="c-stage-link" href="${esc(it.link[1])}">${esc(it.link[0])} <span aria-hidden="true">↓</span></a>` : ''}
        </article>`).join('')}
      </div>
    </section>`;
  // NHISA: the one strategy diagram, her four areas of work, and a closing line
  if (m.kind === 'strategy') return strategyHTML(m, head);
  if (m.kind === 'areas') return `
    <section class="c-mod c-areas-mod">${head}
      <ol class="ar-list fade" style="--n:${m.items.length}">${m.items.map(([t, d], k) => `<li><span class="ar-n">${String(k + 1).padStart(2, '0')}</span><h3>${esc(t)}</h3><p>${fill(d)}</p></li>`).join('')}</ol>
    </section>`;
  // Bosch: each program as a row (number and name left; the problem, her part and the method as a line of steps right)
  if (m.kind === 'programs') return `
    <section class="c-mod c-prog-mod">${head}
      <ol class="pg-list">${m.items.map((it, k) => `
        <li class="pg fade">
          <div class="pg-side"><span class="pg-n">${String(k + 1).padStart(2, '0')}</span><h3>${esc(it.name)}</h3></div>
          <div class="pg-body">
            <p class="pg-problem">${fill(it.problem)}</p>
            <p class="pg-part">${fill(it.part)}</p>
            <ol class="pg-steps" aria-label="The method">${it.steps.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
            ${progFig(it.fig)}
          </div>
        </li>`).join('')}
      </ol>
    </section>`;
  // a maturity ladder: levels rising like stairs, each with its one-line definition
  if (m.kind === 'ladder') return `
    <section class="c-mod c-ladder-mod">${head}
      <div class="ld fade"><span aria-hidden="true"></span>
        <ol class="ld-list">${m.levels.map(([t, d], k) => `<li style="--i:${k}"><span class="ld-n">${k + 1}</span><div><h3>${esc(t)}</h3><p>${fill(d)}</p></div></li>`).join('')}</ol>
      </div>
    </section>`;
  // a short practical guide in large type, numbered, one line beneath each step
  if (m.kind === 'bigsteps') return `
    <section class="c-mod c-big-mod">${head}
      <div class="bs fade"><span aria-hidden="true"></span>
        <ol class="bs-list">${m.steps.map(([t, d], k) => `<li><span class="bs-n">${k + 1}</span><h3>${esc(t)}</h3><p>${fill(d)}</p></li>`).join('')}</ol>
      </div>
    </section>`;
  if (m.kind === 'closing') return `
    <section class="c-mod c-closing-mod"><div class="c-closing fade"><span aria-hidden="true"></span><p>${fill(m.text)}</p></div></section>`;
  if (m.kind === 'photos') return `
    <section class="c-mod c-photos">${head}
      <div class="c-pgrid ${m.layout || 'pairs'}">${m.photos.map(([n, w, h, alt], k) => `
        <figure class="fade" style="--a:${(w / h).toFixed(4)}"><button class="c-pbtn" data-m="${mi}" data-k="${k}" aria-label="${esc(`Open photo: ${alt}`)}"><img src="${base}${m.layout === 'stack' || (m.layout === 'lead' && k === 0) ? '' : 'thumbs/'}${n}.jpg" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy"></button>${m.captions ? `<figcaption>${fill(alt)}</figcaption>` : ''}</figure>`).join('')}
      </div>
    </section>`;
  return '';
};

// channel icons: a brand file in assets/img/icons/, or a plain line icon for what isn't a brand (email, groups)
const LINE_ICONS = {
  email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m3.5 7 8.5 6.5L20.5 7"/></svg>',
  groups: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M4 5.5h10a1.5 1.5 0 0 1 1.5 1.5v5.5A1.5 1.5 0 0 1 14 14H8.5L5 17v-3H4a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 4 5.5Z"/><path d="M15.5 9H20a1.5 1.5 0 0 1 1.5 1.5V16a1.5 1.5 0 0 1-1.5 1.5h-1V20l-3-2.5h-4.5A1.5 1.5 0 0 1 10 16v-2"/></svg>',
};
const iconHTML = (ic) => LINE_ICONS[ic] || `<img src="assets/img/icons/${esc(ic)}" alt="" width="22" height="22">`;

// a section: label (and its photo) on the left; an optional title, paragraphs, a list and a link on the right.
// data tells the photo's click handler where the section lives (data-s for page sections, data-mp for modules).
const secHTML = (sc, data, lead = false) => `
  <div class="c-sec fade">
    ${sc.photo ? `<div class="c-sec-side"><h2 class="label">${esc(sc.h)}</h2>${photoHTML(sc.photo, data, 'c-sec-photo')}</div>` : `<h2 class="label">${esc(sc.h)}</h2>`}
    <div class="c-sec-body">
      ${sc.title ? `<h3 class="c-sec-title">${esc(sc.title)}</h3>` : ''}
      ${sc.p.map((t, j) => `<p ${lead && j === 0 ? 'class="c-lead"' : ''}>${fill(t)}</p>`).join('')}
      ${sc.list ? `<div class="c-sec-list"><h3>${esc(sc.list.label)}</h3><ul>${sc.list.items.map((t) => `<li>${fill(t)}</li>`).join('')}</ul></div>` : ''}
      ${sc.link ? `<a class="c-official" href="${esc(sc.link[1])}" target="_blank" rel="noopener">${esc(sc.link[0])} <span aria-hidden="true">↗</span></a>` : ''}
    </div>
  </div>`;

// a header value: a string, a list of lines, or { t, note } with a dimmer note beneath
const metaHTML = (v) => Array.isArray(v) ? v.map((x) => `<span class="c-line">${fill(x)}</span>`).join('')
  : v && typeof v === 'object' ? `${fill(v.t)}<small class="c-meta-note">${fill(v.note)}</small>` : fill(v);

// one photo that opens full size: [file, width, height, caption]; data-* tells the click handler where it came from
const photoHTML = ([n, w, h, alt], data, cls = '') => `
  <figure class="${cls}" style="--a:${(w / h).toFixed(4)}"><button class="c-pbtn c-one" ${data} aria-label="${esc(`Open photo: ${alt}`)}"><img src="${base}thumbs/${n}.jpg" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy"></button><figcaption>${fill(alt)}</figcaption></figure>`;

// awards (NYS Baroque): the team large, then each certificate laid over the photo's edge with its award beside it (beneath on phones)
const awardsHTML = (a) => {
  const btn = (n, w, h, alt, k) => `<button class="c-award-btn" data-k="${k}" aria-label="${esc(`Open photo: ${alt}`)}"><img src="${base}thumbs/${n}.jpg" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy"></button>`;
  return `
  <section class="c-awards">
    <p class="label fade">${esc(a.label)}</p>
    <h2 class="c-awards-t fade">${esc(a.title)}</h2>
    <p class="c-awards-text fade">${fill(a.text)}</p>
    <div class="c-awards-team fade">${btn(...a.photo, 0)}</div>
    <div class="c-awards-list">
      ${a.items.map(([t, d, n, w, h], k) => `<div class="c-award fade">${btn(n, w, h, `Certificate of Achievement: ${t}`, k + 1)}<div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></div>`).join('')}
    </div>
  </section>`;
};

// ---- Bosch: one redrawn figure per program (no system names, codes, people or data) ----
const progFig = (f) => {
  if (!f) return '';
  const col = (t, d, k, cls = '') => `<li class="${cls}"><span class="pf-k">${k + 1}</span><h4>${esc(t)}</h4><p>${esc(d)}</p></li>`;
  // a row of checks, each a yes/no decision
  if (f.kind === 'checks') return `
    <figure class="pf pf-checks">
      <ol class="pf-row" style="--n:${f.checks.length}">${f.checks.map(([t, d], k) => col(t, d, k)).join('')}</ol>
      <figcaption>${fill(f.note)}</figcaption>
    </figure>`;
  // the agents along a ticket's journey; the ones she designed are lit, a bracket names them, a line runs back to the start
  if (f.kind === 'agents') {
    const a = f.scope[0] - 1, n = f.agents.length;
    return `
    <figure class="pf pf-agents">
      <p class="pf-scope" style="--a:${a};--b:${f.scope.length};--n:${n}"><span data-range="${f.scope[0]}–${f.scope[f.scope.length - 1]}">${esc(f.scopeLabel)}</span></p>
      <ol class="pf-row" style="--n:${n}">${f.agents.map(([t, d], k) => col(t, d, k, f.scope.includes(k + 1) ? 'in' : 'out')).join('')}</ol>
      <p class="pf-loop"><span>${esc(f.loop)}</span></p>
    </figure>`;
  }
  // before and after, side by side
  if (f.kind === 'shift') return `
    <figure class="pf pf-shift">
      <div><h4>${esc(f.fromLabel)}</h4><ul>${f.from.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>
      <span class="pf-arrow" aria-hidden="true">→</span>
      <div class="to"><h4>${esc(f.toLabel)}</h4><ul>${f.to.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>
    </figure>`;
  return '';
};

// ---- NHISA ----
// the strategy: read top to bottom, each generation and then what passes to the next. A solid line is built and
// public; a dashed one is still being built.
const strategyHTML = (m, head) => `
  <section class="c-mod c-strat-mod">${head}
    <div class="sf fade"><span aria-hidden="true"></span>
      <ol class="sf-flow">${m.flow.map((x) => x.gen ? `
        <li class="sf-gen"><span class="sf-dot" aria-hidden="true"></span><h3>${esc(x.gen)}</h3></li>` : `
        <li class="sf-step ${x.state}">
          <p class="sf-name"><span class="sf-n">${esc(x.n)}</span> ${esc(x.name)}</p>
          <p class="sf-init">${esc(x.initiative)}</p>
          <p class="sf-purpose">${fill(x.purpose)}</p>
          <p class="sf-status">${fill(x.status)}</p>
        </li>`).join('')}
      </ol>
    </div>
  </section>`;
// the live website in place of a cover: the real page, scaled down, opening in a new tab. Never a screenshot, so it
// is always the current site.
const siteHTML = (st) => `
  <div class="c-cover c-site fade">
    <div class="c-site-frame">
      <div class="c-site-bar"><span>${esc(st.url)}</span><span aria-hidden="true">Visit the website ↗</span></div>
      <div class="c-site-view"><iframe src="${esc(st.href)}" title="The NHISA website" loading="lazy" tabindex="-1" aria-hidden="true"></iframe></div>
      <a class="c-site-link" href="${esc(st.href)}" target="_blank" rel="noopener" aria-label="Visit the NHISA website (opens in a new tab)"></a>
    </div>
    ${st.caption ? `<p class="c-cover-cap">${fill(st.caption)}</p>` : ''}
  </div>`;

// a block's thumbnails (laid out in justified rows once the page knows its width)
const galleryHTML = (b, bi) => !b.gallery ? '' : b.strip ? `<div class="c-strip-group">
  <div class="c-strip-head fade">
    ${b.galleryLabel ? `<h3 class="label">${esc(b.galleryLabel)}</h3>` : ''}
    <span class="c-strip-count">${b.gallery.length} frames</span>
    <span class="c-strip-nav"><button class="c-strip-go" data-dir="-1" aria-label="Earlier frames">←</button><button class="c-strip-go" data-dir="1" aria-label="More frames">→</button></span>
  </div>
  <div class="c-strip fade" data-b="${bi}" tabindex="0" aria-label="${esc(`${b.galleryLabel || 'Frames'}: scroll sideways for more`)}">${b.gallery.map(([n, w, h], k) => `<button class="c-strip-item" data-b="${bi}" data-k="${k}" style="--a:${(w / h).toFixed(4)}" aria-label="Open frame ${k + 1} of ${b.gallery.length}"><img src="assets/img/work/ai/thumbs/${n}.jpg" alt="" loading="lazy"></button>`).join('')}</div></div>`
  : `${b.galleryLabel ? `<h3 class="label c-gal-label fade">${esc(b.galleryLabel)}</h3>` : ''}<div class="c-jrows fade" data-b="${bi}"></div>`;
// numbered steps: [what, tool, optional logo file in assets/img/tools/]
const stepsHTML = (steps) => `<ol class="c-steps fade">${steps.map(([h, tool, logo], k) => `
    <li><span class="c-step-n">${k + 1}</span><h4 class="label">${esc(h)}</h4><p class="c-step-tool">${logo ? `<img class="c-step-logo" src="assets/img/tools/${esc(logo)}" alt="" width="20" height="20">` : ''}${fill(tool)}</p></li>`).join('')}
  </ol>`;
// a block's film: the player, full width, right under the block's title. Then the workflow: one line on her part,
// the steps, and the film's keyframes.
const filmHTML = (b, bi) => { const f = b.film; return `
  <figure class="c-film-fig fade">
    <div class="c-film" data-b="${bi}"><img src="${esc(f.poster)}" alt="" loading="lazy"><button class="c-play c-film-play" aria-label="${esc(`Play the film: ${b.title}`)}"><span class="play">Play the film</span></button></div>
  </figure>
  <div class="c-part-head fade"><h3 class="c-part-t">${esc(f.stepsLabel)}</h3></div>
  ${f.stepsLead ? `<p class="c-part-lead fade">${fill(f.stepsLead)}</p>` : ''}
  ${stepsHTML(f.steps)}
  ${galleryHTML(b, bi)}`; };

// a piece's heading: what it is (small) over its name
const pieceHead = (label, name) => `<div class="c-piece-head fade"><p class="label">${esc(label)}</p><h3 class="c-piece-t">${esc(name)}</h3></div>`;
// a block's social post (VIS207): the animated carousel as a square, the slides after the first beside it, and the notes
// (audience, idea, process with its small pictures) in a column to the right, so the piece stays about one screen tall
const socialHTML = (b, bi) => { const s = b.social; return `
  ${pieceHead(`${s.label} · ${s.count}`, s.name)}
  <div class="c-social-wrap fade">
    <div class="c-social">
      <div class="c-film" data-b="${bi}"><img src="${esc(s.poster)}" alt="" loading="lazy"><button class="c-play c-film-play" aria-label="${esc(`Play the animated carousel: ${s.name}`)}"><span class="play">Play</span></button></div>
      <div class="c-social-grid">${s.slides.slice(1).map(([n, , , cap], k) => `<button class="c-social-btn" data-b="${bi}" data-k="${k + 1}" aria-label="${esc(`Open slide ${k + 2}: ${cap}`)}"><img src="assets/img/work/ai/thumbs/${n}.jpg" alt="" loading="lazy"></button>`).join('')}</div>
    </div>
    <div class="c-social-notes">
      ${(s.notes || []).map(([h, t]) => `<div><h4 class="label">${esc(h)}</h4><p>${fill(t)}</p></div>`).join('')}
      ${s.process ? `<div class="c-proc">${s.process.map(([n, w, h, cap], k) => `<button class="c-proc-btn" data-b="${bi}" data-k="${k}" style="--a:${(w / h).toFixed(4)}" aria-label="${esc(`Open ${cap}`)}"><img src="assets/img/work/ai/thumbs/${n}.jpg" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
    </div>
  </div>`; };

// a block's website (VIS207): the working site in a browser frame, full width so its type stays readable. A cover
// lies on it so the page scrolls past; a click hands the mouse to the site until the pointer leaves the frame. On
// phones its tall scroll scenes would not fit a small frame, so the cover opens the site in a new tab instead.
const webHTML = (b) => { const w = b.web; return `
  ${pieceHead(`${w.label} · ${w.count}`, w.name)}
  <div class="c-web fade">
    <p class="c-web-text">${fill(w.text)}</p>
    <div class="c-web-frame">
      <div class="c-site-bar"><span>${esc(w.bar)}</span><a href="${esc(w.site)}" target="_blank" rel="noopener">Open full screen <span aria-hidden="true">↗</span></a></div>
      <div class="c-web-view">
        <img class="c-web-poster" src="${esc(w.poster)}" alt="" loading="lazy">
        <iframe class="c-web-embed" data-src="${esc(w.site)}" title="${esc(`${w.name}, the live site`)}" tabindex="-1"></iframe>
        <a class="c-web-cover" href="${esc(w.site)}" target="_blank" rel="noopener"><span class="c-web-hint"><span class="d">Click to explore the site</span><span class="m">Open the site <span aria-hidden="true">↗</span></span></span></a>
      </div>
    </div>
  </div>`; };

// a block's parts (VIS207): a heading, an optional line, steps, and one row of pictures that open full size
const partsHTML = (b, bi) => b.parts.map((pt, pi) => `
  <div class="c-part-head fade"><h3 class="c-part-t">${esc(pt.title)}</h3></div>
  ${pt.lead ? `<p class="c-part-lead fade">${fill(pt.lead)}</p>` : ''}
  ${pt.steps ? stepsHTML(pt.steps) : ''}
  ${pt.frames ? `<div class="c-part-row${pt.tall ? ' is-tall' : ''} fade">${pt.frames.map(([n, w, h, cap], k) => `<button class="c-part-btn" data-b="${bi}" data-p="${pi}" data-k="${k}" style="--a:${(w / h).toFixed(4)}" aria-label="${esc(`Open ${cap}`)}"><img src="assets/img/work/ai/thumbs/${n}.jpg" alt="" loading="lazy"></button>`).join('')}</div>` : ''}`).join('');

// a block's spots (Claude): numbered groups, each its moment, what gets sold, and its frames
const spotsHTML = (b, bi) => `
  <ol class="c-spots fade">${b.spots.map((sp, k) => `
    <li class="c-spot">
      <div class="c-spot-head"><span class="c-step-n">${k + 1}</span><div><h3 class="c-spot-t">${esc(sp.title)}</h3><p class="c-spot-pitch">Sells: ${esc(sp.pitch)}</p></div></div>
      <div class="c-spot-frames n${sp.frames.length}">${sp.frames.map(([n, w, h], j) => `<button class="c-spot-btn" data-b="${bi}" data-s="${k}" data-f="${j}" style="--a:${(w / h).toFixed(4)}" aria-label="${esc(`Open frame ${j + 1}: ${sp.title}`)}"><img src="assets/img/work/ai/${sp.frames.length > 1 ? 'thumbs/' : ''}${n}.jpg" alt="" loading="lazy"></button>`).join('')}</div>
    </li>`).join('')}
  </ol>`;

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
  ${c.page === 'absolut' ? absolutHTML() : `<section class="c-hero">
    <a class="back inv" href="index.html#p-${p.id}">← All work</a>
    ${p.full && plainName(p.full) !== p.title
      // a short name's full name sits in the small label above the title, the letters that make the short name lit
      ? `<p class="label c-kicker is-full">${fullName(p.full)}</p>`
      : `<p class="label c-kicker">${esc(p.line)}</p>`}
    <h1 class="c-title${c.longTitle ? ' c-title-long' : ''} rv">${esc(p.title)}</h1>
    <p class="c-sub fade">${fill(p.sub)}</p>
    <dl class="c-meta fade">${c.meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${metaHTML(v)}</dd></div>`).join('')}</dl>
  </section>`}
  ${c.site ? siteHTML(c.site) : ''}
  ${c.cover === false ? '' : `<div class="c-cover"><div class="p-media" id="cover"><img alt="${esc(p.title)}" ${p.img ? `src="${p.img}"` : ''}>${p.img ? '' : '<span class="ph-tag">Placeholder image</span>'}${c.video ? '<button class="c-play" id="coverPlay"><span class="play">Play the film</span></button>' : ''}</div>${c.coverCaption ? `<p class="c-cover-cap fade">${fill(c.coverCaption)}</p>` : ''}</div>`}
  ${c.sections.length ? `<section class="c-body">
    ${c.sections.map((x, k) => { const sc = Array.isArray(x) ? { h: x[0], p: [x[1]] } : x; return `
      ${secHTML(sc, `data-s="${k}"`, k === 0)}
      ${k === slotA && c.media[0] ? mediaHTML(c.media[0]) : ''}
      ${k === slotB ? c.media.slice(1).map(mediaHTML).join('') : ''}`; }).join('')}
  </section>` : ''}
  ${c.blocks ? `<section class="c-blocks${c.blocks.length > 1 ? ' is-numbered' : ''}">
    ${c.blocks.length > 1 ? `<nav class="c-index fade" aria-label="Projects on this page"><ol style="--n:${c.blocks.length}">${c.blocks.map((b, bi) => `
      <li><a href="#project-${bi + 1}"><span class="c-index-n">${String(bi + 1).padStart(2, '0')}</span><span class="c-index-t">${esc(b.title)}</span><span class="c-index-c">${esc(b.label)}</span></a></li>`).join('')}
    </ol></nav>` : ''}
    ${c.blocks.map((b, bi) => `
    <article class="c-block${b.film ? ' has-film' : ''}" id="project-${bi + 1}">
      <header class="c-block-head fade">
        ${c.blocks.length > 1 ? `<span class="c-block-n" aria-hidden="true">${String(bi + 1).padStart(2, '0')}</span>` : ''}
        <div><p class="label">${esc(b.label)}</p><h2 class="c-block-t">${esc(b.title)}</h2></div>
      </header>
      ${b.overview ? `<p class="c-block-over fade">${fill(b.overview)}</p>` : ''}
      ${b.text ? `<p class="c-block-text fade">${fill(b.text)}</p>` : ''}
      ${b.line ? `<p class="c-block-line fade">${esc(b.line)}</p>` : ''}
      ${b.film ? filmHTML(b, bi) : ''}
      ${b.social ? socialHTML(b, bi) : ''}
      ${b.web ? webHTML(b) : ''}
      ${b.spots ? spotsHTML(b, bi) : ''}
      ${b.campaign ? `<div class="c-part-head fade"><h3 class="c-part-t">${esc(b.campaign.label)}</h3></div>` : ''}
      ${b.points ? `<div class="c-points fade">${b.points.map(([h, t]) => `<div><h3 class="label">${esc(h)}</h3><p>${fill(t)}</p></div>`).join('')}</div>` : ''}
      ${b.list ? `<div class="c-list fade"><h3 class="label">${esc(b.list.label)}</h3><ul>${b.list.items.map((t) => `<li>${fill(t)}</li>`).join('')}</ul></div>` : ''}
      ${b.figs ? `<div class="c-figs fade">${b.figs.map(([n, w, h, cap], k) => `<figure style="--a:${(w / h).toFixed(4)}"><button class="c-fig-btn" data-b="${bi}" data-f="${k}" aria-label="Open ${esc(cap)}"><img src="assets/img/work/ai/${n}.jpg" alt="${esc(cap)}" width="${w}" height="${h}" loading="lazy"></button><figcaption>${esc(cap)}</figcaption></figure>`).join('')}</div>` : ''}
      ${b.note ? `<p class="c-block-note fade">${fill(b.note)}</p>` : ''}
      ${b.film ? '' : galleryHTML(b, bi)}
      ${b.parts ? partsHTML(b, bi) : ''}
      ${b.team ? `<p class="c-block-team fade"><span class="label">Team</span> ${esc(b.team)}</p>` : ''}
      ${b.campaign && b.campaign.result ? `<p class="c-block-result fade">${fill(b.campaign.result)}</p>` : ''}
    </article>`).join('')}</section>` : ''}
  ${c.brief ? `<section class="c-brief">${c.brief.map(([h, t]) => `<div class="fade"><h2 class="label">${esc(h)}</h2><p>${fill(t)}</p></div>`).join('')}</section>` : ''}
  ${c.modules ? c.modules.map(moduleHTML).join('') : ''}
  ${c.credits ? `<p class="c-credits fade">${fill(c.credits)}</p>` : ''}
  ${c.slides ? `<section class="c-slides">${c.slides.map(([src, cap]) => `<figure class="fade"><img src="${esc(src)}" alt="${esc(cap)}" loading="lazy"><figcaption>${esc(cap)}</figcaption></figure>`).join('')}</section>` : ''}
  ${c.awards ? awardsHTML(c.awards) : ''}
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

// cover: placeholder art if no image yet (a page with cover: false has none)
const cover = document.getElementById('cover');
const img = cover?.querySelector('img');
cover?.classList.toggle('is-ph', !p.img);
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
    const b = c.blocks[+el.dataset.b], W = el.clientWidth, target = innerWidth < 760 ? 96 : (b.galleryHeight || 150);
    if (!b.gallery) return;
    const items = b.gallery.map((g, k) => [...g, k]);
    // oneRow (a film's keyframes): all in a single strip, like frames of film, when there is room for it
    const rows = b.oneRow && innerWidth >= 760 ? [[items, (W - 8 * (items.length - 1)) / items.reduce((a, it) => a + it[1] / it[2], 0)]] : rowsFor(items, W, target);
    el.innerHTML = rows.map(([r, h]) => `<div class="c-jrow">${r.map(([n, w, hh, k]) => `
      <button class="c-thumb" data-b="${el.dataset.b}" data-k="${k}" style="width:${Math.floor((w / hh) * h)}px;height:${Math.floor(h)}px" aria-label="Open image ${k + 1} of ${b.gallery.length}, ${esc(b.title)}"><img src="assets/img/work/ai/thumbs/${n}.jpg" alt="" loading="lazy"></button>`).join('')}</div>`).join('');
    el.querySelectorAll('.c-thumb').forEach((t) => t.addEventListener('click', () => {
      openPhotos(b.gallery.map(([n]) => ({ src: `assets/img/work/ai/${n}.jpg`, title: b.title })), +t.dataset.k);
    }));
  });
  document.querySelectorAll('.c-strip-item').forEach((t) => t.addEventListener('click', () => {
    const b = c.blocks[+t.dataset.b];
    openPhotos(b.gallery.map(([n]) => ({ src: `assets/img/work/ai/${n}.jpg`, title: b.galleryLabel || b.title })), +t.dataset.k);
  }));
  document.querySelectorAll('.c-spot-btn').forEach((t) => t.addEventListener('click', () => {
    const sp = c.blocks[+t.dataset.b].spots[+t.dataset.s];
    openPhotos(sp.frames.map(([n]) => ({ src: `assets/img/work/ai/${n}.jpg`, title: `${sp.title} · ${sp.pitch}` })), +t.dataset.f);
  }));
  document.querySelectorAll('.c-social-btn').forEach((t) => t.addEventListener('click', () => {
    const s = c.blocks[+t.dataset.b].social;
    openPhotos(s.slides.map(([n, , , cap]) => ({ src: `assets/img/work/ai/${n}.jpg`, title: cap })), +t.dataset.k);
  }));
  document.querySelectorAll('.c-proc-btn').forEach((t) => t.addEventListener('click', () => {
    const s = c.blocks[+t.dataset.b].social;
    openPhotos(s.process.map(([n, , , cap]) => ({ src: `assets/img/work/ai/${n}.jpg`, title: cap })), +t.dataset.k);
  }));
  document.querySelectorAll('.c-part-btn').forEach((t) => t.addEventListener('click', () => {
    const pt = c.blocks[+t.dataset.b].parts[+t.dataset.p];
    openPhotos(pt.frames.map(([n, , , cap]) => ({ src: `assets/img/work/ai/${n}.jpg`, title: cap })), +t.dataset.k);
  }));
  document.querySelectorAll('.c-fig-btn').forEach((t) => t.addEventListener('click', () => {
    const b = c.blocks[+t.dataset.b];
    openPhotos(b.figs.map(([n, , , cap]) => ({ src: `assets/img/work/ai/${n}.jpg`, title: cap })), +t.dataset.f);
  }));
  let lastW = 0;
  new ResizeObserver(() => { const w = document.querySelector('.c-jrows')?.clientWidth || 0; if (Math.abs(w - lastW) > 4) { lastW = w; layout(); } }).observe(document.querySelector('.c-blocks'));
}

// talks: a click swaps the thumbnail for the YouTube player (one playing at a time; nothing loads before a click)
let playing = null;
const stopTalk = () => { if (playing) { playing.el.innerHTML = playing.html; playing.el.classList.remove('on'); playing = null; } };
document.querySelectorAll('.c-talk-video').forEach((el) => el.addEventListener('click', (e) => {
  if (!e.target.closest('.c-talk-play')) return;
  const mod = c.modules[+el.dataset.m], k = +el.dataset.k;
  // a talk (TEDx) or a plain film ([YouTube id, title])
  const [vid, title] = mod.talks ? [mod.talks[k].id, `${mod.talks[k].title} | ${mod.talks[k].name} | TEDxXuhui Youth`] : mod.items[k];
  stopTalk();
  playing = { el, html: el.innerHTML };
  el.classList.add('on');
  el.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${vid}?autoplay=1&rel=0" title="${esc(title)}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
}));
// posters (from a talk) and photos open full size, a section at a time
document.querySelectorAll('.c-talk-poster, .c-talk-poster-link, .c-pbtn:not(.c-one):not(.c-gal-btn)').forEach((b) => b.addEventListener('click', () => {
  const m = c.modules[+b.dataset.m];
  const list = m.kind === 'talks'
    ? m.talks.map((t) => ({ src: `${base}poster-${t.poster}.jpg`, title: `${t.name} · ${t.zh}` }))
    : m.photos.map(([n, , , alt]) => ({ src: `${base}${n}.jpg`, title: alt }));
  openPhotos(list, +b.dataset.k);
}));

// strip arrows (AI page keyframes, gallery strips): move by most of the strip's width
document.querySelectorAll('.c-strip-go').forEach((g) => g.addEventListener('click', () => {
  const strip = g.closest('.c-strip-group').querySelector('.c-strip');
  strip.scrollBy({ left: +g.dataset.dir * strip.clientWidth * 0.8, behavior: reduced ? 'auto' : 'smooth' });
}));
// the live website: render it at desktop size, then scale it to the frame's width
document.querySelectorAll('.c-site-view').forEach((v) => {
  const fit = () => v.style.setProperty('--s', (v.clientWidth / 1440).toFixed(4));
  fit(); new ResizeObserver(fit).observe(v);
});
document.querySelectorAll('.c-gal-btn').forEach((b) => b.addEventListener('click', () => {
  const row = c.modules[+b.dataset.m].rows[+b.dataset.r];
  openPhotos(row.photos.map(([n, , , alt]) => ({ src: `${base}${n}.jpg`, title: alt })), +b.dataset.k);
}));
if (c.page === 'absolut') initAbsolut();
document.querySelectorAll('.ab-phone').forEach((b) => b.addEventListener('click', () => openPhotos(PHONES, +b.dataset.k)));
document.querySelectorAll('.c-award-btn').forEach((b) => b.addEventListener('click', () => {
  const { photo, items } = c.awards;
  openPhotos([{ src: `${base}${photo[0]}.jpg`, title: photo[3] }, ...items.map(([t, , n]) => ({ src: `${base}${n}.jpg`, title: `Certificate of Achievement: ${t}` }))], +b.dataset.k);
}));
document.querySelectorAll('.c-one').forEach((b) => b.addEventListener('click', () => {
  if (b.dataset.s != null || b.dataset.mp != null) {
    const sm = b.dataset.s != null ? c.sections[+b.dataset.s] : c.modules[+b.dataset.mp];
    const [n, , , alt] = sm.photo || sm.team.photo;
    return openPhotos([{ src: `${base}${n}.jpg`, title: alt }], 0);
  }
  const m = c.modules[+b.dataset.m];
  openPhotos(m.items.map((it) => ({ src: `${base}${it.photo[0]}.jpg`, title: it.photo[3] })), +b.dataset.k);
}));

// live websites: the embedded site starts loading a little before it scrolls into view (never on phones, which get a
// link instead). A click on the cover hands the mouse to the site; leaving the frame gives the page back.
const narrow = matchMedia('(max-width: 760px)');
const loadEmbed = (f) => { if (!f.src) f.src = f.dataset.src; };
const eio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !narrow.matches) { loadEmbed(e.target); eio.unobserve(e.target); } }), { rootMargin: '600px 0px' });
document.querySelectorAll('.c-web-view').forEach((v) => {
  const f = v.querySelector('.c-web-embed');
  eio.observe(f);
  v.querySelector('.c-web-cover').addEventListener('click', (e) => {
    if (narrow.matches) return;
    e.preventDefault();
    loadEmbed(f);
    v.classList.add('is-live');
    f.tabIndex = 0;
    f.focus();
  });
  v.addEventListener('mouseleave', () => v.classList.remove('is-live'));
});
// a window that widens past phone size looks again (observing anew reports whether the frame is near the screen)
narrow.addEventListener('change', () => document.querySelectorAll('.c-web-embed').forEach((f) => { eio.unobserve(f); if (!f.src) eio.observe(f); }));

document.querySelectorAll('.c-film').forEach((box) => box.querySelector('.c-film-play').addEventListener('click', (e) => {
  const blk = c.blocks[+box.dataset.b], f = blk.film || blk.social;
  const v = document.createElement('video');
  v.src = encodeURI(f.file); v.poster = f.poster; v.controls = true; v.autoplay = true; v.playsInline = true;
  v.className = 'c-video';
  box.appendChild(v); e.currentTarget.remove();
}));

// channel archive: a dialog over the page, one channel at a time, with the other channels a click away.
// Opens from a channel card or a link like #channel-linkedin; closes with Esc, the close button or a click outside.
const distMod = (c.modules || []).find((m) => m.kind === 'distribution');
if (distMod) {
  const chans = distMod.channels;
  const arch = document.createElement('div');
  arch.className = 'c-arch'; arch.hidden = true;
  arch.innerHTML = `<div class="c-arch-panel" role="dialog" aria-modal="true" aria-labelledby="archTitle"><div class="c-arch-inner"></div></div>`;
  document.body.appendChild(arch);
  const inner = arch.querySelector('.c-arch-inner');
  let current = -1, lastFocus = null;
  // a record: picture (a real screenshot, or a typographic card), what it is, who, when, a line, the original link
  const recordHTML = (r, ch) => `
    <article class="c-rec">
      ${r.img ? `<a class="c-rec-thumb" href="${esc(r.url)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="assets/img/work/berkeley/archive/${esc(r.img)}.jpg" alt="" loading="lazy"></a>`
        : `<div class="c-rec-thumb is-text" aria-hidden="true"><span class="c-rec-q">${esc(r.title || r.label)}</span><span class="c-rec-qorg">${esc(r.org)}</span></div>`}
      <p class="c-rec-type">${esc(r.type)}</p>
      <h4 class="c-rec-org">${esc(r.title || r.org)}</h4>
      <p class="c-rec-label">${esc(r.title ? r.org : r.label)}${r.date ? ` · ${esc(r.date)}` : ''}</p>
      <p class="c-rec-desc">${fill(r.desc)}</p>
      <p class="c-rec-foot"><span class="c-rec-badge">${r.page ? 'Public · organization page' : 'Public link'}</span>
        <span class="c-rec-links">${r.profile ? `<a class="c-rec-sec" href="${esc(r.profile)}" target="_blank" rel="noopener">Author profile</a>` : ''}<a href="${esc(r.url)}" target="_blank" rel="noopener">${r.page ? 'Open organization page' : esc(ch.linkText || 'View original')} <span aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span></a></span></p>
    </article>`;
  const render = (k) => {
    const ch = chans[k];
    inner.innerHTML = `
      <div class="c-arch-top">
        <nav class="c-arch-tabs" aria-label="Channels">${chans.map((x, j) => `<button class="c-arch-tab" data-c="${j}" ${j === k ? 'aria-current="true"' : ''}>${esc(x.name)}</button>`).join('')}</nav>
        <button class="c-arch-close" aria-label="Close the archive">×</button>
      </div>
      <header class="c-arch-head">
        <span class="c-chan-icon" aria-hidden="true">${iconHTML(ch.icon)}</span>
        <div><p class="label">Campaign distribution archive</p><h2 class="c-arch-title" id="archTitle">${esc(ch.name)}</h2></div>
      </header>
      ${ch.introTitle ? `<p class="c-arch-sub">${esc(ch.introTitle)}</p>` : ''}
      ${distMod.archiveNote ? `<p class="c-arch-note">${fill(distMod.archiveNote)}</p>` : ''}
      <p class="c-arch-intro">${fill(ch.intro)}</p>
      ${ch.introMore ? `<p class="c-arch-intro">${fill(ch.introMore)}</p>` : ''}
      ${ch.scope ? `<p class="c-arch-scope">${esc(ch.scope)}</p>` : ''}
      ${(ch.groups || []).map((g, gi) => `
        <section class="c-arch-group"><h3 class="label">${ch.numbered ? `<span class="c-arch-num">${String(gi + 1).padStart(2, '0')}</span>` : ''}${esc(g.label)}</h3><div class="c-recs">${g.records.map((r) => recordHTML(r, ch)).join('')}</div></section>`).join('')}
      ${ch.crossRef ? `<p class="c-arch-xref">${esc(ch.crossRef[0])} <a href="${esc(ch.crossRef[1])}" target="_blank" rel="noopener">View the official recap <span aria-hidden="true">↗</span></a></p>` : ''}
      ${ch.internal ? `
        <section class="c-arch-group c-arch-internal">
          <h3 class="label">${ch.internal.private ? 'Private Community Distribution — Internal Evidence' : 'Internal record'}</h3>
          <p class="c-arch-int-note">${ch.internal.private ? 'Recorded as shared in the team’s distribution tracker. No public links; private conversations are not shown.' : 'Recorded as posted in the team’s distribution tracker. No public link is shown for these.'}</p>
          <ul class="c-arch-orgs">${ch.internal.orgs.map((o) => `<li>${esc(o)}</li>`).join('')}${ch.internal.more ? `<li class="more">${esc(ch.internal.more)}</li>` : ''}</ul>
        </section>` : ''}`;
    inner.querySelectorAll('.c-arch-tab').forEach((t) => t.addEventListener('click', () => { show(+t.dataset.c); inner.querySelector(`.c-arch-tab[data-c="${t.dataset.c}"]`)?.focus(); }));
    inner.querySelector('.c-arch-close').addEventListener('click', close);
    arch.querySelector('.c-arch-panel').scrollTop = 0;
  };
  const show = (k) => {
    current = k; render(k);
    history.replaceState(null, '', `#channel-${chans[k].id}`);
  };
  const open = (k, from) => {
    lastFocus = from || document.activeElement;
    arch.hidden = false; document.documentElement.classList.add('c-locked');
    show(k);
    requestAnimationFrame(() => { arch.classList.add('on'); inner.querySelector('.c-arch-close').focus(); });
  };
  function close() {
    if (arch.hidden) return;
    arch.classList.remove('on'); arch.hidden = true; current = -1;
    document.documentElement.classList.remove('c-locked');
    history.replaceState(null, '', location.pathname + location.search);
    lastFocus?.focus?.();
  }
  document.querySelectorAll('.c-chan').forEach((b) => b.addEventListener('click', () => open(+b.dataset.c, b)));
  arch.addEventListener('click', (e) => { if (e.target === arch) close(); });
  addEventListener('keydown', (e) => {
    if (arch.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'Tab') { // keep focus inside the dialog
      const f = [...arch.querySelectorAll('a[href]:not([tabindex="-1"]), button')].filter((el) => el.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  const fromHash = () => {
    const m = /^#channel-(.+)$/.exec(location.hash); const k = m ? chans.findIndex((x) => x.id === m[1]) : -1;
    if (k >= 0 && k !== current) { if (arch.hidden) open(k, document.querySelector(`.c-chan[data-c="${k}"]`)); else show(k); }
  };
  addEventListener('hashchange', fromHash); fromHash();
}

// the film plays right where its cover gathered
const playBtn = document.getElementById('coverPlay');
if (playBtn) playBtn.addEventListener('click', () => {
  const v = document.createElement('video');
  v.src = encodeURI(c.video.file); v.poster = c.video.poster; v.controls = true; v.autoplay = true; v.playsInline = true;
  v.className = 'c-video';
  cover.appendChild(v); playBtn.remove(); cover.classList.add('playing');
});
if (cover && !p.img) {
  const cv = document.createElement('canvas'); cv.width = 1600; cv.height = 900;
  const x = cv.getContext('2d');
  const g = x.createLinearGradient(0, 0, 1600, 900); g.addColorStop(0, '#23476D'); g.addColorStop(.55, '#101C39'); g.addColorStop(1, '#070B16');
  x.fillStyle = g; x.fillRect(0, 0, 1600, 900);
  img.src = cv.toDataURL('image/jpeg', .9);
}

// the cover gathers from dots on arrival, with the gold dot as its seal
if (c.page && !reduced) { // its own layout: only the night sky behind it
  const field = new DotField(document.getElementById('dots'), document.getElementById('gold'));
  addEventListener('resize', () => field.resize());
  field.start();
} else if (!cover) { /* no cover, no gathering */ }
else if (reduced) cover.classList.toggle('ph-on', !p.img);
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
