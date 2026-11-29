// Nova's guide panel: fixed questions, short answers, a few small games, and one secret.
// No language model: everything comes from GUIDE and SECRET in content.js, a little randomness, and this round's state.
// The panel shows one thing at a time (the current answer, what goes with it, and the next choices);
// earlier answers go into a History list that starts closed.
// The round (js/nova-round.js) carries across pages of the site and starts over when any page is reloaded.
import { GUIDE, FOCUS, LINKS, PROJECTS, PHOTOS, SECRET } from './content.js';
import { round, TIMES } from './nova-round.js';
import { openPhotos, openFilm } from './lightbox.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const photoBySlug = (slug) => PHOTOS.find((p) => p.src.endsWith(`/${slug}.jpg`));
const thumb = (src) => src.replace('/photos/', '/photos/thumbs/');
const projectBy = (id) => PROJECTS.find((p) => p.id === id);
const F = GUIDE.fun;
const MAX_HIST = 20;
const STAR_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.6 6.1 6.6.6-5 4.4 1.5 6.5L12 16.7 6.3 20.1l1.5-6.5-5-4.4 6.6-.6z"/></svg>';
// Remember the stars: six stars on a small sky (percent of the board), and how many flashes each round has
const SKY = [[12, 66], [27, 26], [45, 72], [59, 32], [77, 70], [89, 26]];
const MEM_LEN = [3, 4, 5];
const STAR_GOAL = 3;
const FUN_MOVES = ['dance', 'sing', 'party', 'observe', 'oops', 'whisper'];

export class NovaGuide {
  constructor(nova, { reduced = false } = {}) {
    this.nova = nova;
    this.reduced = reduced;
    this.isOpen = false;
    this.game = null;          // { kind: 'star' | 'mem', … } while a game is running
    this.timers = new Set();   // every timeout a game sets, so stopping clears them all
    this.frozen = false;       // the panel stays put while Nova runs after stars
    this.kb = false;           // last interaction came from the keyboard
    this.normalize();
    this.build();
    round.on((type) => this.onRound(type));
  }

  get st() { return round.st; }
  save() { round.save(); }

  // a game can't continue on another page: show its menu instead
  normalize() {
    const v = this.st.view || {};
    if ((v.kind === 'star' && v.state === 'play') || (v.kind === 'mem' && (v.state === 'show' || v.state === 'input'))) {
      this.st.view = { kind: 'intro', entry: 'fun' };
    }
    if (!this.st.view) this.st.view = { kind: 'greet' };
  }

  // ───────── DOM ─────────
  build() {
    const el = document.createElement('div');
    el.className = 'ng';
    el.id = 'novaGuide';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Nova, your guide to this site');
    el.hidden = true;
    el.innerHTML = `
      <div class="ng-log">
        <div class="ng-hist" hidden>
          <button class="ng-hist-btn" aria-expanded="false" aria-controls="ngHistList">History</button>
          <ol class="ng-hist-list" id="ngHistList" hidden></ol>
        </div>
        <div class="ng-stage" aria-live="polite"></div>
      </div>
      <div class="ng-choices" role="group" aria-label="Choices"></div>
      <div class="ng-tabs" role="group" aria-label="Topics">
        ${GUIDE.entries.map((e) => `<button class="ng-tab" data-entry="${e.id}">${esc(e.label)}<span class="ng-dot" aria-hidden="true"></span><span class="ng-sr" hidden>, something new</span></button>`).join('')}
      </div>
      <div class="ng-foot">
        <a href="${esc(LINKS.resume)}" target="_blank" rel="noopener">Résumé</a>
        <a href="${esc(LINKS.contact)}" data-contact>Get in touch</a>
        <button class="ng-close" aria-label="Close">Close</button>
      </div>`;
    document.body.appendChild(el);
    this.el = el;
    this.logEl = el.querySelector('.ng-log');
    this.stageEl = el.querySelector('.ng-stage');
    this.choicesEl = el.querySelector('.ng-choices');
    this.histEl = el.querySelector('.ng-hist');
    this.histList = el.querySelector('.ng-hist-list');
    this.histBtn = el.querySelector('.ng-hist-btn');
    this.funTab = el.querySelector('.ng-tab[data-entry="fun"]');

    // the secret's invitation: a small bubble beside Nova, never the whole panel
    const bub = document.createElement('div');
    bub.className = 'ng-bub';
    bub.hidden = true;
    bub.setAttribute('role', 'region');
    bub.setAttribute('aria-label', 'A message from Nova');
    bub.innerHTML = `<p aria-live="polite">${esc(SECRET.ask)}</p>
      <div class="ng-bub-acts"><button class="ng-q" data-bub="yes">${esc(SECRET.yes)}</button><button class="ng-q" data-bub="no">${esc(SECRET.no)}</button></div>`;
    document.body.appendChild(bub);
    this.bub = bub;

    el.querySelectorAll('.ng-tab').forEach((b) => b.addEventListener('click', () => this.enter(b.dataset.entry)));
    el.querySelector('.ng-close').addEventListener('click', () => this.close(true));
    el.querySelector('[data-contact]').addEventListener('click', () => this.close(false));
    this.histBtn.addEventListener('click', () => {
      const open = this.histList.hidden;
      this.histList.hidden = !open;
      this.histBtn.setAttribute('aria-expanded', open);
    });
    this.choicesEl.addEventListener('click', (e) => { const b = e.target.closest('button[data-to]'); if (b) this.go(b.dataset.to, b.textContent); });
    this.stageEl.addEventListener('click', (e) => this.onStageClick(e));
    bub.addEventListener('click', (e) => { const b = e.target.closest('button[data-bub]'); if (b) this.answerBubble(b.dataset.bub === 'yes'); });

    el.addEventListener('keydown', (e) => { if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') this.kb = true; });
    addEventListener('pointerdown', () => { this.kb = false; }, true);
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || document.querySelector('.lb.open')) return;
      if (this.isOpen) this.close(true);
      else if (!this.bub.hidden) this.answerBubble(false);
    });
    document.addEventListener('pointerdown', (e) => {
      if (!this.isOpen) return;
      const t = e.target;
      if (el.contains(t) || this.nova.el.contains(t) || t.closest('.ng-star') || t.closest('.lb') || t.closest('.ng-bub')) return;
      this.close(false);
    });
    addEventListener('resize', () => this.position());
  }

  // ───────── open / close ─────────
  toggle({ keyboard } = {}) {
    if (keyboard) this.kb = true;
    this.isOpen ? this.close(true) : this.open();
  }

  open() {
    if (this.isOpen) return;
    // she was about to tell you something: the panel opens on that question
    if (!this.bub.hidden) { this.hideBubble(); this.setView({ kind: 'secretAsk' }, { entry: 'meet' }); }
    this.isOpen = true;
    this.el.hidden = false;
    this.histList.hidden = true;
    this.histBtn.setAttribute('aria-expanded', 'false');
    this.render(false);
    this.position();
    requestAnimationFrame(() => this.el.classList.add('open'));
    this.nova.setPanel(true);
    this.nova.el.setAttribute('aria-expanded', 'true');
    this.focusNext();
  }

  close(refocus) {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.el.classList.remove('open');
    this.el.hidden = true;
    if (this.stopGames()) this.st.view = { kind: 'intro', entry: 'fun' };
    if (FUN_MOVES.includes(this.nova.act)) this.nova.cancel();
    this.nova.setPanel(false);
    this.nova.el.setAttribute('aria-expanded', 'false');
    this.save();
    if (refocus) this.nova.el.focus({ preventScroll: true });
  }

  // keep the panel next to Nova and inside the screen; a steady height, so the conversation always has room
  position() {
    this.placeBubble();
    if (!this.isOpen || this.frozen) return;
    const el = this.el, n = this.nova.rect(), W = innerWidth, H = innerHeight, m = 12, top = 72;
    const narrow = W < 640;
    const width = narrow ? W - m * 2 : Math.min(360, W - m * 2);
    const spaceAbove = n.y - 10 - top, spaceBelow = H - (n.y + n.h) - 10 - m, spaceLeft = n.x - 10 - m;
    const want = narrow ? 460 : 540;
    let x, y, h;
    if (spaceAbove >= 340 || (narrow && spaceAbove >= spaceBelow)) {
      h = Math.min(want, spaceAbove);
      y = n.y - 10 - h;
      x = narrow ? m : Math.min(Math.max(n.x + n.w - width, m), W - width - m);
    } else if (!narrow && spaceLeft >= width) {
      h = Math.min(want, H - top - m);
      x = n.x - 10 - width;
      y = Math.min(Math.max(n.y + n.h - h, top), H - m - h);
    } else {
      h = Math.min(want, spaceBelow);
      y = n.y + n.h + 10;
      x = narrow ? m : Math.min(Math.max(n.x + n.w - width, m), W - width - m);
    }
    Object.assign(el.style, { width: `${width}px`, height: `${Math.round(h)}px`, left: `${Math.round(x)}px`, top: `${Math.round(Math.max(top, y))}px` });
    this.fitSecret();
  }

  // ───────── views ─────────
  // A view is a small, saveable description of what the panel shows. setView replaces the current one.
  setView(v, { entry, anim = true } = {}) {
    const h = this.histItem(this.st.view);
    if (h) { this.st.hist.push(h); if (this.st.hist.length > MAX_HIST) this.st.hist.splice(0, this.st.hist.length - MAX_HIST); }
    if (entry !== undefined) this.st.entry = entry;
    this.st.view = v;
    this.save();
    if (this.isOpen) { this.render(anim); this.focusNext(); }
  }

  // change the current view in place (a count going up, a photo revealed): no transition
  patchView(patch) {
    Object.assign(this.st.view, patch);
    this.save();
    if (this.isOpen) this.render(false, true);
  }

  histItem(v) {
    if (!v || !v.q) return null;
    const d = this.viewData(v);
    return { q: v.q, a: d.lines.join(' ') };
  }

  funChoices() {
    return F.actions.filter((a) => a.id !== 'mem' || this.memUnlocked()).map((a) => [`fun:${a.id}`, a.q]);
  }

  // what a view says, links to and offers next
  viewData(v) {
    const d = { lines: [], projects: [], links: [], focus: null, choices: [] };
    const E = GUIDE.explore, M = GUIDE.meet;
    switch (v.kind) {
      case 'greet': d.lines = [GUIDE.greet]; d.choices = GUIDE.entries.map((e) => [`entry:${e.id}`, e.label]); break;
      case 'intro':
        d.lines = [GUIDE[v.entry].intro];
        if (v.entry === 'explore') d.choices = E.questions.map((q) => [`explore:${q.id}`, q.q]);
        if (v.entry === 'meet') {
          // first "Who are you?", then the rest; the secret stays here once she has offered it
          d.choices = this.st.asked.includes('who') ? M.questions.map((q) => [`meet:${q.id}`, q.q]) : [['meet:who', M.questions[0].q]];
          if (this.st.secret !== 'locked') d.choices.push(['secret:show', SECRET.again]);
        }
        if (v.entry === 'fun') d.choices = this.funChoices();
        break;
      case 'explore': {
        const parent = E.questions.find((q) => (q.more || []).some((x) => x.id === v.id));
        const q = E.questions.find((x) => x.id === v.id) || parent?.more.find((x) => x.id === v.id);
        if (!q) break;
        d.lines = [q.a]; d.projects = q.projects || []; d.links = q.links || []; d.focus = q.focus;
        if (q.more) d.choices = [...q.more.map((x) => [`explore:${x.id}`, x.q]), ['explore', E.back]];
        else if (parent) d.choices = [...parent.more.filter((x) => x.id !== q.id).map((x) => [`explore:${x.id}`, x.q]), ['explore', E.back]];
        else d.choices = E.questions.filter((x) => x.id !== q.id).map((x) => [`explore:${x.id}`, x.q]);
        break;
      }
      case 'meet': {
        const q = M.questions.find((x) => x.id === v.id); if (!q) break;
        d.lines = q.a; d.choices = q.next;
        break;
      }
      case 'act': d.lines = [F[v.id]]; d.choices = this.funChoices(); break;
      case 'star':
        d.lines = [v.state === 'done' ? F.starDone : v.state === 'missed' ? F.starMissed : v.n ? F.starCount[v.n - 1] : F.starAsk];
        d.choices = v.state === 'play' ? [['star:stop', F.stop]] : [['fun:star', F.again], ['fun', F.other]];
        break;
      case 'photo':
        d.lines = [F.photoAsk];
        if (v.picked) { d.lines.push(v.run === 2 ? F.photoSecond : F.photoFirst); d.choices = [['fun:photo', F.again], ['fun', F.other]]; }
        break;
      case 'photoEgg':
        d.lines = [F.photoEgg]; d.links = [{ label: F.seePhotos, href: 'photos.html' }];
        d.choices = [['photo:loyal', F.loyalQ], ['fun', F.other]];
        break;
      case 'loyal': d.lines = [F.loyal]; d.choices = this.funChoices(); break;
      case 'photoMore':
        d.lines = [v.line]; d.links = [{ label: F.seePhotos, href: 'photos.html' }];
        d.choices = [['fun:photo', F.another], ['fun', F.other]];
        break;
      case 'mem':
        if (v.state === 'win') {
          d.lines = [F.memWin];
          d.choices = [this.memNextLevel() ? ['mem:next', F.memNext] : ['mem:retry', F.again], ['mem:exit', F.memExit]];
        } else if (v.state === 'miss') {
          d.lines = [F.memMiss];
          d.choices = [['mem:retry', F.memTry], ['mem:replay', F.memShow], ['mem:exit', F.memExit]];
        } else { d.lines = [F.memAsk]; d.choices = [['mem:stop', F.stop]]; }
        break;
      case 'secretAsk':
        d.lines = [SECRET.ask];
        d.choices = [['secret:tell', SECRET.yes], ['secret:later', SECRET.no]];
        break;
      case 'secret': d.lines = SECRET.reveal; break; // the photos need the room; the tabs below lead on
      case 'later': d.lines = [SECRET.later]; d.choices = [['meet', M.back]]; break;
      default: d.lines = [GUIDE.greet];
    }
    return d;
  }

  // the parts of a view that are more than words: photos to guess, the little sky, the secret's photos
  extraHTML(v) {
    if (v.kind === 'photo') {
      return `<div class="ng-photos n${v.ids.length}">${v.ids.map((slug) => {
        const p = photoBySlug(slug); if (!p) return '';
        const cls = v.picked ? (slug === v.fav ? ' fav' : ' dim') : '';
        const label = v.picked ? `${p.when} · ${p.place}` : `Guess: ${p.when} · ${p.place}`;
        return `<button class="ng-photo${cls}" data-slug="${slug}" ${v.picked ? 'tabindex="-1" aria-disabled="true"' : ''} aria-label="${esc(label)}"><img src="${esc(thumb(p.src))}" alt=""></button>`;
      }).join('')}</div>`;
    }
    if (v.kind === 'photoMore') {
      const p = photoBySlug(v.slug);
      return p ? `<div class="ng-photos n1"><span class="ng-photo"><img src="${esc(thumb(p.src))}" alt="${esc(`${p.when} · ${p.place}`)}"></span></div>` : '';
    }
    if (v.kind === 'mem') {
      const live = v.state === 'input';
      return `<div class="ng-mem" data-state="${v.state}">
        <div class="ng-sky">${SKY.map(([x, y], k) => `<button class="ng-mstar" data-k="${k}" style="left:${x}%;top:${y}%" aria-label="Star ${k + 1}" ${live ? '' : 'disabled'}>${STAR_SVG}</button>`).join('')}</div>
        <p class="ng-mem-cap">Round ${v.level} of 3 · ${v.seq.length} flashes${live ? ` · ${esc(F.memTurn)}` : ''}</p>
      </div>`;
    }
    if (v.kind === 'secret' && SECRET.photos.length) {
      const n = SECRET.photos.length, i = ((v.i || 0) % n + n) % n;
      const [, sm, w, h, alt] = SECRET.photos[i];
      return `<div class="ng-secret">
        <div class="ng-sp-frame">
          <button class="ng-sp-img" data-sp="open" aria-label="${esc(`Open full size: ${alt}`)}"><img src="${esc(sm)}" alt="${esc(alt)}" width="${w}" height="${h}"></button>
          ${n > 1 ? `<button class="ng-sp-arrow prev" data-sp="-1" aria-label="Previous photo">←</button><button class="ng-sp-arrow next" data-sp="1" aria-label="Next photo">→</button>` : ''}
        </div>
        <div class="ng-sp-row">${n > 1 ? `<span class="ng-sp-count">${i + 1} / ${n}</span>` : '<span></span>'}${SECRET.video ? `<button class="ng-act" data-watch>${esc(SECRET.watch)}</button>` : ''}</div>
      </div>`;
    }
    return '';
  }

  render(anim, patch) {
    const v = this.st.view, d = this.viewData(v);
    const chips = [
      ...d.projects.map((id) => { const p = projectBy(id); return p ? `<a class="ng-chip" href="case.html?p=${p.id}">${esc(p.name)}</a>` : ''; }),
      ...d.links.map((l) => `<a class="ng-chip" href="${esc(l.href)}">${esc(l.label)}</a>`),
    ].join('');
    const html = `${v.q ? `<div class="ng-msg from-you"><p>${esc(v.q)}</p></div>` : ''}
      <div class="ng-msg from-nova">${d.lines.map((t) => `<p>${esc(t)}</p>`).join('')}${this.extraHTML(v)}
        ${chips ? `<div class="ng-chips">${chips}</div>` : ''}
        ${d.focus && FOCUS[d.focus] ? `<div class="ng-acts"><button class="ng-act" data-focus="${esc(d.focus)}">Show these projects →</button></div>` : ''}
      </div>`;
    const cur = document.createElement('div');
    cur.className = 'ng-cur';
    cur.innerHTML = html;
    const old = [...this.stageEl.querySelectorAll('.ng-cur')];
    if (anim && old.length && !this.reduced) {
      // the old answer drifts up and fades while the new one arrives
      old.forEach((o) => { o.classList.add('ng-leave'); o.setAttribute('aria-hidden', 'true'); o.inert = true; setTimeout(() => o.remove(), 340); });
      cur.classList.add('ng-new');
      this.stageEl.appendChild(cur);
      this.sparkle(cur);
    } else {
      old.forEach((o) => o.remove());
      if (patch && !this.reduced) cur.querySelector('.from-nova')?.classList.add('ng-soft');
      this.stageEl.appendChild(cur);
    }
    this.renderChoices(d.choices);
    this.renderTabs();
    this.renderHist();
    if (anim) this.logEl.scrollTo({ top: 0, behavior: 'auto' });
    this.fitSecret();
  }

  // the secret's photo takes the room left in the panel, so it shows whole under the words without scrolling
  fitSecret() {
    const img = this.stageEl.querySelector('.ng-cur:not(.ng-leave) .ng-sp-img img');
    if (!img || !this.isOpen) return;
    const cur = img.closest('.ng-cur');
    img.style.maxHeight = '';
    const used = this.stageEl.offsetTop + cur.offsetTop + cur.offsetHeight - img.offsetHeight + 12;
    img.style.maxHeight = `${Math.round(Math.max(130, Math.min(320, this.logEl.clientHeight - used)))}px`;
  }

  renderChoices(choices) {
    this.lastChoices = JSON.stringify(choices);
    this.choicesEl.innerHTML = choices.map(([to, label]) => `<button class="ng-q" data-to="${esc(to)}">${esc(label)}</button>`).join('');
    this.choicesEl.hidden = !choices.length;
    this.markSeen();
  }

  // offering Remember the stars (while a new round of it is open) counts as telling them about it
  markSeen() {
    if (!this.isOpen || !(this.lastChoices || '').includes('"fun:mem"')) return;
    const L = this.memNextLevel();
    if (L > this.st.mem.seen) { this.st.mem.seen = L; this.save(); this.updateHint(); }
  }

  renderTabs() {
    // at the very start the three entries are the choices themselves, so they aren't shown twice
    this.el.querySelector('.ng-tabs').hidden = this.st.view.kind === 'greet';
    this.el.querySelectorAll('.ng-tab').forEach((b) => b.setAttribute('aria-pressed', b.dataset.entry === this.st.entry));
    this.updateHint();
  }

  renderHist() {
    const h = this.st.hist;
    this.histEl.hidden = !h.length;
    this.histList.innerHTML = h.map((x) => `<li><p class="ng-h-q">${esc(x.q)}</p><p class="ng-h-a">${esc(x.a)}</p></li>`).join('');
  }

  // two or three tiny stars beside a new answer, then gone
  sparkle(node) {
    const n = 2 + Math.round(Math.random());
    const msg = node.querySelector('.from-nova') || node;
    for (let k = 0; k < n; k++) {
      const s = document.createElement('span');
      s.className = 'ng-spark';
      s.style.left = `${msg.offsetLeft + 6 + Math.random() * 60}px`;
      s.style.top = `${msg.offsetTop + Math.random() * 16}px`;
      s.style.animationDelay = `${k * 90}ms`;
      this.stageEl.appendChild(s);
      setTimeout(() => s.remove(), 1100 + k * 90);
    }
  }

  // after a choice made with the keyboard, put focus where the next choice is
  focusNext() {
    if (!this.kb || !this.isOpen) return;
    const t = this.stageEl.querySelector('.ng-cur:not(.ng-leave) .ng-photo:not([aria-disabled]), .ng-cur:not(.ng-leave) .ng-mstar:not([disabled])')
      || this.choicesEl.querySelector('button') || this.el.querySelector('.ng-tab[aria-pressed="true"]') || this.el.querySelector('.ng-tab');
    t?.focus({ preventScroll: true });
  }

  // ───────── choices ─────────
  enter(entry) {
    this.stopGames();
    if (FUN_MOVES.includes(this.nova.act)) this.nova.cancel();
    this.setView({ kind: 'intro', entry }, { entry });
  }

  go(to, label) {
    const [k, id] = to.split(':');
    if (k === 'entry') { this.enter(id); return; }
    if (k !== 'star' && k !== 'mem' && k !== 'fun') {
      this.stopGames();
      if (FUN_MOVES.includes(this.nova.act) && this.nova.act !== 'whisper') this.nova.cancel();
    }
    if (k === 'explore') this.setView(id ? { kind: 'explore', id, q: label } : { kind: 'intro', entry: 'explore' }, { entry: 'explore' });
    else if (k === 'meet') {
      if (!id) { this.setView({ kind: 'intro', entry: 'meet' }, { entry: 'meet' }); return; }
      if (!this.st.asked.includes(id)) this.st.asked.push(id);
      this.setView({ kind: 'meet', id, q: label }, { entry: 'meet' });
      // a small reaction that fits the answer
      if (id === 'who') this.nova.wave();
      if (id === 'like' && !this.nova.act) this.nova.play('glance');
    } else if (k === 'fun') {
      if (id) this.startFun(id, label); else { this.stopGames(); this.setView({ kind: 'intro', entry: 'fun' }, { entry: 'fun' }); }
    } else if (k === 'star') { this.stopGames(); this.setView({ kind: 'intro', entry: 'fun' }, { entry: 'fun' }); }
    else if (k === 'mem') this.memChoice(id);
    else if (k === 'photo' && id === 'loyal') this.setView({ kind: 'loyal', q: label }, { entry: 'fun' });
    else if (k === 'secret') this.secretChoice(id, label);
  }

  onStageClick(e) {
    const t = e.target;
    const focusBtn = t.closest('button[data-focus]');
    if (focusBtn) { this.showProjects(focusBtn.dataset.focus); return; }
    const ph = t.closest('button.ng-photo');
    if (ph) { this.guess(ph.dataset.slug); return; }
    const ms = t.closest('button.ng-mstar');
    if (ms) { this.memTap(+ms.dataset.k, ms); return; }
    const sp = t.closest('button[data-sp]');
    if (sp) {
      const v = this.st.view, n = SECRET.photos.length, i = ((v.i || 0) % n + n) % n;
      if (sp.dataset.sp === 'open') openPhotos(SECRET.photos.map(([full, , , , alt]) => ({ src: full, title: alt })), i);
      else { this.patchView({ i: (i + +sp.dataset.sp + n) % n }); this.stageEl.querySelector(`.ng-cur button[data-sp="${sp.dataset.sp}"]`)?.focus({ preventScroll: true }); }
      return;
    }
    if (t.closest('button[data-watch]') && SECRET.video) openFilm(SECRET.video);
  }

  // filter the Work grid; from another page, go to the home page with the filter in the address
  showProjects(key) {
    if (!FOCUS[key]) return;
    if (document.getElementById('grid')) {
      window.dispatchEvent(new CustomEvent('nova:focus', { detail: key }));
      this.close(false);
    } else location.href = `index.html?focus=${encodeURIComponent(key)}#work`;
  }

  // ───────── just for fun ─────────
  later(fn, ms) {
    const t = setTimeout(() => { this.timers.delete(t); fn(); }, ms);
    this.timers.add(t);
    return t;
  }

  // ends a star or memory game in progress; true if there was one
  stopGames() {
    this.timers.forEach(clearTimeout);
    this.timers.clear();
    const g = this.game;
    this.game = null;
    this.frozen = false;
    document.querySelectorAll('.ng-star').forEach((s) => s.remove());
    if (!g) return false;
    if (g.kind === 'star') { this.nova.cancel(); this.nova.goTo(g.home.x, g.home.y); }
    if (g.kind === 'mem' && this.nova.act === 'observe') this.nova.cancel();
    return true;
  }

  startFun(id, label) {
    // asking for the same move while it is still playing does nothing: no stacking
    if ((id === 'dance' || id === 'sing') && this.nova.act === id) return;
    this.stopGames();
    if (this.nova.act && this.nova.act !== 'walk') this.nova.cancel();
    if (id === 'dance' || id === 'sing') {
      this.setView({ kind: 'act', id, q: label }, { entry: 'fun' });
      this.nova[id]();
    } else if (id === 'star') this.startStar(label);
    else if (id === 'photo') this.startPhoto(label);
    else if (id === 'mem') this.startMem(label);
  }

  // Catch a star: three in a row, then confetti
  startStar(label) {
    // home is where she was (or where she is walking back to), so she ends the game there
    const walk = this.nova.act === 'walk' && this.nova.path[this.nova.path.length - 1];
    this.game = { kind: 'star', n: 0, home: walk ? { x: walk.x, y: walk.y } : { x: this.nova.x, y: this.nova.y }, star: null, timer: 0 };
    this.frozen = true;
    this.setView({ kind: 'star', n: 0, state: 'play', q: label }, { entry: 'fun' });
    this.spawnStar();
  }

  spawnStar() {
    const g = this.game; if (!g || g.kind !== 'star') return;
    const panel = this.el.getBoundingClientRect(), n = this.nova.rect(), size = 34, m = 16;
    // somewhere near Nova that the panel doesn't cover, and not where the last star was
    const spots = [[-150, 10], [-220, -40], [-110, -90], [130, 0], [0, -130], [-260, 30], [110, -100], [-60, 70]].map(([dx, dy]) => ({
      x: Math.min(Math.max(n.x + n.w / 2 + dx, m), innerWidth - size - m), y: Math.min(Math.max(n.y + n.h / 2 + dy, 80), innerHeight - size - m),
    }));
    const clear = (s) => !(s.x + size > panel.left - 6 && s.x < panel.right + 6 && s.y + size > panel.top - 6 && s.y < panel.bottom + 6);
    const far = (s) => !g.last || Math.hypot(s.x - g.last.x, s.y - g.last.y) > 60;
    const free = spots.filter((s) => clear(s) && far(s));
    const spot = pick(free.length ? free : spots.filter(clear).length ? spots.filter(clear) : spots);
    g.last = spot;
    const star = document.createElement('button');
    star.className = 'ng-star';
    star.setAttribute('aria-label', `Catch the star (${g.n + 1} of ${STAR_GOAL})`);
    star.style.left = `${spot.x}px`; star.style.top = `${spot.y}px`;
    star.innerHTML = STAR_SVG;
    document.body.appendChild(star);
    g.star = star;
    g.timer = this.later(() => this.starMissed(g), 10000);
    star.addEventListener('click', () => this.catchStar(g, star));
    if (this.kb) star.focus({ preventScroll: true });
  }

  async catchStar(g, star) {
    if (this.game !== g || g.star !== star || star.disabled) return;
    clearTimeout(g.timer); this.timers.delete(g.timer);
    star.disabled = true;
    if (this.nova.act === 'walk') this.nova.cancel(); // still walking back from the last game: go straight for the star
    const r = star.getBoundingClientRect();
    const ok = await this.nova.catchAt(r.left + r.width / 2, r.top + r.height / 2, () => { star.classList.add('caught'); setTimeout(() => star.remove(), 400); });
    if (this.game !== g) return;
    if (!ok) { // she was interrupted (dragged away): the star waits a little longer
      if (star.isConnected) { star.disabled = false; g.timer = this.later(() => this.starMissed(g), 10000); }
      return;
    }
    g.star = null;
    g.n += 1;
    if (g.n < STAR_GOAL) { this.patchView({ n: g.n }); this.spawnStar(); return; }
    this.patchView({ n: g.n, state: 'done' });
    await this.nova.party();
    if (this.game !== g) return;
    this.game = null;
    await this.nova.goTo(g.home.x, g.home.y);
    if (!this.game) { this.frozen = false; this.position(); }
  }

  starMissed(g) {
    if (this.game !== g) return;
    g.star?.remove();
    this.game = null;
    this.patchView({ state: 'missed' });
    if (this.nova.act) this.nova.cancel();
    this.nova.goTo(g.home.x, g.home.y).then(() => { if (!this.game) { this.frozen = false; this.position(); } });
  }

  // Guess my favorite photo: counted by how many times the game is started, not by guesses
  startPhoto(label) {
    const ph = this.st.photo, all = GUIDE.photos.filter((s) => photoBySlug(s));
    ph.runs += 1;
    const run = ph.runs;
    if (run === 3) { this.setView({ kind: 'photoEgg', q: label }, { entry: 'fun' }); return; }
    if (run > 3) {
      const recent = ph.shown.slice(-3), pool = all.filter((s) => !recent.includes(s));
      const slug = pick(pool.length ? pool : all);
      ph.shown = [...ph.shown, slug].slice(-12);
      this.setView({ kind: 'photoMore', slug, line: pick(F.photoMore), q: label }, { entry: 'fun' });
      return;
    }
    // runs 1 and 2: three photos, one secret favorite (a different one the second time)
    const prev = ph.favs[ph.favs.length - 1];
    const fav = pick(all.filter((s) => s !== prev));
    const ids = shuffle([fav, ...shuffle(all.filter((s) => s !== fav)).slice(0, 2)]);
    ph.favs.push(fav);
    ph.shown = [...ph.shown, ...ids].slice(-12);
    this.setView({ kind: 'photo', run, ids, fav, picked: null, q: label }, { entry: 'fun' });
  }

  guess(slug) {
    const v = this.st.view;
    if (v.kind !== 'photo' || v.picked) return;
    this.patchView({ picked: slug });
    this.focusNext();
  }

  // Remember the stars: rounds open at 2, 5 and 8 minutes on the site, each after the one before is won
  memUnlocked() { return round.elapsed >= TIMES.mem[0]; }
  memAvailable(L) { return round.elapsed >= TIMES.mem[L - 1] && (L === 1 || this.st.mem.done[L - 2]); }
  memNextLevel() { for (let L = 1; L <= 3; L++) if (this.memAvailable(L) && !this.st.mem.done[L - 1]) return L; return 0; }
  memLastWon() { for (let L = 3; L >= 1; L--) if (this.st.mem.done[L - 1]) return L; return 0; }

  updateHint() {
    const L = this.memNextLevel(), on = !!L && L > this.st.mem.seen;
    this.funTab.classList.toggle('hint', on);
    this.funTab.querySelector('.ng-sr').hidden = !on;
  }

  startMem(label) {
    const L = this.memNextLevel() || this.memLastWon() || (this.memUnlocked() ? 1 : 0);
    if (L) this.newMem(L, label);
  }

  newMem(L, label) {
    const seq = [];
    while (seq.length < MEM_LEN[L - 1]) { const k = Math.floor(Math.random() * SKY.length); if (k !== seq[seq.length - 1]) seq.push(k); }
    this.game = { kind: 'mem' };
    this.setView({ kind: 'mem', level: L, seq, state: 'show', got: 0, q: label || this.st.view.q || F.actions.find((a) => a.id === 'mem').q }, { entry: 'fun' });
    this.playSeq();
  }

  // show the order: each star lights in turn while Nova watches closely
  playSeq() {
    const g = this.game, v = this.st.view;
    if (!g || v.kind !== 'mem') return;
    if (v.state !== 'show') this.patchView({ state: 'show', got: 0 });
    const on = this.reduced ? 700 : 560, gap = this.reduced ? 320 : 260, lead = 650;
    const total = lead + v.seq.length * (on + gap), t0 = performance.now();
    // she watches closely for the whole show; if she is still walking back from a game, she starts once she arrives
    const watch = () => { if (this.game === g) this.nova.observe(Math.max(400, total - (performance.now() - t0))); };
    if (this.nova.act === 'walk') { const wait = () => (this.nova.act === 'walk' ? this.later(wait, 120) : watch()); wait(); }
    else { if (this.nova.act) this.nova.cancel(); watch(); }
    v.seq.forEach((k, i) => this.later(() => this.lightStar(k, on, 'lit'), lead + i * (on + gap)));
    this.later(() => { if (this.game === g) { this.patchView({ state: 'input' }); this.focusNext(); } }, total);
  }

  lightStar(k, ms, cls) {
    const b = this.stageEl.querySelector(`.ng-cur:not(.ng-leave) .ng-mstar[data-k="${k}"]`);
    if (!b) return;
    b.classList.add(cls);
    this.later(() => b.classList.remove(cls), ms);
  }

  memTap(k, btn) {
    const v = this.st.view;
    if (v.kind !== 'mem' || v.state !== 'input' || !this.game) return;
    if (k === v.seq[v.got]) {
      v.got += 1;
      this.save();
      this.lightStar(k, 280, 'tap');
      if (v.got === v.seq.length) {
        this.game = null;
        this.st.mem.done[v.level - 1] = true;
        this.later(() => { this.patchView({ state: 'win' }); this.focusNext(); this.updateHint(); }, 300);
        if (this.nova.act && this.nova.act !== 'walk') this.nova.cancel();
        this.nova.party();
      }
      return;
    }
    this.game = null;
    btn.classList.add('miss');
    this.later(() => { this.patchView({ state: 'miss' }); this.focusNext(); }, 380);
    if (this.nova.act && this.nova.act !== 'walk') this.nova.cancel();
    this.nova.oops();
  }

  memChoice(id) {
    const v = this.st.view;
    if (id === 'stop') { this.stopGames(); this.setView({ kind: 'intro', entry: 'fun' }, { entry: 'fun' }); return; }
    if (id === 'exit') { this.stopGames(); this.setView({ kind: 'intro', entry: 'explore' }, { entry: 'explore' }); return; }
    if (v.kind !== 'mem') return;
    if (id === 'retry') { this.stopGames(); this.newMem(v.level, v.q); }
    if (id === 'next') { const L = this.memNextLevel(); this.stopGames(); if (L) this.newMem(L, v.q); }
    if (id === 'replay') { this.stopGames(); this.game = { kind: 'mem' }; this.playSeq(); }
  }

  // ───────── the secret (10 minutes on the site, nothing to do with the games) ─────────
  onRound(type) {
    if (type === 'sync') { // back to a page kept in memory: take the round as the other pages left it
      this.stopGames(); this.normalize(); this.hideBubble();
      if (this.isOpen) this.render(false);
    }
    this.updateHint();
    // a round of Remember the stars may have just opened: refresh the offered choices without moving anything
    if (this.isOpen && !this.game) {
      const d = this.viewData(this.st.view);
      if (JSON.stringify(d.choices) !== this.lastChoices) this.renderChoices(d.choices);
      else this.markSeen();
    }
    this.checkSecret();
  }

  checkSecret() {
    if (this.st.secret !== 'locked' || round.elapsed < TIMES.secret || !this.canInvite()) return;
    this.st.secret = 'invited'; // offered once this round, on whichever page they are on
    this.save();
    this.showBubble();
    this.nova.whisper();
  }

  // only when nothing else is going on: panel closed, no game, Nova not busy or held, no photo or film open
  canInvite() {
    const n = this.nova;
    return document.visibilityState === 'visible' && !this.isOpen && !this.game && !n.act && !n.dragging && !n.pressed
      && !document.querySelector('.lb.open') && !document.querySelector('.menu.open');
  }

  showBubble() {
    this.bub.hidden = false;
    this.placeBubble();
    requestAnimationFrame(() => this.bub.classList.add('show'));
  }

  hideBubble() { this.bub.classList.remove('show'); this.bub.hidden = true; }

  placeBubble() {
    const b = this.bub; if (!b || b.hidden) return;
    const n = this.nova.rect(), W = innerWidth, H = innerHeight, m = 12, top = 72;
    const w = Math.min(280, W - m * 2);
    b.style.width = `${w}px`;
    const h = b.offsetHeight;
    let x = Math.min(Math.max(n.x + n.w - w, m), W - w - m), y = n.y - 10 - h;
    if (y < top) { // no room above her: beside her instead
      y = Math.min(Math.max(n.y, top), H - h - m);
      x = n.x - 10 - w >= m ? n.x - 10 - w : Math.min(n.x + n.w + 10, W - w - m);
    }
    b.style.left = `${Math.round(x)}px`; b.style.top = `${Math.round(y)}px`;
  }

  answerBubble(yes) {
    this.hideBubble();
    if (!yes) { this.st.secret = 'later'; this.save(); return; } // no more reminders this round
    this.st.secret = 'told';
    this.setView({ kind: 'secret', i: 0, q: SECRET.yes }, { entry: 'meet', anim: false });
    this.open();
    this.nova.whisper();
  }

  secretChoice(id, label) {
    if (id === 'later') { this.st.secret = 'later'; this.setView({ kind: 'later', q: label }, { entry: 'meet' }); return; }
    this.st.secret = 'told';
    this.setView({ kind: 'secret', i: 0, q: label }, { entry: 'meet' });
    if (!this.nova.act) this.nova.whisper();
  }
}
