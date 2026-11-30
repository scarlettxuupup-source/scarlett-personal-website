// Nova's guide panel: fixed questions, short answers, a few small games, and one secret.
// No language model: everything comes from GUIDE and SECRET in content.js, a little randomness, and this round's state.
// The panel shows one thing at a time (the current answer, what goes with it, and the next choices);
// earlier answers go into a History list that starts closed.
// The round (js/nova-round.js) carries across pages of the site and starts over when any page is reloaded.
import { GUIDE, FOCUS, LINKS, PROJECTS, PHOTOS, SECRET } from './content.js';
import { round, TIMES } from './nova-round.js';
import { openPhotos, openFilm } from './lightbox.js';
import { NovaFetch } from './nova-fetch.js';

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
// Catch a star: everything that sets how it plays, in one place.
// 50 stars a game. The game watches how you do and changes level as you go (12 levels): three catches in a row and it
// goes up a level, a miss and it comes down one. That rule (Levitt's "3-down-1-up" staircase) settles where a player
// catches about 4 in 5 (79%), close to the "85% rule" for learning and the flow idea of challenge matching skill.
// The top levels sit near human limits: about 0.25 s to react, plus time to move, so the fastest star still takes
// 0.62 s to reach her. New speeds apply only to new stars; one already falling never changes under you.
const CATCH = {
  total: 50,           // stars in a game
  goal: 35,            // the target
  levels: 12,
  fall: [2.6, 0.62],   // seconds from the top of the sky to her head: level 1 → top level (each level ×0.88)
  gap: [1.05, 0.32],   // seconds between stars: level 1 → top level
  step: [0.15, 0.42],  // how far apart consecutive stars land, at least, as a share of the sky's width: level 1 → top
  upAfter: 3,          // catches in a row to go up a level (a miss goes down one)
  minArrive: 0.3,      // seconds between two stars reaching her, at least
  move: 600,           // px per second she's assumed to manage between stars; also her speed with the arrow keys
  firstAt: 700,        // ms before the first star
  jitter: 0.1,         // ± this share on each gap, at random
  maxOn: 6,            // at most this many falling at once
  catchL: 0.16,        // her catching area, as a share of her width: from here…
  catchR: 0.74,        // …to here (plus the star's radius), over her head and paws
  size: 22,            // star size, px
};
// (tuned by simulating hundreds of games with players of different speed and accuracy: standing still catches about 10;
// a casual player settles around level 3, a quick one around 9; only a very quick one reaches 12)
// how a finished game of Catch a star ends: 0–34 not reached, 35–49 reached, all 50 perfect. Only a whole game counts
// (this game's catches, settled once); the white star is given the first time only.
export const starOutcome = (score, total, goal, unlocked) => ({ reached: score >= goal, perfect: score === total, unlock: score === total && !unlocked });
const FE = GUIDE.fetch;
const LEVEL = (k, i) => CATCH[k][0] * Math.pow(CATCH[k][1] / CATCH[k][0], i / (CATCH.levels - 1));
const LEVELS = Array.from({ length: CATCH.levels }, (_, i) => ({
  fall: LEVEL('fall', i), gap: LEVEL('gap', i), step: CATCH.step[0] + (CATCH.step[1] - CATCH.step[0]) * i / (CATCH.levels - 1),
}));
const FUN_MOVES = ['dance', 'sing', 'party', 'observe', 'oops', 'whisper', 'sulk', 'refuse', 'drink'];
// Guess my favorite photo: ten guesses make a set
const SET = 10;
// the treats (assets/img/nova/treat-*.webp, 8 frames each, image size per frame), shown at TREAT_K CSS px per image px
const TREAT_K = 0.56;
// the cup, measured from Scarlett's strips: where it is in the matcha treat image (image px), and where it first
// appears in Nova's drink strip (frame 3, in her sprite units from the top left of her cell). At the handoff the
// cup in the air lands on the cup in her paws at the same size, and disappears on that frame: never two cups.
const MATCHA_CUP = { x: 4.5, y: 89, w: 97, h: 62 };
const DRINK_CUP = { x: 60.4, y: 144.7, w: 54, h: 31.4 };
const DRINK_CUP_FRAME = 2;
const PUSH_FRAME = 4; // the paw that pushes the drumstick away

export class NovaGuide {
  constructor(nova, { reduced = false } = {}) {
    this.nova = nova;
    this.reduced = reduced;
    this.isOpen = false;
    this.game = null;          // { kind: 'star' | 'mem', … } while a game is running
    this.timers = new Set();   // every timeout a game sets, so stopping clears them all
    this.frozen = false;       // the panel stays put while Nova runs after stars
    this.kb = false;           // last interaction came from the keyboard
    this.dropReadyAt = 0;      // invitation: when the "I can talk, too" line may appear after a drag (this page only)
    this.inviteTimer = 0;      // invitation: auto-hide countdown, and how long it had left when paused
    this.inviteLeft = 0;
    this.inviteHover = false;
    this.feeding = null;       // the treat being handed over right now ('matcha' | 'drumstick'), so a second can't start
    this.away = null;          // the treat that is out of its slot (in the air, or being dragged)
    this.flies = new Set();    // treats in the air, so leaving the panel clears them all
    this.drag = null;          // the treat drag in progress, if any
    this.treatTok = 0;         // bumps when a hand-over is abandoned, so its later steps know to stop
    this.dragged = false;      // a drag just ended: the click that follows it is not a tap
    this.normalize();
    this.build();
    this.applyReward(); // the little star from Remember the stars, if they won it earlier this round
    // the white star from Catch a star, and fetch (its own state; it never touches Remember the stars' reward)
    this.fetch = new NovaFetch(nova, { reduced, othersQuiet: () => this.bub.hidden && this.ib.hidden && !this.isOpen });
    round.on((type) => this.onRound(type));
  }

  get st() { return round.st; }
  save() { round.save(); }

  // a game can't continue on another page: show its menu instead
  normalize() {
    const v = this.st.view || {};
    // a game can't carry on mid-play on another page: Catch a star goes back to its start (no result),
    // Remember the stars keeps its round and order and shows them again when asked
    if (v.kind === 'star' && (v.state === 'play' || v.state === 'paused')) this.st.view = { kind: 'star', state: 'intro' };
    const m = this.st.mem;
    if (m.state === 'show' || m.state === 'input') m.state = 'ready';
    // the photo game keeps its question, score and off-duty state across pages; only a hand-over in progress can't carry on
    const ph = this.st.photo;
    ph.busy = false;
    if (ph.phase === 'drink') this.finishFeed();                     // the matcha was already taken: it counts once
    if (v.kind === 'ptreat') this.st.view = ph.phase === 'treat' ? { ...v, taking: null } : ph.phase === 'fed' ? { kind: 'pfed' } : { kind: 'intro', entry: 'fun' };
    if (v.kind === 'pgame' && !ph.q) this.st.view = { kind: 'intro', entry: 'fun' };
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
        ${GUIDE.entries.map((e) => `<button class="ng-tab" data-entry="${e.id}">${esc(e.label)}</button>`).join('')}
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

    // the one-time invitation: also a small bubble beside Nova. Right after her in the page, so Tab reaches it from her.
    const I = GUIDE.invite;
    const ib = document.createElement('div');
    ib.className = 'ng-bub ng-invite';
    ib.hidden = true;
    ib.setAttribute('role', 'region');
    ib.setAttribute('aria-label', 'A message from Nova');
    ib.innerHTML = `<p aria-live="polite"></p>
      <div class="ng-bub-acts"><button class="ng-q" data-inv="work">${esc(I.work)}</button><button class="ng-q" data-inv="play">${esc(I.play)}</button></div>
      <button class="ng-x" data-inv="close" aria-label="Close">×</button>`;
    this.nova.el.after(ib);
    this.ib = ib;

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
    this.stageEl.addEventListener('pointerdown', (e) => this.treatDown(e));
    bub.addEventListener('click', (e) => { const b = e.target.closest('button[data-bub]'); if (b) this.answerBubble(b.dataset.bub === 'yes'); });
    ib.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-inv]'); if (!b) return;
      if (e.detail === 0) this.kb = true; // pressed with the keyboard: focus follows into the panel
      this.answerInvite(b.dataset.inv);
    });
    // while it is being read (hovered, or focus inside), it doesn't go away on its own
    ib.addEventListener('pointerenter', () => { this.inviteHover = true; this.holdInvite(); });
    ib.addEventListener('pointerleave', () => { this.inviteHover = false; this.holdInvite(); });
    ib.addEventListener('focusin', () => this.holdInvite());
    ib.addEventListener('focusout', () => setTimeout(() => this.holdInvite(), 0));
    document.addEventListener('visibilitychange', () => this.holdInvite());

    el.addEventListener('keydown', (e) => { if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') this.kb = true; });
    addEventListener('pointerdown', () => { this.kb = false; }, true);
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || document.querySelector('.lb.open')) return;
      if (this.isOpen) this.close(true);
      else if (!this.bub.hidden) this.answerBubble(false);
      else if (!this.ib.hidden) this.answerInvite('close');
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
    this.fetch.stop(); // a round of fetch ends softly: she stops where she is, the star floats back beside her
    // once they have opened her, the invitation is no longer needed (if it is showing, it goes; the panel opens as usual)
    this.hideInvite(true);
    const iv = this.st.invite;
    if (!iv.opened) { iv.opened = true; iv.waiting = null; this.save(); }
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
    // still off duty from before: she is back in her sulky pose (the last frame, not the whole sulk again)
    const vk = this.st.view.kind, phase = this.st.photo.phase;
    if ((vk === 'prest' || vk === 'ptreat') && (phase === 'rest' || phase === 'treat') && !this.nova.act) this.nova.holdStrip('sulk', { atEnd: true });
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
    return d.lines.length ? { q: v.q, a: d.lines.join(' ') } : null;
  }

  funChoices() {
    const c = F.actions.map((a) => [`fun:${a.id}`, a.q]);
    const f = this.st.fetch; // only once the white star is theirs
    if (f.unlocked) { c.push(['fun:fetch', FE.menu]); if (!f.resting) c.push(['fun:fetchRest', FE.rest]); }
    return c;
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
        if (v.state === 'done') {
          d.lines = [v.reached ? F.starWin : F.starLose, ...(v.perfect ? [FE.perfect] : []), ...(v.gift ? [FE.gift.replace('{n}', CATCH.total)] : []), ...(v.newBest ? [F.newBest] : [])];
          d.choices = v.gift ? [['fetch:play', FE.play], ['fetch:later', FE.later], ['star:start', F.again]]
            : [['star:start', F.again], ['fun', F.other], ['explore', F.exploreWork]];
        } else if (v.state === 'play') d.choices = [['star:stop', F.stop]];          // the game takes the space; Stop is always there
        else if (v.state === 'paused') d.choices = [['star:resume', F.resume], ['star:stop', F.stop]];
        else {
          d.lines = [F.starIntro, F.starRules.replace('{n}', CATCH.total), FE.prize.replace('{goal}', CATCH.goal).replace('{n}', CATCH.total)];
          d.choices = [['star:start', F.start], ['fun', F.other]];                   // nothing is timed until Start
        }
        break;
      case 'fetchRest': d.lines = [FE.restLine]; d.choices = this.funChoices(); break;
      case 'photo':
        d.lines = [F.photoAsk];
        if (v.picked) { d.lines.push(v.run === 2 ? F.photoSecond : F.photoFirst); d.choices = [['fun:photo', F.again], ['fun', F.other]]; }
        break;
      case 'photoEgg':
        d.lines = [F.photoEgg]; d.links = [{ label: F.seePhotos, href: 'photos.html' }];
        d.choices = [['photo:points', F.points], ['photo:loyal', F.loyalQ], ['fun', F.other]];
        break;
      case 'loyal': d.lines = [F.loyal]; d.choices = [['photo:points', F.points], ['fun', F.other]]; break;
      case 'pgame': {
        const q = this.st.photo.q; if (!q) break;
        d.lines = [q.pick === null ? (q.first ? F.pointsStart : F.pickAsk) : q.reply];
        d.choices = q.pick === null ? [['fun', F.other]] : [['photo:next', F.next], ['fun', F.other]];
        break;
      }
      case 'prest': d.lines = [v.line || F.offDuty]; d.choices = [['photo:treat', F.treat], ['photo:rest', F.rest], ['explore', F.exploreWork]]; break;
      case 'prestok': d.lines = [F.restOk]; d.choices = this.funChoices(); break;
      case 'ptreat':
        d.lines = [v.said === 'chicken' ? F.chicken : F.treatAsk];
        d.choices = v.taking ? [] : [['photo:rest', F.rest], ['explore', F.exploreWork]]; // nothing else while she takes the cup
        break;
      case 'pfed': d.lines = F.matcha; d.choices = [['photo:deal', F.deal]]; break;
      case 'mem': {
        const m = this.st.mem;
        if (m.state === 'show') { d.lines = [F.memWatch]; d.choices = [['mem:stop', F.stop]]; }
        else if (m.state === 'input') { d.lines = [F.memTurn]; d.choices = [['mem:replay', F.memShow], ['mem:stop', F.stop]]; }
        else if (m.state === 'pass') { d.lines = [F.memPass[m.level - 1]]; d.choices = [['mem:next', F.memNext[m.level - 1]], ['mem:exit', F.memExit]]; }
        else if (m.state === 'miss') { d.lines = [F.memMiss]; d.choices = [['mem:retry', F.memTry], ['mem:exit', F.memExit]]; }
        else if (m.state === 'won') { d.lines = F.memAll; d.choices = [['mem:choose', F.memChoose]]; }
        else if (m.state === 'ready') { d.lines = [F.memHow]; d.choices = [['mem:replay', F.memShow], ['mem:exit', F.memExit]]; }
        else { d.lines = [F.memIntro, F.memHow]; d.choices = [['mem:start', F.start], ['fun', F.other]]; }
        break;
      }
      case 'memStar': d.choices = [['mem:exit', F.memExit]]; break; // the two stars to choose from are below
      case 'memStarDone': d.lines = [F.memDuty]; d.choices = [['mem:new', F.memNew], ['mem:choose', F.memChange], ['mem:exit', F.memExit]]; break;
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
    if (v.kind === 'pgame') {
      const ph = this.st.photo, q = ph.q; if (!q) return '';
      const done = q.pick !== null;
      return `<div class="ng-photos n3">${q.ids.map((slug) => {
        const p = photoBySlug(slug); if (!p) return '';
        const ans = done && slug === q.ans, mine = done && slug === q.pick;
        const cls = done ? (ans ? ' fav' : '') + (mine ? ' mine' : '') + (!ans && !mine ? ' dim' : '') : '';
        const where = `${p.when} · ${p.place}`;
        const label = done ? `${where}${ans ? `, ${F.novaPick}` : ''}${mine ? `, ${F.yourGuess}` : ''}` : `Guess: ${where}`;
        const tag = ans ? `<span class="ng-tag">${esc(F.novaPick)}</span>` : mine ? `<span class="ng-tag you">${esc(F.yourGuess)}</span>` : '';
        return `<button class="ng-photo${cls}" data-slug="${slug}" ${done ? 'tabindex="-1" aria-disabled="true"' : ''} aria-label="${esc(label)}"><img src="${esc(thumb(p.src))}" alt="">${tag}</button>`;
      }).join('')}</div>
      <p class="ng-score">Round ${q.n}/${SET} · Score ${ph.score}</p>`;
    }
    if (v.kind === 'ptreat') {
      const order = this.st.photo.treats || ['drumstick', 'matcha'];
      return `<div class="ng-treats" role="group" aria-label="Treats">${order.map((id) => {
        const out = this.away === id || v.taking === id;
        return `<button class="ng-treat${out ? ' away' : ''}" data-treat="${id}" ${this.feeding ? 'aria-disabled="true"' : ''} aria-label="${esc(`Give Nova the ${F.treats[id].toLowerCase()}`)}"><span class="ng-treat-img t-${id}" aria-hidden="true"></span><span class="ng-treat-name">${esc(F.treats[id])}</span></button>`;
      }).join('')}</div>
      <p class="ng-hint">${esc(F.treatHint)}</p>`;
    }
    if (v.kind === 'mem') {
      const m = this.st.mem;
      if (!m.level || m.state === 'intro' || m.state === 'won') return '';
      const n = this.memLen(), live = m.state === 'input';
      const status = m.state === 'show' ? F.memWatch : live ? F.memTurn : '';
      return `<div class="ng-mem" data-state="${m.state}">
        <p class="ng-mem-head"><span>Round ${m.level} of 3</span><span>Remember ${n} flashes</span>${live ? `<span class="ng-mem-count" data-mem="count">${m.got} / ${n}</span>` : ''}</p>
        <div class="ng-sky" aria-label="${esc(status || `Round ${m.level} of 3`)}">${SKY.map(([x, y], k) => {
          const miss = m.state === 'miss' && k === m.wrong;
          return `<button class="ng-mstar${miss ? ' miss' : ''}" data-k="${k}" style="left:${x}%;top:${y}%" aria-label="Star ${k + 1}${miss ? ', wrong' : ''}" ${live ? '' : 'disabled'}>${STAR_SVG}${miss ? '<span class="ng-mx" aria-hidden="true">×</span>' : ''}</button>`;
        }).join('')}</div>
      </div>`;
    }
    if (v.kind === 'memStar') {
      return `<div class="ng-colors" role="group" aria-label="${esc(F.memChoose)}">${Object.entries(F.starColors).map(([id, name]) =>
        `<button class="ng-color" data-color="${id}" aria-pressed="${this.st.reward === id}"><span class="ng-swatch c-${id}" aria-hidden="true">${STAR_SVG}</span>${esc(name)}</button>`).join('')}</div>`;
    }
    if (v.kind === 'star' && v.state === 'done') {
      return `<p class="ng-score">Stars ${v.score} of ${CATCH.total} · Goal ${CATCH.goal}, ${v.reached ? 'reached' : 'not reached'} · Top level ${v.top}</p>
        <p class="ng-score">Best this visit: level ${v.bestLevel}, ${v.bestStars} stars</p>`;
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
    // Catch a star in play: the conversation area becomes the game (no empty chat around it)
    const gaming = v.kind === 'star' && (v.state === 'play' || v.state === 'paused');
    this.logEl.classList.toggle('gaming', gaming);
    if (gaming) {
      this.stageEl.querySelectorAll('.ng-cur').forEach((o) => o.remove());
      const cur = document.createElement('div');
      cur.className = 'ng-cur';
      cur.innerHTML = this.starHTML();
      this.stageEl.appendChild(cur);
      this.renderChoices(d.choices);
      this.renderTabs();
      this.histEl.hidden = true;
      this.logEl.scrollTo({ top: 0, behavior: 'auto' });
      this.fitStar();
      return;
    }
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
  }

  renderTabs() {
    // at the very start the three entries are the choices themselves, so they aren't shown twice
    this.el.querySelector('.ng-tabs').hidden = this.st.view.kind === 'greet';
    this.el.querySelectorAll('.ng-tab').forEach((b) => b.setAttribute('aria-pressed', b.dataset.entry === this.st.entry));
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
    const t = this.stageEl.querySelector('.ng-cur:not(.ng-leave) .ng-photo:not([aria-disabled]), .ng-cur:not(.ng-leave) .ng-mstar:not([disabled]), .ng-cur:not(.ng-leave) .ng-treat:not([aria-disabled]), .ng-cur:not(.ng-leave) .ng-color')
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
      // the photo game decides for itself whether she stops sulking (offering a treat doesn't end it)
      if (k !== 'photo' && FUN_MOVES.includes(this.nova.act) && this.nova.act !== 'whisper') this.nova.cancel();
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
    } else if (k === 'star') this.starChoice(id, label);
    else if (k === 'fetch') {
      if (id === 'play') this.fetchPlay();
      else { this.fetch.show(); this.setView({ kind: 'intro', entry: 'fun', q: label }, { entry: 'fun' }); } // later: it stays beside her
    }
    else if (k === 'mem') this.memChoice(id, label);
    else if (k === 'photo') this.photoChoice(id, label);
    else if (k === 'secret') this.secretChoice(id, label);
  }

  onStageClick(e) {
    const t = e.target;
    const focusBtn = t.closest('button[data-focus]');
    if (focusBtn) { this.showProjects(focusBtn.dataset.focus); return; }
    const ph = t.closest('button.ng-photo');
    if (ph) { this.guess(ph.dataset.slug); return; }
    const col = t.closest('button.ng-color');
    if (col) { this.go(`mem:${col.dataset.color}`, col.textContent.trim()); return; }
    const tr = t.closest('button.ng-treat');
    if (tr) { // a tap, Enter or Space hands it over; the click that ends a drag doesn't count twice
      if (this.dragged) { this.dragged = false; return; }
      if (e.detail === 0) this.kb = true;
      this.giveTreat(tr.dataset.treat);
      return;
    }
    const ms = t.closest('button.ng-mstar');
    if (ms) { this.memTap(+ms.dataset.k, ms); return; }
    const sp = t.closest('button[data-sp]');
    if (sp) {
      const v = this.st.view, n = SECRET.photos.length, i = ((v.i || 0) % n + n) % n;
      if (sp.dataset.sp === 'open') openPhotos(SECRET.photos.map(([full, , , , alt]) => ({ src: full, title: alt })), i);
      else { this.patchView({ i: (i + +sp.dataset.sp + n) % n }); this.stageEl.querySelector(`.ng-cur button[data-sp="${sp.dataset.sp}"]`)?.focus({ preventScroll: true }); }
      return;
    }
    if (t.closest('button[data-watch]') && SECRET.video) { openFilm(SECRET.video); this.teaseFilm(); }
  }

  // the secret's video (little Scarlett): Nova leans in with a small bubble over it, a tease and then a proud word.
  // It sits in the corner above the video (never on it), and goes away with the video.
  teaseFilm() {
    const lb = document.querySelector('.lb');
    if (!lb || !SECRET.tease) return;
    this.endTease();
    const el = document.createElement('div');
    el.className = 'lb-nova';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.innerHTML = '<span class="lb-nova-face" aria-hidden="true"></span><p></p>';
    lb.appendChild(el);
    const say = (text) => { el.querySelector('p').textContent = text; el.classList.add('show'); };
    const T = this.reduced ? [600, 4200, 9000] : [1100, 5200, 10500];
    this.tease = {
      el,
      timers: [
        setTimeout(() => say(SECRET.tease[0]), T[0]),
        setTimeout(() => { el.classList.remove('show'); setTimeout(() => say(SECRET.tease[1]), this.reduced ? 0 : 260); }, T[1]),
        setTimeout(() => el.classList.remove('show'), T[2]),
      ],
      // the video closed: the bubble goes with it
      watch: new MutationObserver(() => { if (!lb.classList.contains('open')) this.endTease(); }),
    };
    this.tease.watch.observe(lb, { attributes: true, attributeFilter: ['class'] });
  }

  endTease() {
    const t = this.tease; if (!t) return;
    t.timers.forEach(clearTimeout);
    t.watch.disconnect();
    t.el.remove();
    this.tease = null;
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
    this.endTreat();
    this.timers.forEach(clearTimeout);
    this.timers.clear();
    const g = this.game;
    this.game = null;
    this.frozen = false;
    if (!g) return false;
    if (g.kind === 'star') this.endStar(g);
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
    else if (id === 'fetch') this.fetchPlay();
    else if (id === 'fetchRest') { this.fetch.rest(); this.setView({ kind: 'fetchRest', q: label }, { entry: 'fun' }); }
    else if (id === 'photo') this.startPhoto(label);
    else if (id === 'mem') this.startMem(label);
  }

  // fetch with the white star: the panel closes so they can play with her on the page
  fetchPlay() {
    this.st.fetch.resting = false;
    this.save();
    this.close(false);
    this.fetch.show();
    this.fetch.invite();
  }

  // ───────── Catch a star ─────────
  // A 50-star game inside the panel: the visitor moves Nova along the bottom of a small night sky to catch falling
  // stars, and the pace follows how well they're doing (see CATCH). The real Nova steps into the game (no second copy) and goes back to where she was afterwards. The game keeps
  // its own clock: it pauses when the tab is hidden, and the site's visible time and the secret don't depend on it.
  startStar(label) {
    this.setView({ kind: 'star', state: 'intro', q: label }, { entry: 'fun' });
  }

  starChoice(id, label) {
    if (id === 'start') { this.playStar(label); return; }
    if (id === 'resume') { this.resumeStar(); return; }
    // stop: the game ends without a result
    this.stopGames();
    this.setView({ kind: 'intro', entry: 'fun', q: label }, { entry: 'fun' });
  }

  playStar(label) {
    this.stopGames();
    if (this.nova.act && this.nova.act !== 'walk') this.nova.cancel();
    // home is where she was (or where she was walking back to), so she ends the game there
    const walk = this.nova.act === 'walk' && this.nova.path[this.nova.path.length - 1];
    const g = {
      kind: 'star', state: 'play', t: 0, score: 0, missed: 0, spawned: 0, run: 0, lv: 1, top: 1, breather: false,
      stars: [], next: CATCH.firstAt, lastX: null, lastArr: null,
      home: walk ? { x: walk.x, y: walk.y } : { x: this.nova.x, y: this.nova.y }, keys: { left: false, right: false }, off: [], raf: 0, done: false,
    };
    if (walk) this.nova.cancel();
    this.game = g;
    this.frozen = true; // the panel stays put while she plays inside it
    this.setView({ kind: 'star', state: 'play', q: label }, { entry: 'fun', anim: false });
    this.mountStar(g);
  }

  // the play area: a stage-sized piece of sky with the score line above it
  starHTML() {
    return `<div class="ng-game">
      <p class="ng-hud"><span>Stars <b data-hud="score">0</b></span><span>Left <b data-hud="left">${CATCH.total}</b></span><span>Level <b data-hud="level">1</b></span><span data-hud="goal">Goal <b>${CATCH.goal}</b></span></p>
      <div class="ng-field" tabindex="0" role="application" aria-label="${esc(F.fieldLabel)}">
        <p class="ng-toast" aria-live="polite"></p>
        <div class="ng-pause" hidden><p>${esc(F.paused)}</p><button class="ng-q" data-star="resume">${esc(F.resume)}</button></div>
      </div>
    </div>`;
  }

  fitStar() {
    const field = this.stageEl.querySelector('.ng-cur:not(.ng-leave) .ng-field');
    if (!field) return;
    const hud = field.previousElementSibling;
    field.style.height = `${Math.round(Math.max(200, this.logEl.clientHeight - 24 - hud.offsetHeight - 8))}px`;
  }

  mountStar(g) {
    const field = this.stageEl.querySelector('.ng-cur:not(.ng-leave) .ng-field');
    if (!field) return;
    g.field = field;
    const hud = (k) => field.parentNode.querySelector(`[data-hud="${k}"]`);
    g.hud = { score: hud('score'), left: hud('left'), level: hud('level'), goal: hud('goal') };
    const on = (el, type, fn, opt) => { el.addEventListener(type, fn, opt); g.off.push(() => el.removeEventListener(type, fn, opt)); };
    // drag anywhere in the sky: Nova follows the pointer left and right (grab her and she keeps her place under it)
    let drag = null;
    on(field, 'pointerdown', (e) => {
      if (e.button !== 0 || g.state !== 'play' || e.target.closest('button')) return;
      const n = this.nova.rect();
      const onHer = e.clientX >= n.x && e.clientX <= n.x + n.w && e.clientY >= n.y - 10;
      drag = { id: e.pointerId, off: onHer ? e.clientX - n.x : n.w / 2 };
      try { field.setPointerCapture(e.pointerId); } catch (_) { /* fine */ }
      this.nova.steer(e.clientX - drag.off);
      field.classList.add('dragging');
      field.focus({ preventScroll: true });
    });
    on(field, 'pointermove', (e) => { if (drag && e.pointerId === drag.id && g.state === 'play') this.nova.steer(e.clientX - drag.off); });
    const up = (e) => { if (drag && e.pointerId === drag.id) { drag = null; field.classList.remove('dragging'); } };
    on(field, 'pointerup', up);
    on(field, 'pointercancel', up);
    // arrow keys, only while the sky has focus (the rest of the page keeps its keys)
    on(field, 'keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      g.keys[e.key === 'ArrowLeft' ? 'left' : 'right'] = true;
    });
    on(field, 'keyup', (e) => { if (e.key === 'ArrowLeft') g.keys.left = false; if (e.key === 'ArrowRight') g.keys.right = false; });
    on(field, 'blur', () => { g.keys.left = g.keys.right = false; });
    on(field, 'click', (e) => { if (e.target.closest('[data-star="resume"]')) this.resumeStar(); });
    // a hidden tab pauses the game; it waits for Resume
    on(document, 'visibilitychange', () => { if (document.visibilityState !== 'visible') this.pauseStar(g); });
    on(window, 'resize', () => { this.frozen = false; this.position(); this.frozen = true; this.fitStar(); this.nova.setFloor(this.starFloor(g)); });
    this.fitStar();
    this.nova.control(true);
    this.nova.setFloor(this.starFloor(g));
    this.nova.steer(this.starFloor(g).minX + (this.starFloor(g).maxX - this.starFloor(g).minX) / 2);
    field.focus({ preventScroll: true });
    g.last = performance.now();
    g.raf = requestAnimationFrame((t) => this.starLoop(g, t));
  }

  // where Nova walks: the bottom of the sky, edge to edge
  starFloor(g) {
    const r = g.field.getBoundingClientRect(), n = this.nova.rect();
    return { y: r.bottom - n.h - 3, minX: r.left - n.w * 0.06, maxX: r.right - n.w * 0.86 };
  }

  starLoop(g, now) {
    if (this.game !== g || g.done) return;
    if (!g.field.isConnected) { this.mountLost(g); return; }
    // the game's own clock, in small steps so a slow frame can't let a star slip through
    let dt = Math.min(600, now - g.last);
    g.last = now;
    if (g.state === 'play') {
      this.nova.setFloor(this.starFloor(g));
      const fr = g.field.getBoundingClientRect();
      while (dt > 0 && !g.done) { const h = Math.min(16, dt); dt -= h; this.starStep(g, h, fr); }
    }
    if (g.done) return;
    this.drawStars(g);
    g.raf = requestAnimationFrame((t) => this.starLoop(g, t));
  }

  // the panel was re-drawn under the game (it shouldn't be): end it cleanly rather than play on in the dark
  mountLost(g) { this.endStar(g); this.setView({ kind: 'star', state: 'intro' }, { entry: 'fun' }); }

  starStep(g, h, fr) {
    g.t += h;
    const W = fr.width, H = fr.height, C = CATCH, P = LEVELS[g.lv - 1], r = C.size / 2, sec = g.t / 1000;
    if (g.keys.left !== g.keys.right) this.nova.steer(this.nova.tx + (g.keys.left ? -1 : 1) * C.move * (h / 1000));
    const n = this.nova.rect(), floorTop = H - 3 - n.h;   // where her head is when she stands on the floor
    // a new star, at this level's pace
    if (g.spawned < C.total && g.t >= g.next && g.stars.filter((s) => !s.out).length < C.maxOn) {
      const arrive = sec + P.fall;
      if (g.lastArr !== null && arrive - g.lastArr < C.minArrive) {
        // a faster star would land on top of the last one: wait a moment instead of making an impossible pair
        g.next = g.t + (C.minArrive - (arrive - g.lastArr)) * 1000;
      } else {
        const lo = r + 6, hi = W - r - 6;
        // how far she can get between the last star landing and this one: reaction time off, the rest at C.move
        const reach = g.lastArr === null ? W : Math.max(0, (arrive - g.lastArr - 0.12) * C.move * 0.8);
        let x;
        if (g.lastX === null) x = lo + Math.random() * (hi - lo);
        else if (g.breather) x = Math.max(lo, Math.min(hi, g.lastX + (Math.random() * 2 - 1) * 30)); // after a level up, a breather
        else { // left or right of the last one, at least this level's step away and never out of reach (the roomier side more often)
          const min = Math.min(P.step * W, reach * 0.9);
          const sides = [[Math.max(lo, g.lastX - reach), g.lastX - min], [g.lastX + min, Math.min(hi, g.lastX + reach)]].filter(([a, b]) => b > a);
          if (sides.length) {
            const room = sides.reduce((t, [a, b]) => t + b - a, 0);
            let u = Math.random() * room, side = sides[sides.length - 1];
            for (const sd of sides) { if (u <= sd[1] - sd[0]) { side = sd; break; } u -= sd[1] - sd[0]; }
            x = side[0] + Math.random() * (side[1] - side[0]);
          } else x = Math.max(lo, Math.min(hi, g.lastX));
        }
        g.breather = false;
        const el = document.createElement('span');
        el.className = 'ng-fs';
        el.innerHTML = `<i>${STAR_SVG}</i>`;
        g.field.appendChild(el);
        // speed from this level's fall time and this sky's height, so phones and desktops play the same
        g.stars.push({ x, y: -r, v: (floorTop + n.h * 0.12 + r) / P.fall, el, out: false });
        this.drawStar(g.stars[g.stars.length - 1]); // in place from its first frame, never at the corner
        g.spawned += 1; g.lastX = x; g.lastArr = arrive;
        g.next = g.t + P.gap * 1000 * (1 + (Math.random() * 2 - 1) * C.jitter);
      }
    }
    // Nova's catching area: her head and paws, a little generous, from where she really is now
    const nx = n.x - fr.left, ny = n.y - fr.top;
    const box = { l: nx + n.w * C.catchL - r, r: nx + n.w * C.catchR + r, t: ny + n.h * 0.12 - r, b: ny + n.h * 0.72 + r };
    for (const s of g.stars) {
      if (s.out) continue;
      s.y += s.v * (h / 1000);
      if (s.x >= box.l && s.x <= box.r && s.y >= box.t && s.y <= box.b) { this.catchStar(g, s); continue; }
      if (s.y - r > H) this.missStar(g, s);
    }
    g.stars = g.stars.filter((s) => !s.out || s.el.isConnected);
    if (g.score + g.missed >= C.total) this.finishStar(g);
  }

  // missed: it falls out of the sky; the run starts over and the pace eases by a level (no scolding)
  missStar(g, s) {
    s.out = true;
    g.missed += 1; g.run = 0;
    if (g.lv > 1) { g.lv -= 1; this.starLevel(g); }
    this.drawStar(s);
    s.el.classList.add('gone');
    setTimeout(() => s.el.remove(), 360);
    g.hud.left.textContent = CATCH.total - g.score - g.missed;
  }

  starLevel(g) {
    g.hud.level.textContent = g.lv;
    g.hud.level.classList.remove('bump');
    void g.hud.level.offsetWidth; // restart the little pulse
    g.hud.level.classList.add('bump');
  }

  catchStar(g, s) {
    if (s.out) return; // each star counts once
    s.out = true;
    g.score += 1; g.run += 1;
    this.drawStar(s); // it lights up exactly where it touched her
    s.el.classList.add('got');
    setTimeout(() => s.el.remove(), 320);
    this.nova.hop();
    g.hud.score.textContent = g.score;
    g.hud.left.textContent = CATCH.total - g.score - g.missed;
    if (g.score >= CATCH.goal) g.hud.goal.classList.add('met');
    if (g.run >= CATCH.upAfter) {
      g.run = 0;
      if (g.lv < CATCH.levels) { // three in a row: a level up, and a breather before the faster stars
        g.lv += 1; g.top = Math.max(g.top, g.lv); g.breather = true;
        this.starLevel(g);
        this.starToast(g, F.starLevel.replace('{n}', g.lv));
      } else this.starToast(g, F.starStreak);
    }
  }

  starToast(g, text) {
    const t = g.field.querySelector('.ng-toast');
    t.textContent = text;
    t.classList.add('on');
    clearTimeout(g.toast);
    g.toast = setTimeout(() => t.classList.remove('on'), 1400);
  }

  drawStar(s) { const r = CATCH.size / 2; s.el.style.transform = `translate3d(${(s.x - r).toFixed(1)}px, ${(s.y - r).toFixed(1)}px, 0)`; }

  drawStars(g) {
    for (const s of g.stars) if (!s.out) this.drawStar(s);
  }

  pauseStar(g) {
    if (this.game !== g || g.state !== 'play') return;
    g.state = 'paused';
    g.keys.left = g.keys.right = false;
    this.st.view.state = 'paused';
    g.field.querySelector('.ng-pause').hidden = false;
    this.renderChoices([['star:resume', F.resume], ['star:stop', F.stop]]);
  }

  resumeStar() {
    const g = this.game;
    if (!g || g.kind !== 'star' || g.state !== 'paused') return;
    g.state = 'play';
    g.last = performance.now();
    this.st.view.state = 'play';
    g.field.querySelector('.ng-pause').hidden = true;
    this.renderChoices([['star:stop', F.stop]]);
    g.field.focus({ preventScroll: true });
  }

  // time's up: no more stars, and the result is worked out once
  finishStar(g) {
    if (g.done) return;
    const st = this.st.star, score = g.score, top = g.top;
    const out = starOutcome(score, CATCH.total, CATCH.goal, this.st.fetch.unlocked), reached = out.reached;
    if (out.unlock) { // all 50: the white star is theirs for this round of browsing (it appears once she's back and has celebrated)
      const f = this.st.fetch;
      f.unlocked = true; f.resting = false;
      this.fetch.pending = true;
    }
    // the best game this round: the highest level reached, then the most stars
    const better = top > st.bestLevel || (top === st.bestLevel && score > st.bestStars);
    const newBest = st.plays > 0 && better;
    if (better) { st.bestLevel = top; st.bestStars = score; }
    st.plays += 1;
    const home = this.endStar(g);
    this.setView({ kind: 'star', state: 'done', score, top, reached, perfect: out.perfect, gift: out.unlock, bestLevel: st.bestLevel, bestStars: st.bestStars, newBest }, { entry: 'fun' });
    home.then(async (ok) => {
      if (ok && !this.game && this.st.view.kind === 'star' && this.st.view.state === 'done') await (reached ? this.nova.party() : this.nova.oops());
      if (out.unlock) this.fetch.reveal(); // back home, celebrated (or cut short by a click): now the star rises from her paws
    });
  }

  // ends a game (finished or not): no loop, no stars, no listeners; Nova walks back to where she was
  endStar(g) {
    g.done = true;
    cancelAnimationFrame(g.raf);
    clearTimeout(g.toast);
    g.off.forEach((f) => f());
    g.off = [];
    g.stars.forEach((s) => s.el.remove());
    g.stars = [];
    if (this.game === g) this.game = null;
    this.nova.control(false);
    this.frozen = true;
    return this.nova.goTo(g.home.x, g.home.y).then((ok) => {
      if (!this.game) { this.frozen = false; this.position(); }
      return ok;
    });
  }

  // ───────── Guess my favorite photo ─────────
  // The first three launches are a little story that doesn't score: two guesses, then "I love every photo".
  // After that it's a real game: three photos, one answer fixed before the visitor clicks, one guess, a point if right.
  // Ten guesses make a set (the story counts as the first three). Then she is off duty until she gets a treat she likes;
  // matcha starts a new set (the score carries on). All of it lives in the round, so pages and reopening don't reset it.
  startPhoto(label) {
    const ph = this.st.photo;
    if (ph.runs < 3) { this.photoStory(label); return; }
    if (ph.phase === 'rest' || ph.phase === 'treat') { this.offDuty(label, true); return; }      // no new question while off duty
    if (ph.phase === 'guess' && ph.q && ph.q.pick === null) { this.setView({ kind: 'pgame', q: label }, { entry: 'fun' }); return; } // same question, same answer
    if (ph.done >= SET) { this.offDuty(label, false); return; }
    this.newQuestion();
    this.setView({ kind: 'pgame', q: label }, { entry: 'fun' });
  }

  photoStory(label) {
    const ph = this.st.photo, all = GUIDE.photos.filter((s) => photoBySlug(s));
    ph.runs += 1;
    const run = ph.runs;
    if (run === 3) { ph.done = 3; ph.phase = 'ready'; this.setView({ kind: 'photoEgg', q: label }, { entry: 'fun' }); return; }
    // runs 1 and 2: three photos, one secret favorite (a different one the second time)
    const prev = ph.favs[ph.favs.length - 1];
    const fav = pick(all.filter((s) => s !== prev));
    const ids = shuffle([fav, ...shuffle(all.filter((s) => s !== fav)).slice(0, 2)]);
    ph.favs.push(fav);
    ph.shown = [...ph.shown, ...ids].slice(-12);
    this.setView({ kind: 'photo', run, ids, fav, picked: null, q: label }, { entry: 'fun' });
  }

  // her personal photographs only (no time-lapse stills, no project covers, nothing from the secret)
  photoPool() { return PHOTOS.filter((p) => !p.video).map((p) => p.src.split('/').pop().replace(/\.jpg$/, '')).filter((s) => photoBySlug(s)); }

  newQuestion() {
    const ph = this.st.photo, pool = this.photoPool();
    const prev = ph.last ? ph.last.split(',') : [];
    const fresh = pool.filter((s) => !prev.includes(s)); // none of the last question's photos, so two rounds never look alike
    const ids = shuffle(fresh.length >= 3 ? fresh : pool).slice(0, 3);
    ph.q = { n: ph.done + 1, ids, ans: pick(ids), pick: null, reply: null, first: !ph.points };
    ph.points = true;
    ph.last = [...ids].sort().join(',');
    ph.phase = 'guess';
    this.save();
  }

  guess(slug) {
    const v = this.st.view;
    if (v.kind === 'pgame') { this.scoreGuess(slug); return; }
    if (v.kind !== 'photo' || v.picked) return;
    const ph = this.st.photo;
    ph.done = Math.max(ph.done, v.run || 0);
    this.patchView({ picked: slug });
    this.focusNext();
  }

  // one guess per question: the first one locks it, and only that one can score
  scoreGuess(slug) {
    const ph = this.st.photo, q = ph.q;
    if (ph.phase !== 'guess' || !q || q.pick !== null || !q.ids.includes(slug)) return;
    const right = slug === q.ans;
    q.pick = slug;
    if (right) ph.score += 1;
    ph.done = q.n;
    ph.phase = 'result';
    q.reply = this.replyLine(right ? 'right' : 'wrong');
    this.patchView({});
    this.focusNext();
  }

  // a reply from the pool, never the same one twice in a row
  replyLine(kind) {
    const pool = F[kind], ph = this.st.photo, last = ph.lines[kind];
    let i = Math.floor(Math.random() * pool.length);
    if (pool.length > 1 && i === last) i = (i + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
    ph.lines = { ...ph.lines, [kind]: i };
    return pool[i];
  }

  // after a set of ten: no more photos. She sulks once and stays that way.
  offDuty(label, again) {
    const ph = this.st.photo;
    ph.phase = 'rest';
    let line = F.offDuty;
    if (again) { ph.still = (ph.still + 1) % F.stillOff.length; line = F.stillOff[ph.still]; }
    this.setView({ kind: 'prest', line, q: label }, { entry: 'fun' });
    this.nova.holdStrip('sulk');
  }

  photoChoice(id, label) {
    const ph = this.st.photo;
    const calm = () => { if (FUN_MOVES.includes(this.nova.act)) this.nova.cancel(); };
    if (id === 'loyal') { calm(); this.setView({ kind: 'loyal', q: label }, { entry: 'fun' }); return; }
    if (id === 'points' || id === 'next' || id === 'deal') { calm(); this.startPhoto(label); return; }
    if (id === 'rest') { // still off duty, just left in peace
      calm();
      if (ph.phase === 'treat') ph.phase = 'rest';
      this.setView({ kind: 'prestok', q: label }, { entry: 'fun' });
      return;
    }
    if (id === 'treat' && (ph.phase === 'rest' || ph.phase === 'treat')) {
      ph.phase = 'treat';
      ph.treats = shuffle(['drumstick', 'matcha']); // which side is which says nothing about the answer
      this.setView({ kind: 'ptreat', said: null, taking: null, q: label }, { entry: 'fun' }); // she keeps sulking for now
    }
  }

  // ───────── treats: drag one to Nova, or tap it ─────────
  treatImg(id) { return this.stageEl.querySelector(`.ng-cur:not(.ng-leave) .ng-treat[data-treat="${id}"] .ng-treat-img`); }

  treatDown(e) {
    const btn = e.target.closest('button.ng-treat');
    if (!btn || e.button !== 0 || this.feeding || this.drag || this.st.photo.phase !== 'treat') return;
    const id = btn.dataset.treat, img = btn.querySelector('.ng-treat-img');
    const r = img.getBoundingClientRect(), sx = e.clientX, sy = e.clientY, offX = sx - r.left, offY = sy - r.top;
    let fly = null;
    const move = (ev) => {
      if (!fly) {
        if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) < 6) return;
        fly = this.makeFly(id, r);
        this.setAway(id);
        if (['sulk', 'refuse'].includes(this.nova.act)) this.nova.cancel(); // curiosity wins: she looks
      }
      this.placeFly(fly, ev.clientX - offX, ev.clientY - offY, 1);
      const c = this.flyCenter(fly), near = this.nearNova(c.x, c.y);
      fly.classList.toggle('near', near);
      this.nova.el.classList.toggle('want', near);
      this.nova.lookAt(c.x, c.y);
    };
    const up = (ev) => {
      this.releaseDrag();
      if (!fly) return; // no drag: the click that follows is a tap
      this.dragged = true;
      setTimeout(() => { this.dragged = false; }, 400);
      const c = this.flyCenter(fly);
      if (ev.type === 'pointerup' && this.nearNova(c.x, c.y)) this.giveTreat(id, fly);
      else this.flyHome(fly, id); // missed: back to its place, nothing handed over
    };
    try { btn.setPointerCapture(e.pointerId); } catch (_) { /* pointer already gone */ }
    btn.addEventListener('pointermove', move);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', up);
    this.drag = { btn, move, up };
  }

  releaseDrag() {
    const d = this.drag; if (!d) return;
    d.btn.removeEventListener('pointermove', d.move);
    d.btn.removeEventListener('pointerup', d.up);
    d.btn.removeEventListener('pointercancel', d.up);
    this.drag = null;
    this.nova.el.classList.remove('want');
  }

  // close to her mouth or paws: worked out from where she is and how big she is right now
  nearNova(px, py) {
    const n = this.nova.rect();
    return Math.hypot(px - (n.x + n.w * 0.48), py - (n.y + n.h * 0.62)) <= Math.max(n.w, n.h) * 0.8;
  }

  makeFly(id, r) {
    const f = document.createElement('div');
    f.className = 'ng-fly';
    f.setAttribute('aria-hidden', 'true');
    f.innerHTML = `<span class="ng-treat-img t-${id}"></span>`;
    document.body.appendChild(f);
    f._w = r.width; f._h = r.height;
    this.placeFly(f, r.left, r.top, 1);
    this.flies.add(f);
    return f;
  }

  placeFly(f, x, y, s) {
    f._x = x; f._y = y; f._s = s;
    f.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
  }

  flyCenter(f) { return { x: f._x + (f._w * f._s) / 2, y: f._y + (f._h * f._s) / 2 }; }

  flyTo(f, x, y, s, ms, tok) {
    if (this.reduced) ms = 0;
    f.style.transition = ms ? `transform ${ms}ms cubic-bezier(.3,.7,.3,1)` : 'none';
    this.placeFly(f, x, y, s);
    return new Promise((res) => setTimeout(() => { f.style.transition = 'none'; res(tok === undefined || tok === this.treatTok); }, ms));
  }

  // back to its slot, gently; then the slot shows it again
  async flyHome(f, id) {
    const img = this.treatImg(id), r = img ? img.getBoundingClientRect() : null;
    if (r) await this.flyTo(f, r.left, r.top, 1, 380);
    this.dropFly(f);
    if (this.away === id) this.setAway(null);
  }

  dropFly(f) { f.remove(); this.flies.delete(f); }

  setAway(id) {
    this.away = id;
    this.stageEl.querySelectorAll('.ng-treat').forEach((b) => b.classList.toggle('away', b.dataset.treat === id));
  }

  setTreatsLocked(on) {
    this.stageEl.querySelectorAll('.ng-treat').forEach((b) => { if (on) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled'); });
  }

  // one hand-over at a time; while one is happening, the treats don't respond
  async giveTreat(id, fly) {
    const ph = this.st.photo;
    if (this.feeding || ph.phase !== 'treat' || this.st.view.kind !== 'ptreat') { if (fly) this.flyHome(fly, id); return; }
    this.feeding = id;
    const tok = ++this.treatTok;
    this.setTreatsLocked(true);
    if (FUN_MOVES.includes(this.nova.act)) this.nova.cancel();
    if (!fly && !this.reduced) { const img = this.treatImg(id); if (img) { fly = this.makeFly(id, img.getBoundingClientRect()); this.setAway(id); } }
    if (id === 'drumstick') await this.refuseChicken(fly, tok);
    else await this.takeMatcha(fly, tok);
  }

  // the drumstick: held up to her, a look, a paw, and it goes back where it came from. Nothing changes.
  async refuseChicken(fly, tok) {
    const n = this.nova.rect();
    if (fly) {
      const s = 0.7, x = n.x + n.w * 0.15 - fly._w * s * 0.5, y = n.y + n.h * 0.5 - fly._h * s * 0.5;
      this.nova.lookAt(x + fly._w * s / 2, y + fly._h * s / 2);
      if (!(await this.flyTo(fly, x, y, s, 300, tok))) return;
    }
    let pushed = false;
    const push = () => {
      if (pushed || tok !== this.treatTok) return;
      pushed = true;
      this.patchView({ said: 'chicken' });
      if (fly) this.flyHome(fly, 'drumstick'); else this.setAway(null);
    };
    await this.nova.holdStrip('refuse', { onFrame: (f) => { if (f >= PUSH_FRAME) push(); } });
    push();
    if (tok !== this.treatTok) return;
    await new Promise((r) => setTimeout(r, this.reduced ? 0 : 380));
    if (tok !== this.treatTok) return;
    this.feeding = null;
    this.setTreatsLocked(false);
    if (this.kb) this.stageEl.querySelector('.ng-cur:not(.ng-leave) .ng-treat[data-treat="matcha"]')?.focus({ preventScroll: true });
  }

  // the matcha: she takes it. The cup in the air lands on the cup in her paws and goes the moment that one appears.
  async takeMatcha(fly, tok) {
    const ph = this.st.photo;
    ph.busy = true; ph.phase = 'drink';
    this.save();
    this.patchView({ taking: 'matcha' });
    const n = this.nova.rect(), s = this.nova.scale;
    if (fly) {
      const k = (DRINK_CUP.w * s) / (MATCHA_CUP.w * TREAT_K);                 // same cup size at the handoff
      const tx = n.x + (DRINK_CUP.x + DRINK_CUP.w / 2) * s, ty = n.y + (DRINK_CUP.y + DRINK_CUP.h / 2) * s;
      const cx = (MATCHA_CUP.x + MATCHA_CUP.w / 2) * TREAT_K, cy = (MATCHA_CUP.y + MATCHA_CUP.h / 2) * TREAT_K;
      this.nova.lookAt(tx, ty);                                               // she notices it first
      if (!(await this.flyTo(fly, tx - cx * k, ty - cy * k, k, 420, tok))) return;
    }
    await this.nova.drink((f) => { if (f >= DRINK_CUP_FRAME && fly && fly.isConnected) this.dropFly(fly); });
    if (fly && fly.isConnected) this.dropFly(fly);
    if (tok !== this.treatTok) return; // left the panel meanwhile: endTreat already settled it
    this.finishFeed();
    this.feeding = null; this.away = null;
    this.setView({ kind: 'pfed' }, { entry: 'fun' });
  }

  // the matcha counts once: a new set of ten, the score kept, the story not replayed
  finishFeed() {
    const ph = this.st.photo;
    if (ph.phase !== 'drink') return;
    ph.phase = 'fed'; ph.done = 0; ph.q = null; ph.busy = false; ph.treats = null; ph.sets += 1;
    this.save();
  }

  // leaving the treats (another choice, another tab, closing the panel): nothing left in the air, nothing locked
  endTreat() {
    this.releaseDrag();
    this.flies.forEach((f) => f.remove());
    this.flies.clear();
    this.away = null;
    this.dragged = false;
    if (this.feeding) { this.treatTok++; this.feeding = null; }
    if (this.st.photo.phase === 'drink') {
      this.finishFeed();
      if (this.st.view.kind === 'ptreat') this.st.view = { kind: 'pfed' };
    }
  }

  // ───────── Remember the stars ─────────
  // Three rounds, no waiting: open from the start. One order per game, random, never the same star twice in a row;
  // each round adds one star to the end (3, 4, 5 flashes). A miss replays the same round; winning all three earns
  // a little star that stays beside Nova for this round of browsing. The game lives in the round, so pages don't reset it.
  memLen() { return this.st.mem.level + 2; }

  startMem(label) {
    const m = this.st.mem;
    // a game in progress carries on at its round (shown again from the start, never a new order)
    if (m.level && m.state !== 'intro' && m.state !== 'won') { if (m.state === 'show' || m.state === 'input') m.state = 'ready'; }
    else m.state = 'intro';
    this.setView({ kind: 'mem', q: label }, { entry: 'fun' });
  }

  memAdd() {
    const s = this.st.mem.seq;
    let k;
    do k = Math.floor(Math.random() * SKY.length); while (k === s[s.length - 1]);
    s.push(k);
  }

  memNewGame(label) {
    const m = this.st.mem;
    m.seq = []; m.level = 1; m.cleared = 0;
    while (m.seq.length < this.memLen()) this.memAdd();
    this.memShow(label);
  }

  // show the current round's order from the beginning; no answers until it's over
  memShow(label) {
    this.stopGames();
    const m = this.st.mem;
    m.state = 'show'; m.got = 0; m.wrong = -1;
    const g = this.game = { kind: 'mem' };
    this.setView({ kind: 'mem', q: label }, { entry: 'fun' });
    const seq = m.seq.slice(0, this.memLen());
    const on = this.reduced ? 700 : 560, gap = this.reduced ? 320 : 260, lead = 650;
    const total = lead + seq.length * (on + gap), t0 = performance.now();
    // she watches closely for the whole show (if she is still walking back from a game, once she arrives); it never blocks a tap
    const watch = () => { if (this.game === g) this.nova.observe(Math.max(400, total - (performance.now() - t0))); };
    if (this.nova.act === 'walk') { const wait = () => (this.nova.act === 'walk' ? this.later(wait, 120) : watch()); wait(); }
    else { if (this.nova.act) this.nova.cancel(); watch(); }
    seq.forEach((k, i) => this.later(() => this.lightStar(k, on, 'lit'), lead + i * (on + gap)));
    this.later(() => { if (this.game === g) { m.state = 'input'; this.patchView({}); this.focusNext(); } }, total);
  }

  lightStar(k, ms, cls) {
    const b = this.stageEl.querySelector(`.ng-cur:not(.ng-leave) .ng-mstar[data-k="${k}"]`);
    if (!b) return;
    b.classList.add(cls);
    this.later(() => b.classList.remove(cls), ms);
  }

  memTap(k, btn) {
    const m = this.st.mem, seq = m.seq.slice(0, this.memLen());
    if (m.state !== 'input' || !this.game) return;
    if (k === seq[m.got]) {
      m.got += 1;
      this.save();
      // right: it lights up and shows its place in the order (a number, not just a color)
      btn.dataset.n = m.got;
      this.lightStar(k, 420, 'tap');
      const count = this.stageEl.querySelector('.ng-cur:not(.ng-leave) [data-mem="count"]');
      if (count) count.textContent = `${m.got} / ${seq.length}`;
      if (m.got === seq.length) {
        this.game = null;
        m.cleared = m.level;
        m.state = m.level >= 3 ? 'won' : 'pass';
        if (m.state === 'won') m.wins += 1;
        this.save();
        if (this.nova.act && this.nova.act !== 'walk') this.nova.cancel();
        if (m.state === 'won') this.nova.party(); // the one big celebration, at the very end
        this.later(() => { this.patchView({}); this.focusNext(); }, 380);
      }
      return;
    }
    // wrong: that star is marked, and this round stops taking answers
    this.game = null;
    m.wrong = k; m.state = 'miss';
    this.save();
    this.later(() => { this.patchView({}); this.focusNext(); }, 120);
    if (this.nova.act && this.nova.act !== 'walk') this.nova.cancel();
    this.nova.oops();
  }

  memChoice(id, label) {
    const m = this.st.mem;
    if (id === 'stop') { this.stopGames(); if (m.state === 'show' || m.state === 'input') m.state = 'ready'; this.setView({ kind: 'intro', entry: 'fun', q: label }, { entry: 'fun' }); return; }
    if (id === 'exit') { this.stopGames(); if (m.state === 'show' || m.state === 'input') m.state = 'ready'; this.setView({ kind: 'intro', entry: 'explore', q: label }, { entry: 'explore' }); return; }
    if (id === 'start' || id === 'new') { this.memNewGame(label); return; }
    if (id === 'next' && m.state === 'pass' && m.level < 3) { m.level += 1; this.memAdd(); this.memShow(label); return; }
    if ((id === 'retry' || id === 'replay') && m.level && m.state !== 'won') { this.memShow(label); return; } // same order, same round
    if (id === 'choose') { this.setView({ kind: 'memStar', q: label }, { entry: 'fun' }); return; }
    if (id === 'gold' || id === 'moon') {
      this.st.reward = id;
      this.save();
      this.applyReward();
      this.setView({ kind: 'memStarDone', q: label }, { entry: 'fun' });
    }
  }

  // the little star beside Nova: one at most, in the color chosen; it stays for this round of browsing
  applyReward() {
    const c = this.st.reward;
    let el = this.nova.el.querySelector('.nova-reward');
    if (!c) { el?.remove(); return; }
    if (!el) {
      el = document.createElement('span');
      el.className = 'nova-reward';
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = STAR_SVG;
      this.nova.el.appendChild(el);
    }
    el.dataset.color = c;
  }

  // ───────── the secret (10 minutes on the site, nothing to do with the games) ─────────
  onRound(type) {
    if (type === 'sync') { // back to a page kept in memory: take the round as the other pages left it
      this.stopGames(); this.normalize(); this.hideBubble(); this.hideInvite(true);
      this.applyReward();
      this.fetch.sync();
      if (this.isOpen) this.render(false);
    }
    this.checkInvite();
    this.checkSecret();
  }

  checkSecret() {
    if (this.st.secret !== 'locked' || round.elapsed < TIMES.secret || !this.canInvite()) return;
    this.st.secret = 'invited'; // offered once this round, on whichever page they are on
    this.save();
    this.showBubble();
    this.nova.whisper();
  }

  // only when nothing else is going on: panel closed, no game, Nova not busy or held, no photo or film open or playing,
  // and neither of her bubbles already showing (the secret and the invitation never appear together)
  canInvite() {
    const n = this.nova;
    return document.visibilityState === 'visible' && !this.isOpen && !this.game && !n.act && !n.dragging && !n.pressed && !n.settling
      && this.bub.hidden && this.ib.hidden && !this.mediaBusy() && this.fetch.calm()
      && !document.querySelector('.lb.open') && !document.querySelector('.menu.open');
  }

  // a film or time-lapse playing on the page, something full screen, or an embedded player being used
  mediaBusy() {
    if (document.fullscreenElement || document.activeElement?.tagName === 'IFRAME') return true;
    return [...document.querySelectorAll('video')].some((v) => !v.paused && !v.ended);
  }

  showBubble() {
    this.bub.hidden = false;
    this.placeBubble();
    requestAnimationFrame(() => this.bub.classList.add('show'));
    this.followNova();
  }

  hideBubble() { this.bub.classList.remove('show'); this.bub.hidden = true; }

  // while a bubble shows and she is being moved, it stays beside her
  followNova() {
    if (this.following) return;
    this.following = true;
    const step = () => {
      if (this.bub.hidden && this.ib.hidden) { this.following = false; return; }
      if (this.nova.settling || this.nova.path.length) this.placeBubble();
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  placeBubble() {
    this.placeOne(this.bub, 280);
    this.placeOne(this.ib, 300);
  }

  placeOne(b, maxW) {
    if (!b || b.hidden) return;
    const n = this.nova.rect(), W = innerWidth, H = innerHeight, m = 12, top = 72;
    const w = Math.min(maxW, W - m * 2);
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

  // ───────── the invitation (once a round, only for visitors who haven't opened Nova) ─────────
  // The usual one comes after TIMES.invite.normal of visible time on the site; dragging her can bring an earlier one,
  // with its own line. Either one showing (or the visitor opening Nova) ends both for this round.

  onDrop() {
    const iv = this.st.invite;
    if (iv.opened || iv.shown) return;
    iv.dragged = true; iv.waiting = 'drag';
    this.save();
    // she has to stay put a moment first; dragging her again starts the wait over
    this.dropReadyAt = performance.now() + TIMES.invite.afterDrop;
    clearTimeout(this.dropTimer);
    this.dropTimer = setTimeout(() => this.checkInvite(), TIMES.invite.afterDrop + 50);
  }

  checkInvite() {
    const iv = this.st.invite, T = TIMES.invite;
    if (iv.opened || iv.shown) { if (iv.waiting) { iv.waiting = null; this.save(); } return; }
    const t = round.elapsed;
    if (t < T.quiet) return;
    const kind = iv.waiting === 'drag' && performance.now() >= this.dropReadyAt ? 'drag' : t >= T.normal ? 'time' : null;
    if (!kind) return;
    // due, but something is going on (a drag, a film, a photo, the panel, the other bubble): wait for a calm moment
    if (!this.canInvite()) { if (!iv.waiting) { iv.waiting = kind; this.save(); } return; }
    this.showInvite(kind);
  }

  showInvite(kind) {
    const iv = this.st.invite, I = GUIDE.invite;
    iv.shown = true; iv.kind = kind; iv.waiting = null;
    if (kind !== 'drag' && iv.line === null) iv.line = Math.floor(Math.random() * I.lines.length);
    this.save();
    clearTimeout(this.dropTimer);
    const ib = this.ib;
    ib.hidden = false;
    ib.querySelector('p').textContent = kind === 'drag' ? I.drag : I.lines[iv.line];
    this.placeBubble();
    requestAnimationFrame(() => ib.classList.add('show'));
    this.followNova();
    this.nova.wave();
    this.inviteLive = true;
    this.inviteLeft = TIMES.invite.linger;
    this.holdInvite();
  }

  // the auto-hide countdown runs only while nobody is reading it: not hovered, no focus inside, tab visible
  holdInvite() {
    const ib = this.ib;
    if (!this.inviteLive) return;
    const held = this.inviteHover || ib.contains(document.activeElement) || document.visibilityState !== 'visible';
    if (held) {
      if (this.inviteTimer) { clearTimeout(this.inviteTimer); this.inviteTimer = 0; this.inviteLeft = Math.max(0, this.inviteDue - performance.now()); }
    } else if (!this.inviteTimer) {
      const ms = Math.max(this.inviteLeft, 3000); // after a pause, always a few seconds more
      this.inviteDue = performance.now() + ms;
      this.inviteTimer = setTimeout(() => { this.inviteTimer = 0; this.hideInvite(); }, ms);
    }
  }

  hideInvite(now) {
    const ib = this.ib;
    clearTimeout(this.inviteTimer); this.inviteTimer = 0; this.inviteLeft = 0; this.inviteHover = false; this.inviteLive = false;
    if (!ib || ib.hidden) return;
    ib.classList.remove('show');
    if (now || this.reduced) ib.hidden = true;
    else setTimeout(() => { if (!ib.classList.contains('show')) ib.hidden = true; }, 320);
  }

  answerInvite(id) {
    const hadFocus = this.ib.contains(document.activeElement);
    if (id === 'close') { // no more invitations this round; Nova herself works as before
      this.hideInvite();
      if (hadFocus) this.nova.el.focus({ preventScroll: true });
      return;
    }
    this.hideInvite(true);
    const I = GUIDE.invite, entry = id === 'work' ? 'explore' : 'fun';
    this.stopGames();
    if (FUN_MOVES.includes(this.nova.act)) this.nova.cancel();
    // straight to that part of the guide: the work questions, or the games (each with its usual unlocks)
    this.setView({ kind: 'intro', entry, q: id === 'work' ? I.work : I.play }, { entry, anim: false });
    this.open();
  }

  secretChoice(id, label) {
    if (id === 'later') { this.st.secret = 'later'; this.setView({ kind: 'later', q: label }, { entry: 'meet' }); return; }
    this.st.secret = 'told';
    this.setView({ kind: 'secret', i: 0, q: label }, { entry: 'meet' });
    if (!this.nova.act) this.nova.whisper();
  }
}
