// Shared page chrome: header (logo, name, nav, Work dropdown), mobile menu, letter-roll hovers, and Nova.
import { LINKS, PROJECTS, roleOf } from './content.js';
import { Nova } from './nova.js';
import { NovaGuide } from './nova-guide.js';
import { crystalS } from './logo-crystal.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// a project's full name: [brackets] mark the letters that make its short name, which are lit (<b>)
export const fullName = (s) => esc(s).replace(/\[([^\]]+)\]/g, '<b>$1</b>');
export const plainName = (s) => s.replace(/[[\]]/g, '');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Scarlett's mark: 徐 written with rounded strokes, an S woven through it.
// Stroke order matters: some grey strokes pass under the S, some over it.
const LOGO = `
<svg class="logo" viewBox="160 72 616 794" aria-hidden="true">
  <path class="a" d="M560 272V450"/><path class="a" d="M560 402H722"/><path class="a" d="M545 460V600"/>
  <path class="s" d="M708 212C708 160 645 127 560 127C470 127 414 180 414 245C414 300 470 340 590 420C660 470 722 520 722 610C722 690 680 730 620 730L505 730C455 730 425 700 425 650V470"/>
  <path class="a" d="M417 272H721"/><path class="a" d="M640 570V744"/><path class="a" d="M545 600V738A74 74 0 0 0 619 812H707"/>
  <path class="a" d="M213 125H326V150C326 205 225 205 225 290V812"/><path class="a" d="M325 336V812"/>
</svg>`.replace(/<path /g, '<path pathLength="1" ');

// the logo is written stroke by stroke: [path index in the SVG, delay ms, duration ms]
// 彳 first, then the right side top to bottom, and the S last, in one long stroke
const STROKE_ORDER = [[7, 0, 560], [8, 170, 420], [4, 330, 440], [0, 430, 320], [1, 520, 360], [2, 600, 200], [6, 780, 520], [5, 900, 300], [3, 1020, 1150]];

// wrap every letter so it can roll on hover. Letters alternate: one rolls up, the next rolls down
// (a copy of each letter waits just below or just above it, as a text-shadow)
export function splitRoll(el) {
  let i = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        for (const c of n.data) {
          if (!c.trim()) { frag.appendChild(document.createTextNode(c)); continue; }
          const s = document.createElement('span');
          s.className = i % 2 ? 'ch dn' : 'ch'; s.textContent = c; s.style.setProperty('--i', i++);
          frag.appendChild(s);
        }
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.classList.contains('ch')) walk(n);
    });
  };
  walk(el);
}

export function initChrome({ home = '' } = {}) {
  const resume = LINKS.resume;

  // the S and the X are italic; on hover they turn upright, the S rolling up and the X rolling down
  const turn = (c, dir) => `<span class="cw cw-${dir}" aria-hidden="true"><span class="cb"><i>${c}</i><b>${c}</b></span></span>`;
  const head = document.getElementById('siteHead');
  head.innerHTML = `
    <a class="mark" href="${home}#top" aria-label="Scarlett Xu, home">${LOGO}<span class="mark-name" aria-hidden="true">${turn('S', 'up')}carlett ${turn('X', 'down')}u</span></a>
    <nav class="site-nav" aria-label="Main">
      <div class="has-menu">
        <a class="nav-link" href="${home}#work" aria-haspopup="true" aria-expanded="false"><span class="roll">Work</span><svg class="caret" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4"/></svg></a>
        <div class="dropdown" role="menu" aria-label="Work">
          ${PROJECTS.map((p) => `<a href="case.html?p=${p.id}" role="menuitem"><span class="dd-name">${esc(p.name)}</span><span class="dd-line">${esc(roleOf(p))}</span></a>`).join('')}
        </div>
      </div>
      <a class="nav-link" href="${home}#about"><span class="roll">About</span></a>
      <a class="nav-link" href="photo-film.html"><span class="roll">Photo &amp; Film</span></a>
      <a class="nav-link" href="${home}#contact"><span class="roll">Contact</span></a>
      <a class="nav-link" href="${resume}" target="_blank" rel="noopener"><span class="roll">Résumé</span></a>
    </nav>
    <button class="menu-btn" id="menuBtn" aria-expanded="false" aria-controls="menu"><span class="roll">Menu</span></button>`;

  const menu = document.getElementById('menu');
  menu.innerHTML = `
    <button class="close" id="menuClose">Close</button>
    <a href="${home}#work">Work</a><a href="${home}#about">About</a><a href="photo-film.html">Photo &amp; Film</a><a href="${home}#contact">Contact</a><a href="${resume}" target="_blank" rel="noopener">Résumé</a>`;

  document.querySelectorAll('.roll').forEach(splitRoll);

  // logo: written stroke by stroke on arrival; the S is rewritten when you hover the name
  const svg = head.querySelector('.logo');
  const paths = [...svg.querySelectorAll('path')];
  const draw = (p, delay, dur) => p.animate(
    [{ strokeDashoffset: 1.02, opacity: 0, offset: 0 }, { opacity: 1, offset: 0.06 }, { strokeDashoffset: 0, opacity: 1 }],
    { duration: dur, delay, easing: 'cubic-bezier(.45,.05,.25,1)', fill: 'backwards' },
  );
  if (!reduced) STROKE_ORDER.forEach(([k, d, dur]) => draw(paths[k], 300 + d, dur));
  // hover: the S is rewritten, then golden starlight flows through it (logo-crystal.js);
  // the strokes after the S in the SVG (4–8) are drawn over it, and stay over its light
  const crystal = crystalS(paths[3], { reduced, rewrite: () => draw(paths[3], 0, 900), over: paths.slice(4) });
  const mark = head.querySelector('.mark');
  mark.addEventListener('pointerenter', (e) => crystal.enter(e.pointerType));
  mark.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') crystal.leave(); });

  // Work dropdown: opens on hover (CSS); on touch, the first tap opens it instead of jumping
  const nav = head.querySelector('.site-nav');
  const item = nav.querySelector('.has-menu');
  const workLink = item.querySelector('.nav-link');
  const setOpen = (v) => { item.classList.toggle('open', v); workLink.setAttribute('aria-expanded', v); };
  item.addEventListener('mouseenter', () => workLink.setAttribute('aria-expanded', 'true'));
  item.addEventListener('mouseleave', () => setOpen(false));
  workLink.addEventListener('click', (e) => {
    if (matchMedia('(hover: none)').matches && !item.classList.contains('open')) { e.preventDefault(); setOpen(true); }
  });
  item.querySelectorAll('.dropdown a').forEach((a) => a.addEventListener('click', (e) => {
    setOpen(false); a.blur();
    // on the home page, filter the Work grid in place instead of reloading the page
    if (home) return;
    e.preventDefault();
    const k = a.dataset.focus;
    if (k) { dispatchEvent(new CustomEvent('nova:focus', { detail: k })); return; }
    history.pushState(null, '', `${location.pathname}#work`);
    dispatchEvent(new PopStateEvent('popstate'));
    document.getElementById('work')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  }));
  document.addEventListener('click', (e) => { if (!item.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { setOpen(false); setMenu(false); } });

  // mobile menu
  const menuBtn = document.getElementById('menuBtn');
  const setMenu = (open) => { menu.classList.toggle('open', open); menu.setAttribute('aria-hidden', !open); menuBtn.setAttribute('aria-expanded', open); };
  menuBtn.addEventListener('click', () => setMenu(true));
  document.getElementById('menuClose').addEventListener('click', () => setMenu(false));
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  // Nova
  // Nova and her guide panel: a click opens the panel, a drag only moves her
  let guide = null;
  const novaEl = document.getElementById('nova');
  novaEl.setAttribute('aria-haspopup', 'dialog');
  novaEl.setAttribute('aria-expanded', 'false');
  novaEl.setAttribute('aria-controls', 'novaGuide');
  novaEl.setAttribute('aria-label', 'Nova, Scarlett’s AI companion. Press to open her guide, or drag her around.');
  const nova = new Nova(novaEl, {
    reduced,
    onToggle: (o) => guide && guide.toggle(o),
    onMoved: () => guide && guide.position(),
    onDropped: () => guide && guide.onDrop(),
  });
  guide = new NovaGuide(nova, { reduced });
  return { nova, guide };
}
