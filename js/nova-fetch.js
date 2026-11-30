// Fetch: the white star, the prize for catching every star in Catch a star.
// The star is its own small button beside Nova (a 20px SVG star in a 44×44 hit area); nothing covers the page.
// Throw it and the real Nova runs after it, jumps to catch it, carries it back in front of her paws and hands it back
// near your pointer:  home/parked → drag or aim → chase (the star flies, she runs) → catch → carry → deliver → parked.
// Three ways to throw: drag and let go; tap the star, then tap a clear spot; or Enter, the arrow keys, Enter.
// One round at a time. If something else needs her (her panel, a drag, a game, a photo or film), the round ends softly:
// she stops where she is and the star floats back beside her. All timing runs on her animation frames, so a hidden tab
// simply pauses it and nothing jumps ahead when it comes back.
import { GUIDE } from './content.js';
import { round } from './nova-round.js';

const T = GUIDE.fetch;
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.6 6.1 6.6.6-5 4.4 1.5 6.5L12 16.7 6.3 20.1l1.5-6.5-5-4.4 6.6-.6z"/></svg>';
const TOP = 72;          // keep clear of the header
const M = 14;            // keep this far from the screen's edges
const HALF = 22;         // half the star's hit area
const MAX_THROW = 420;   // px: the farthest a drag throw goes
const REACH = 42;        // px between her paws and the star when she can catch it
const RECALL = 12;       // s with nothing happening before the star drifts back to her (and she walks back to her spot)
const CHAT_GAP = 9000;   // ms between two of her remarks, at least
const BUSY = ['chase', 'catch', 'carry', 'deliver'];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const ease = (t) => 1 - Math.pow(1 - t, 3);
// controls that keep their own click while you are choosing where to toss: the click goes to them, the toss is called off
const CONTROLS = 'a, button, input, textarea, select, label, summary, video, audio, iframe, [role="button"], [contenteditable=""], [contenteditable="true"], .ng, .ng-bub, .lb, .nova, .menu, #siteHead';

export class NovaFetch {
  constructor(nova, { reduced = false, othersQuiet = () => true } = {}) {
    this.nova = nova;
    this.reduced = reduced;
    this.othersQuiet = othersQuiet; // no other bubble of hers is showing
    this.state = 'off';
    this.pos = { x: 0, y: 0 };
    this.rot = 0; this.scale = 1; this.alpha = 1;
    this.tok = -1;           // her act token for the current round
    this.waits = [];         // frame-based waits: { left } seconds or { until } a condition
    this.pending = false;    // unlocked just now: wait for her to come back and celebrate before the star appears
    this.lastSay = 0; this.lastLine = '';
    this.build();
    nova.onTick = (now) => this.frame(now);
    addEventListener('resize', () => this.onResize());
    this.sync();
  }

  get st() { return round.st.fetch; }
  get busy() { return BUSY.includes(this.state); }
  // nothing going on that another bubble of hers would interrupt
  calm() { return !this.busy && this.state !== 'drag' && this.state !== 'aim' && this.say.hidden; }

  // ───────── DOM ─────────
  build() {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'nova-fetch';
    el.hidden = true;
    el.setAttribute('aria-label', T.label);
    el.innerHTML = `<span class="nf-star">${STAR}</span>`;
    document.body.appendChild(el);
    this.el = el;
    this.starEl = el.firstElementChild;
    el.addEventListener('pointerdown', (e) => this.onDown(e));
    el.addEventListener('pointermove', (e) => this.onMove(e));
    el.addEventListener('pointerup', (e) => this.onUp(e));
    el.addEventListener('pointercancel', () => this.onCancel());
    el.addEventListener('keydown', (e) => this.onKey(e));
    el.addEventListener('click', (e) => e.preventDefault()); // pointer and keys are handled above

    const say = document.createElement('div');
    say.className = 'nova-say';
    say.hidden = true;
    say.setAttribute('role', 'status');
    say.setAttribute('aria-live', 'polite');
    document.body.appendChild(say);
    this.say = say;

    const aim = document.createElement('div');
    aim.className = 'nova-aim';
    aim.hidden = true;
    aim.setAttribute('aria-hidden', 'true');
    document.body.appendChild(aim);
    this.aimEl = aim;

    this.onAimClick = this.onAimClick.bind(this);
    this.onAimEsc = this.onAimEsc.bind(this);
    this.onTrack = (e) => { if (e.pointerType === 'mouse' || e.pointerType === 'pen') this.pointer = { x: e.clientX, y: e.clientY }; };
    this.onLeave = () => { this.pointer = null; };
  }

  // ───────── showing and hiding ─────────
  // take the round's state as it is (a new page, or back to one kept in memory): a stable star beside her, or none
  sync() {
    this.stop();
    const f = this.st;
    if (!f.unlocked || f.resting || this.pending) { this.hideNow(); return; }
    if (this.state === 'off') { this.state = 'home'; this.pos = this.anchor(); this.appear = 1; this.el.hidden = false; this.render(); }
  }

  // the moment it becomes hers: it rises from her paws and settles beside her
  reveal() {
    const f = this.st;
    this.pending = false;
    if (!f.unlocked || f.resting) return;
    if (this.state === 'hiding') { this.state = 'home'; this.appear = this.alpha; return; } // called back while it was fading
    if (this.state !== 'off') return;
    this.state = 'home';
    this.pos = this.paw();
    this.appear = this.reduced ? 1 : 0;
    this.el.hidden = false;
    this.render();
  }

  show() { this.st.resting = false; round.save(); this.reveal(); }

  // put away for now: it floats back into her paws and fades; "Play fetch" brings it back
  rest() {
    this.st.resting = true;
    round.save();
    this.stop();
    if (this.state === 'off') return;
    this.state = 'hiding';
    this.fade = this.reduced ? 1 : 0;
  }

  hideNow() { this.state = 'off'; this.el.hidden = true; this.el.blur(); }

  // her bubble line when you choose to play: once with the how-to, after that just the nudge
  invite() {
    const first = !this.st.hinted;
    this.st.hinted = true;
    round.save();
    this.speak(T.go, { force: true, ms: first ? 4200 : 2600, sub: first ? T.hint : '' });
  }

  // ───────── where things are ─────────
  // beside her, low on her left (her tail is on the right, Remember the stars' little star sits by her ear)
  anchor() {
    const n = this.nova.rect();
    let x = n.x - 24;
    if (x < M + HALF) x = n.x + n.w + 18; // too close to the left edge: her other side
    return { x: clamp(x, M + HALF, innerWidth - M - HALF), y: clamp(n.y + n.h * 0.68, TOP + HALF, innerHeight - M - HALF) };
  }

  // just in front of her paws: where she holds it (centred on her body, so turning around never moves it to the wrong side)
  paw() { const n = this.nova.rect(); return { x: n.x + n.w * 0.46, y: n.y + n.h * 0.64 }; }

  // anywhere she can reach and that is on screen, under the header, with a margin
  clampStar(p) {
    const n = this.nova, B = n.bounds(), dx = n.w * 0.46, dy = n.h * 0.64;
    return {
      x: clamp(p.x, Math.max(M + HALF, B.l + dx), Math.min(innerWidth - M - HALF, B.r + dx)),
      y: clamp(p.y, Math.max(TOP + HALF, B.t + dy), Math.min(innerHeight - M - HALF, B.b + dy)),
    };
  }

  // where she stands so her paws are at p (kept inside the screen)
  spotFor(p) {
    const n = this.nova, B = n.bounds();
    return { x: clamp(p.x - n.w * 0.46, B.l, B.r), y: clamp(p.y - n.h * 0.64, B.t, B.b) };
  }

  // where she stands to hand it back: beside the point, on the side she comes from, far enough that she doesn't cover it
  // (her body reaches a little further to the right of her paws than to the left)
  spotNear(hb) {
    const side = this.paw().x >= hb.x ? 1 : -1, w = this.nova.w;
    return this.spotFor({ x: hb.x + side * (side > 0 ? w * 0.58 : w * 0.68), y: hb.y + 4 });
  }

  // the hand-back point, chosen once as she turns back: the mouse if it is on the page, otherwise where the throw began;
  // never right where she caught it, so there is always a real "bringing it back"
  handback() {
    const s = this.pos;
    let p = this.pointer || this.release;
    if (dist(p, s) < 120) p = this.release;
    if (dist(p, s) < 120) {
      const c = { x: innerWidth / 2, y: innerHeight * 0.6 }, d = dist(s, c) || 1;
      p = { x: s.x + ((c.x - s.x) / d) * 150, y: s.y + ((c.y - s.y) / d) * 150 };
    }
    return this.clampStar(p);
  }

  // ───────── pointer: drag and let go (a tap selects it for tap-to-toss) ─────────
  ready() { return (this.state === 'home' || this.state === 'parked' || this.state === 'aim') && !this.nova.ctrl; }

  onDown(e) {
    if (e.button !== 0 || !this.ready()) return;
    if (this.state === 'aim') { this.endAim(); return; } // tapping it again puts it down
    e.preventDefault();
    try { this.el.setPointerCapture(e.pointerId); } catch (_) { /* fine */ }
    const t = performance.now();
    this.drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: e.clientX - this.pos.x, oy: e.clientY - this.pos.y, moved: false, samples: [[t, e.clientX, e.clientY]], type: e.pointerType };
    this.nova.wakeUp();
  }

  onMove(e) {
    const d = this.drag;
    if (!d || e.pointerId !== d.id) return;
    const t = performance.now();
    d.samples.push([t, e.clientX, e.clientY]);
    while (d.samples.length > 2 && t - d.samples[0][0] > 120) d.samples.shift();
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 8) {
      d.moved = true;
      this.state = 'drag';
      this.el.classList.add('dragging');
    }
    if (!d.moved) return;
    this.pos = { x: clamp(e.clientX - d.ox, M + HALF, innerWidth - M - HALF), y: clamp(e.clientY - d.oy, TOP + HALF, innerHeight - M - HALF) };
    this.nova.lookAt(this.pos.x, this.pos.y); // she watches it
    this.render();
  }

  onUp(e) {
    const d = this.drag;
    if (!d || e.pointerId !== d.id) return;
    this.drag = null;
    this.el.classList.remove('dragging');
    try { this.el.releasePointerCapture(e.pointerId); } catch (_) { /* fine */ }
    if (!d.moved) { this.startAim('tap'); return; } // a tap, not a drag
    // which way and how hard: the last ~100 ms of the drag
    const [t0, x0, y0] = d.samples[0], t1 = performance.now();
    const dt = Math.max(16, t1 - t0) / 1000, vx = (e.clientX - x0) / dt, vy = (e.clientY - y0) / dt, speed = Math.hypot(vx, vy);
    const release = { x: this.pos.x, y: this.pos.y };
    let dir = null, len = 0;
    if (speed > 160) { dir = { x: vx / speed, y: vy / speed }; len = clamp(speed * 0.3, 90, MAX_THROW); }
    else { // a slow drag: its direction, if it went somewhere
      const gx = e.clientX - d.sx, gy = e.clientY - d.sy, g = Math.hypot(gx, gy);
      if (g > 60) { dir = { x: gx / g, y: gy / g }; len = clamp(g * 1.2, 90, MAX_THROW); }
    }
    this.release = d.type === 'mouse' ? release : { x: e.clientX, y: e.clientY };
    if (!dir) { this.park(); return; } // just put down where you let go
    this.throwTo({ x: release.x + dir.x * len, y: release.y + dir.y * len });
  }

  onCancel() {
    if (!this.drag) return;
    this.drag = null;
    this.el.classList.remove('dragging');
    if (this.state === 'drag') this.park();
  }

  park() { this.state = 'parked'; this.idle = 0; this.render(); }

  // ───────── tap or keys: choose a spot ─────────
  startAim(mode) {
    this.aimFrom = this.state === 'aim' ? this.aimFrom : this.state;
    this.state = 'aim';
    this.aimMode = mode;
    this.el.classList.add('aiming');
    document.addEventListener('keydown', this.onAimEsc, true);
    if (mode === 'tap') {
      this.speak(T.tapHint, { force: true, ms: 3000 });
      // only from the next click on: the tap that chose the star is not a target
      setTimeout(() => { if (this.state === 'aim' && this.aimMode === 'tap') document.addEventListener('click', this.onAimClick, true); }, 0);
    } else {
      this.mark = this.clampStar({ x: this.pos.x + (this.pos.x > innerWidth / 2 ? -160 : 160), y: this.pos.y - 30 });
      this.aimEl.hidden = false;
      this.placeMark();
      this.speak(T.keyHint, { force: true, ms: 3200 });
    }
  }

  endAim() {
    document.removeEventListener('click', this.onAimClick, true);
    document.removeEventListener('keydown', this.onAimEsc, true);
    this.aimEl.hidden = true;
    this.el.classList.remove('aiming');
    if (this.state === 'aim') { this.state = this.aimFrom === 'parked' ? 'parked' : 'home'; this.idle = 0; }
  }

  onAimClick(e) {
    if (this.state !== 'aim') { this.endAim(); return; }
    if (this.el.contains(e.target)) return;
    const control = e.target.closest && e.target.closest(CONTROLS);
    this.endAim();
    if (control) return; // a link, a button, a video, her panel: it does what it always does; the toss is off
    this.release = { ...this.pos };
    this.throwTo({ x: e.clientX, y: e.clientY });
  }

  onAimEsc(e) { if (e.key === 'Escape' && this.state === 'aim') { e.stopPropagation(); this.endAim(); } }

  placeMark() { this.aimEl.style.transform = `translate3d(${this.mark.x.toFixed(1)}px, ${this.mark.y.toFixed(1)}px, 0)`; }

  // keys only while the star itself has focus: the page keeps its arrow keys
  onKey(e) {
    if (this.busy || this.state === 'off' || this.nova.ctrl) return;
    const k = e.key;
    if (this.state !== 'aim' || this.aimMode !== 'key') {
      if (k === 'Enter' || k === ' ') { e.preventDefault(); if (this.state === 'aim') this.endAim(); this.startAim('key'); }
      return;
    }
    const step = e.shiftKey ? 72 : 24;
    const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[k];
    if (move) { e.preventDefault(); this.mark = this.clampStar({ x: this.mark.x + move[0], y: this.mark.y + move[1] }); this.placeMark(); return; }
    if (k === 'Enter' || k === ' ') { e.preventDefault(); const t = this.mark; this.endAim(); this.release = { ...this.pos }; this.throwTo(t); }
  }

  // ───────── a round ─────────
  throwTo(target) {
    const n = this.nova;
    if (this.busy || n.ctrl) return;
    if (n.act === 'walk') n.halt();                   // walking back from an earlier round: she turns around for this one
    if (n.act) { this.park(); return; }               // she's in the middle of something else
    if (this.state === 'home' || !this.base) this.base = { x: n.x, y: n.y }; // her spot, to walk back to later
    const a = { ...this.pos }, b = this.clampStar(target), d = dist(a, b);
    this.fl = { a, b, t: 0, dur: this.reduced ? 0.18 : 0.32 + d / 900, arc: this.reduced ? 0 : Math.min(70, d * 0.22), spin: this.reduced ? 0 : (b.x >= a.x ? 1 : -1) * 540, done: false };
    this.state = 'chase';
    this.run();
  }

  async run() {
    const n = this.nova;
    const tok = n.begin('fetch');
    if (!tok) { this.fl = null; this.park(); return; }
    this.tok = tok;
    const live = () => tok === n.token && this.tok === tok;
    this.track(true);
    const f = this.st;
    f.rounds += 1;
    round.save();
    if (!f.greeted) { f.greeted = true; round.save(); this.speak(T.first, { force: true, ms: 3200 }); }
    else if (f.rounds >= 4 && f.rounds % 5 === 0 && Math.random() < 0.6) this.speak(T.again);

    // chase: she sets off for where it will come down
    await this.wait(this.reduced ? 0 : 0.12); if (!live()) return;
    if (!(await n.runPath([{ ...this.spotFor(this.fl.b), speed: 860 }], tok))) return;
    await this.until(() => !this.fl || this.fl.done); if (!live()) return;
    if (dist(this.paw(), this.pos) > REACH && !(await n.runPath([{ ...this.spotFor(this.pos), speed: 600 }], tok))) return;
    if (!live()) return;

    // catch: a jump, and the star goes into her paws (only now that she is really there)
    this.state = 'catch';
    this.cf = { a: { ...this.pos }, t: 0 };
    n.lookAt(this.pos.x, this.pos.y);
    await n.clip('jump', tok); if (!live()) return;
    this.state = 'carry';

    // back: to where your pointer is now (fixed from here on)
    const hb = this.handback();
    if (!(await n.runPath([{ ...this.spotNear(hb), speed: 720 }], tok))) return;
    const mine = f.rounds > 2 && Math.random() < 0.18 && this.canChat(T.mine);
    if (mine) this.speak(T.mine);
    await this.wait(this.reduced ? 0.05 : mine ? 0.6 : 0.25); if (!live()) return;

    // deliver: from her paws to just where you are
    this.state = 'deliver';
    this.dl = { a: this.paw(), b: hb, t: 0, dur: this.reduced ? 0.12 : 0.42 };
    await this.until(() => this.state !== 'deliver'); if (!live()) return;
    this.track(false);
    this.fl = null;
    this.tok = -1;
    n.end(tok, true);
  }

  // where the pointer is, for the hand-back (only during a round)
  track(on) {
    const html = document.documentElement;
    if (on) {
      if (this.tracking) return;
      this.tracking = true;
      addEventListener('pointermove', this.onTrack, { passive: true });
      html.addEventListener('mouseleave', this.onLeave);
    } else if (this.tracking) {
      this.tracking = false;
      removeEventListener('pointermove', this.onTrack);
      html.removeEventListener('mouseleave', this.onLeave);
      this.pointer = null;
    }
  }

  // frame-based waits: they pause with the page and resolve early (false) if the round is stopped
  wait(s) { return new Promise((res) => this.waits.push({ left: s, res })); }
  until(fn) { return new Promise((res) => this.waits.push({ until: fn, res })); }
  flushWaits() { const w = this.waits; this.waits = []; w.forEach((x) => x.res(false)); }

  // end anything in progress softly: she stops where she is, the star floats back beside her
  stop() {
    if (this.drag) { this.drag = null; this.el.classList.remove('dragging'); }
    if (this.state === 'aim') this.endAim();
    const n = this.nova;
    if (this.busy || this.state === 'drag') {
      this.fl = null; this.dl = null; this.cf = null;
      const mine = n.act === 'fetch' && n.token === this.tok;
      this.tok = -1;
      this.state = 'home';
      if (mine) n.halt();
    }
    this.track(false);
    this.flushWaits();
  }

  // a while with nothing happening: the star drifts back to her, and she walks back to her spot
  recall() {
    this.state = 'home';
    const n = this.nova, b = this.base;
    this.base = null;
    if (b && !n.act && !n.ctrl && Math.hypot(n.x - b.x, n.y - b.y) > 30) n.goTo(b.x, b.y);
  }

  onResize() {
    if (this.busy || this.state === 'drag' || this.state === 'aim') this.stop();
    if (this.state === 'parked') { this.pos = this.clampStar(this.pos); this.render(); }
  }

  // ───────── her remarks: rare, short, never on top of her other bubbles ─────────
  canChat(text) { return performance.now() - this.lastSay > CHAT_GAP && text !== this.lastLine && this.othersQuiet(); }

  speak(text, { force = false, ms = 2600, sub = '' } = {}) {
    if (!force && !this.canChat(text)) return;
    if (!this.othersQuiet()) return;
    this.lastSay = performance.now();
    this.lastLine = text;
    const s = this.say;
    s.textContent = text;
    if (sub) { const b = document.createElement('small'); b.textContent = sub; s.appendChild(b); }
    s.hidden = false;
    this.placeSay();
    requestAnimationFrame(() => s.classList.add('show'));
    clearTimeout(this.sayTimer);
    this.sayTimer = setTimeout(() => this.hideSay(), ms);
  }

  hideSay() {
    const s = this.say;
    s.classList.remove('show');
    clearTimeout(this.sayTimer);
    this.sayTimer = setTimeout(() => { if (!s.classList.contains('show')) s.hidden = true; }, this.reduced ? 0 : 260);
  }

  placeSay() {
    const s = this.say; if (s.hidden) return;
    const n = this.nova.rect(), w = Math.min(240, innerWidth - 2 * M);
    s.style.maxWidth = `${w}px`;
    const bw = s.offsetWidth, bh = s.offsetHeight;
    let x = clamp(n.x + n.w / 2 - bw / 2, M, innerWidth - M - bw), y = n.y - bh - 10;
    if (y < TOP) y = clamp(n.y + n.h + 8, TOP, innerHeight - M - bh);
    s.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
  }

  // ───────── every frame (called by Nova after she has moved) ─────────
  frame(now) {
    const dt = Math.min(0.1, Math.max(0, (now - (this.last || now)) / 1000)); // like hers: a long gap (a hidden tab) counts as one short step
    this.last = now;
    if (this.state === 'off') return;
    const n = this.nova;
    // during Catch a star the star waits out of sight, and doesn't count as anything in that game
    const away = !!n.ctrl;
    this.el.classList.toggle('nf-away', away);
    if (away) { if (this.state !== 'home' && this.state !== 'parked' && this.state !== 'hiding') this.stop(); return; }
    // a photo or film opened, or someone else took her (a drag, a game, her panel): the round ends softly
    if ((this.busy || this.state === 'aim' || this.state === 'drag') && document.querySelector('.lb.open')) this.stop();
    if (['catch', 'carry', 'deliver'].includes(this.state) && (n.act !== 'fetch' || n.token !== this.tok)) this.stop();
    if (this.state === 'chase' && n.act !== 'fetch' && this.tok !== -1 && n.token !== this.tok) this.stop();

    for (const w of [...this.waits]) {
      if (w.until ? w.until() : (w.left -= dt) <= 0) { this.waits.splice(this.waits.indexOf(w), 1); w.res(true); }
    }

    // the star in the air: a short arc, slowing down, a spin that settles
    if (this.fl && !this.fl.done) {
      const f = this.fl;
      f.t += dt;
      const p = Math.min(1, f.t / f.dur), e = ease(p);
      this.pos = { x: f.a.x + (f.b.x - f.a.x) * e, y: f.a.y + (f.b.y - f.a.y) * e - Math.sin(Math.PI * p) * f.arc };
      this.rot = f.spin * e;
      if (p >= 1) f.done = true;
      if (f.t < 0.6) n.lookAt(this.pos.x, this.pos.y);
    }

    switch (this.state) {
      case 'home': { // beside her; it follows her around, and rises from her paws the first time
        const a = this.anchor();
        if (this.appear < 1) this.appear = Math.min(1, this.appear + dt / 0.8);
        const k = this.appear < 1 ? 1 - Math.pow(0.06, dt) : 1 - Math.pow(0.0004, dt);
        this.pos = { x: this.pos.x + (a.x - this.pos.x) * k, y: this.pos.y + (a.y - this.pos.y) * k };
        this.rot *= 1 - Math.min(1, dt * 6);
        this.scale = 0.4 + 0.6 * ease(this.appear); this.alpha = ease(this.appear);
        break;
      }
      case 'catch': { // into her paws, quickly but not in one jump
        this.cf.t += dt;
        const p = ease(Math.min(1, this.cf.t / (this.reduced ? 0.05 : 0.16))), w = this.paw();
        this.pos = { x: this.cf.a.x + (w.x - this.cf.a.x) * p, y: this.cf.a.y + (w.y - this.cf.a.y) * p };
        this.rot *= 1 - Math.min(1, dt * 10);
        break;
      }
      case 'carry': this.pos = this.paw(); this.rot = 0; break; // held in front of her paws, wherever she runs
      case 'deliver': {
        const d = this.dl;
        d.t += dt;
        const p = ease(Math.min(1, d.t / d.dur));
        this.pos = { x: d.a.x + (d.b.x - d.a.x) * p, y: d.a.y + (d.b.y - d.a.y) * p };
        if (p >= 1) { this.dl = null; this.park(); }
        break;
      }
      case 'parked':
        this.idle = (this.idle || 0) + dt;
        this.rot *= 1 - Math.min(1, dt * 6);
        if (this.idle > RECALL && !n.act) this.recall();
        break;
      case 'hiding': { // back into her paws, fading
        this.fade = Math.min(1, this.fade + dt / 0.4);
        const w = this.paw(), k = 1 - Math.pow(0.002, dt);
        this.pos = { x: this.pos.x + (w.x - this.pos.x) * k, y: this.pos.y + (w.y - this.pos.y) * k };
        this.alpha = 1 - this.fade; this.scale = 1 - 0.6 * this.fade;
        if (this.fade >= 1) { this.hideNow(); this.alpha = 1; this.scale = 1; }
        break;
      }
      default: break;
    }
    if (!this.say.hidden) this.placeSay();
    this.render();
  }

  render() {
    if (this.state === 'off') return;
    const el = this.el, up = this.busy || this.state === 'drag';
    el.style.transform = `translate3d(${(this.pos.x - HALF).toFixed(1)}px, ${(this.pos.y - HALF).toFixed(1)}px, 0)`;
    this.starEl.style.transform = `rotate(${this.rot.toFixed(1)}deg) scale(${this.scale.toFixed(3)})`;
    this.starEl.style.opacity = this.alpha.toFixed(3);
    el.classList.toggle('nf-up', up);                                   // above her while flying or carried, below her panel otherwise
    el.classList.toggle('nf-idle', this.state === 'home' || this.state === 'parked');
    if (this.busy) el.setAttribute('aria-disabled', 'true'); else el.removeAttribute('aria-disabled');
  }
}
