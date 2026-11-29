// Nova — Scarlett's AI pet, drawn from her sprite sheet (8 columns × 11 rows of 192×208 cells),
// plus extra 8-frame strips (singing, dancing, a confetti cheer, watching closely, whispering), each normalized to her scale:
// ox/oy shift a strip cell so its feet and body sit exactly where the main sprite's do.
//
// Click: opens or closes her guide panel. Hover: she waves. Drag: she runs after the cursor.
// Cursor nearby: she looks at it. Left alone: she falls asleep.
// Scripted moves for the guide (dance, sing, catch a star, watch, whisper, a small oops) run one at a time and can be cancelled.

const RATIO = 208 / 192;
const CLIPS = {
  idle:   { r: 0, n: 7, ms: 190 },
  runR:   { r: 1, n: 8, ms: 75 },
  runL:   { r: 2, n: 8, ms: 75 },
  wave:   { r: 3, n: 4, ms: 140, rep: 2 },
  jump:   { r: 4, n: 5, ms: 85 },
  sleep:  { r: 5, n: 6, ms: 280 },          // droops, then dozes off (last frame is held)
  wake:   { r: 5, n: 2, ms: 220, from: 6 },
  wait:   { r: 6, n: 6, ms: 170 },
  glance: { r: 7, n: 6, ms: 240 },
};
// rows 9–10: sixteen gaze directions, clockwise from straight up
const STRIPS = {
  sing:  { src: 'assets/img/nova/nova-sing.webp',  n: 8, ms: 150, loops: 3, cw: 250, ch: 300, ox: -9,  oy: -86, sway: true },
  dance: { src: 'assets/img/nova/nova-dance.webp', n: 8, ms: 150, loops: 2, cw: 206, ch: 226, ox: -18, oy: -24 },
  party: { src: 'assets/img/nova/nova-party.webp', n: 8, ms: 130, loops: 1, cw: 235, ch: 283, ox: -19, oy: -87, hold: 260 },
  // watching closely (Remember the stars) and whispering (her secret): from Scarlett's two strips of 8 frames
  observe: { src: 'assets/img/nova/nova-observe.webp', n: 8, ms: 160, loops: 1, cw: 190, ch: 218, ox: -3, oy: -26 },
  whisper: { src: 'assets/img/nova/nova-whisper.webp', n: 8, ms: 170, loops: 1, cw: 182, ch: 228, ox: -3, oy: -36, hold: 500 },
};
const LOOK_RADIUS = 340;
const SLEEP_AFTER = 45000;
const TOP = 72; // keep clear of the header
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export class Nova {
  constructor(el, { reduced = false, onToggle = () => {}, onMoved = () => {} } = {}) {
    this.el = el;
    this.reduced = reduced;
    this.onToggle = onToggle;
    this.onMoved = onMoved;
    el.innerHTML = '<div class="nova-sprite"></div><div class="nova-strip" aria-hidden="true"></div>';
    this.sprite = el.querySelector('.nova-sprite');
    this.stripEl = el.querySelector('.nova-strip');
    this.shown = '';
    this.shot = null;
    this.gaze = -1;
    this.hover = false; this.panelOpen = false; this.asleep = false;
    this.pressed = false; this.dragging = false; this.settling = false;
    this.vs = 0; this.lastAct = performance.now(); this.nextGlance = this.lastAct + 9000;
    this.moved = false;
    this.token = 0;            // bumps on cancel, so a running script knows to stop
    this.act = null;           // name of the scripted move in progress
    this.path = [];            // [{x, y, speed}] for scripted running
    this.dir = -1;             // last horizontal direction while running
    this.pose = null;          // { r, f, until } a held frame (e.g. a sleepy face)
    this.strip = null;         // { cfg, t0 } an extra animation strip in progress

    // load the extra strips early, so the first dance or cheer doesn't flash
    for (const c of Object.values(STRIPS)) { const im = new Image(); im.src = c.src; }

    this.measure();
    this.restore();
    this.place();
    this.bind();
    this.tick = this.tick.bind(this);
    requestAnimationFrame(this.tick);
  }

  get busy() { return !!this.act; }
  rect() { return { x: this.x, y: this.y, w: this.w, h: this.h }; }

  measure() {
    this.w = this.sprite.offsetWidth || 96;
    this.h = Math.round(this.w * RATIO);
    this.sprite.style.backgroundSize = `${this.w * 8}px ${this.h * 11}px`;
    this.scale = this.w / 192;
    if (this.strip) this.fitStrip(this.strip.cfg);
    this.shown = '';
  }

  home() { return [innerWidth - this.w - 22, innerHeight - this.h - 16]; }

  restore() {
    [this.x, this.y] = this.home();
    try {
      const s = JSON.parse(sessionStorage.getItem('nova-pos') || 'null');
      if (s) { this.x = s.fx * innerWidth; this.y = s.fy * innerHeight; this.moved = true; }
    } catch (_) { /* storage blocked: start in the corner */ }
    this.keepInside();
    this.tx = this.x; this.ty = this.y;
  }

  save() {
    try { sessionStorage.setItem('nova-pos', JSON.stringify({ fx: this.x / innerWidth, fy: this.y / innerHeight })); } catch (_) { /* fine */ }
  }

  bounds() { return { l: 4, r: innerWidth - this.w - 4, t: TOP, b: innerHeight - this.h - 4 }; }

  keepInside() {
    const B = this.bounds();
    this.x = clamp(this.x, B.l, B.r);
    this.y = clamp(this.y, B.t, B.b);
  }

  place() {
    this.el.style.transform = `translate3d(${this.x.toFixed(1)}px, ${this.y.toFixed(1)}px, 0)`;
  }

  show(r, f) {
    const key = r * 8 + f;
    if (key === this.shown) return;
    this.shown = key;
    this.sprite.style.backgroundPosition = `${-f * this.w}px ${-r * this.h}px`;
  }

  play(name, done) {
    if (this.reduced) { done && done(); return; }
    this.shot = { c: CLIPS[name], t0: performance.now(), done };
  }

  wave() { if (!this.dragging && !this.asleep && !this.shot && !this.act) this.play('wave'); }

  setPanel(open) { this.panelOpen = open; if (open) this.wakeUp(); }

  wakeUp() {
    this.lastAct = performance.now();
    if (this.shot && this.shot.c === CLIPS.sleep) this.shot = null; // was just dozing off
    if (this.asleep) { this.asleep = false; this.play('wake'); }
  }

  // ───────── scripted moves ─────────
  // Each returns a promise that resolves true when the move finished, false if it was cancelled.

  begin(name) {
    if (this.act) return null;
    this.wakeUp();
    this.act = name;
    this.shot = null;
    this.start = { x: this.x, y: this.y };
    return ++this.token;
  }

  end(tok, ok) {
    if (tok !== this.token) return false;
    this.act = null; this.path = []; this.pose = null; this.stopSinging();
    this.keepInside(); this.place(); this.save(); this.onMoved();
    return ok;
  }

  // stop whatever is running; if she had wandered off, she walks back to where it started
  dropPath() { const d = this.pathDone; this.pathDone = null; this.path = []; if (d) d(false); }

  cancel() {
    if (!this.act) return;
    // a walk carries on to where it was going; anything else that wandered off walks back to where it started
    const back = this.act === 'walk' ? this.path[this.path.length - 1] : this.start;
    this.token++;
    this.dropPath();
    this.act = null; this.pose = null; this.stopSinging(); this.shot = null;
    this.path = back && Math.hypot(back.x - this.x, back.y - this.y) > 2 ? [{ ...back, speed: 900 }] : [];
    if (!this.path.length) this.onMoved();
  }

  wait(ms, tok) { return new Promise((res) => setTimeout(() => res(tok === this.token), this.reduced ? Math.min(ms, 400) : ms)); }

  runPath(points, tok) {
    if (tok !== this.token) return Promise.resolve(false);
    if (this.reduced) { const p = points[points.length - 1]; this.x = p.x; this.y = p.y; this.place(); return Promise.resolve(true); }
    this.path = points.map((p) => ({ speed: 820, ...p }));
    return new Promise((res) => { this.pathDone = res; });
  }

  clip(name, tok) {
    if (tok !== this.token) return Promise.resolve(false);
    return new Promise((res) => this.play(name, () => res(tok === this.token)));
  }

  // an extra strip, drawn at her scale with its feet on her feet and its body on her body
  fitStrip(c) {
    const s = this.scale;
    Object.assign(this.stripEl.style, {
      width: `${c.cw * s}px`, height: `${c.ch * s}px`, left: `${c.ox * s}px`, top: `${c.oy * s}px`,
      backgroundImage: `url("${c.src}")`, backgroundSize: `${c.cw * s * c.n}px ${c.ch * s}px`, backgroundPosition: '0 0',
    });
  }

  // total (ms): keep looping the strip for that long instead of its usual number of loops
  playStrip(name, tok, total) {
    if (tok !== this.token) return Promise.resolve(false);
    const c = STRIPS[name];
    const loops = total ? Math.max(1, Math.ceil(total / (c.n * c.ms))) : c.loops;
    this.fitStrip(c);
    this.strip = { cfg: c, t0: performance.now(), loops };
    this.el.classList.add('stripping');
    const dur = total || (this.reduced ? 1200 : c.n * c.ms * loops + (c.hold || 0));
    return this.wait(dur, tok).then((ok) => { if (tok === this.token) this.stopSinging(); return ok; });
  }

  async sing() {
    const tok = this.begin('sing'); if (!tok) return false;
    const ok = await this.playStrip('sing', tok);
    return this.end(tok, ok);
  }

  async dance() {
    const tok = this.begin('dance'); if (!tok) return false;
    const ok = await this.playStrip('dance', tok);
    return this.end(tok, ok);
  }

  stopSinging() {
    this.strip = null;
    this.el.classList.remove('stripping');
    this.stripEl.style.transform = '';
  }

  async party() {
    const tok = this.begin('party'); if (!tok) return false;
    const ok = await this.playStrip('party', tok);
    return this.end(tok, ok);
  }

  // eyes up, following something closely, for as long as it takes
  async observe(ms) {
    const tok = this.begin('observe'); if (!tok) return false;
    const ok = await this.playStrip('observe', tok, ms);
    return this.end(tok, ok);
  }

  async whisper() {
    const tok = this.begin('whisper'); if (!tok) return false;
    const ok = await this.playStrip('whisper', tok);
    return this.end(tok, ok);
  }

  // a small slip: a sheepish face for a moment, then a little shake back to normal
  async oops() {
    const tok = this.begin('oops'); if (!tok) return false;
    this.pose = { r: 5, f: 1 };
    const ok = await this.wait(900, tok);
    this.pose = null;
    if (ok) await this.clip('wake', tok);
    return this.end(tok, ok);
  }

  // run to a point on screen (her feet land there) and hop; she stays there
  async catchAt(px, py, onCatch) {
    const tok = this.begin('catch'); if (!tok) return false;
    const B = this.bounds();
    const tx = clamp(px - this.w / 2, B.l, B.r), ty = clamp(py - this.h * 0.75, B.t, B.b);
    const ok = await this.runPath([{ x: tx, y: ty, speed: 700 }], tok);
    if (ok) { onCatch && onCatch(); await this.clip('jump', tok); }
    return this.end(tok, ok);
  }

  // walk back to a spot (for example where a game started)
  async goTo(x, y) {
    const tok = this.begin('walk'); if (!tok) return false;
    const ok = await this.runPath([{ x, y, speed: 760 }], tok);
    return this.end(tok, ok);
  }

  // ───────── input ─────────

  bind() {
    const el = this.el;
    let sx = 0, sy = 0, ox = 0, oy = 0;

    el.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      this.hover = true; this.wakeUp();
      if (!this.dragging && !this.act && !this.panelOpen) this.play('wave');
    });
    el.addEventListener('pointerleave', () => { this.hover = false; });

    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      this.wakeUp();
      this.pressed = true;
      sx = e.clientX; sy = e.clientY; ox = e.clientX - this.x; oy = e.clientY - this.y;
      try { el.setPointerCapture(e.pointerId); } catch (_) { /* pointer already gone */ }
    });
    el.addEventListener('pointermove', (e) => {
      if (!this.pressed) return;
      if (!this.dragging && Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 6) {
        if (this.act) { this.token++; this.act = null; this.pose = null; this.stopSinging(); this.dropPath(); }
        this.dragging = this.settling = true; this.shot = null;
        el.classList.add('drag');
      }
      if (this.dragging) {
        const B = this.bounds();
        this.tx = clamp(e.clientX - ox, B.l, B.r);
        this.ty = clamp(e.clientY - oy, B.t, B.b);
      }
    });
    const up = () => {
      if (!this.pressed) return;
      this.pressed = false;
      if (this.dragging) { this.dragging = false; el.classList.remove('drag'); this.moved = true; }
      else this.onToggle({ keyboard: false });
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', () => { this.pressed = false; this.dragging = false; el.classList.remove('drag'); });
    el.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      this.onToggle({ keyboard: true });
    });

    // looks at the cursor when it comes close
    addEventListener('pointermove', (e) => {
      this.wakeUp();
      if (e.pointerType !== 'mouse') return;
      const cx = this.x + this.w / 2, cy = this.y + this.h * 0.45;
      const dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy);
      if (d > LOOK_RADIUS || d < this.w * 0.45) { this.gaze = -1; return; }
      const deg = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;
      this.gaze = Math.round(deg / 22.5) % 16;
    }, { passive: true });
    document.addEventListener('pointerleave', () => { this.gaze = -1; });
    addEventListener('scroll', () => this.wakeUp(), { passive: true });
    addEventListener('keydown', () => this.wakeUp());

    addEventListener('resize', () => {
      this.measure();
      if (!this.moved) [this.x, this.y] = this.home();
      this.keepInside(); this.tx = this.x; this.ty = this.y; this.place(); this.onMoved();
    });
  }

  // ───────── frame loop ─────────

  tick(now) {
    const dt = clamp((now - (this.last || now)) / 1000, 1 / 240, 0.1) || 1 / 60;
    this.last = now;
    const cyc = (c) => (this.reduced ? 0 : Math.floor(now / c.ms) % c.n);

    // follow the cursor with a little lag, so she runs to catch up
    if (this.settling) {
      const k = this.reduced ? 1 : 1 - Math.pow(1 - 0.16, dt * 60);
      const nx = this.x + (this.tx - this.x) * k, ny = this.y + (this.ty - this.y) * k;
      const v = (nx - this.x) / dt;
      this.vs += (v - this.vs) * 0.25;
      this.x = nx; this.y = ny; this.place();
      if (!this.dragging && Math.hypot(this.tx - this.x, this.ty - this.y) < 0.6) {
        this.settling = false; this.vs = 0; this.save(); this.play('jump'); this.onMoved();
      }
    }

    // scripted running: straight lines at a steady speed
    let running = false;
    if (!this.settling && this.path.length) {
      const p = this.path[0];
      const dx = p.x - this.x, dy = p.y - this.y, d = Math.hypot(dx, dy), stepLen = p.speed * dt;
      if (Math.abs(dx) > 0.5) this.dir = dx > 0 ? 1 : -1;
      if (d <= stepLen) { this.x = p.x; this.y = p.y; this.path.shift(); }
      else { this.x += (dx / d) * stepLen; this.y += (dy / d) * stepLen; }
      this.place();
      running = true;
      if (!this.path.length) {
        const done = this.pathDone; this.pathDone = null;
        if (done) done(true); else { this.save(); this.onMoved(); } // a walk back after a cancel
      }
    }

    if (this.strip) {
      // an extra strip; frames in order, the last one held at the end; singing gets a slight sway in time
      const { cfg: c, t0, loops } = this.strip, t = now - t0;
      const k = Math.floor(t / c.ms);
      const f = this.reduced ? 0 : k >= c.n * loops ? c.n - 1 : k % c.n;
      this.stripEl.style.backgroundPosition = `${-f * c.cw * this.scale}px 0`;
      if (c.sway && !this.reduced) this.stripEl.style.transform = `rotate(${(Math.sin(t / 1200 * Math.PI * 2) * 2).toFixed(2)}deg)`;
    } else if (this.settling) {
      if (Math.abs(this.vs) > 45) { const c = this.vs > 0 ? CLIPS.runR : CLIPS.runL; this.show(c.r, cyc(c)); }
      else this.show(4, 1); // held up in the air
    } else if (running) {
      const c = this.dir > 0 ? CLIPS.runR : CLIPS.runL; this.show(c.r, cyc(c));
    } else if (this.pose) {
      this.show(this.pose.r, this.pose.f);
    } else if (this.shot) {
      const { c, t0, done } = this.shot;
      const k = Math.floor((now - t0) / c.ms);
      if (k >= c.n * (c.rep || 1)) { this.shot = null; this.show(c.r, (c.from || 0) + c.n - 1); done && done(); }
      else this.show(c.r, (c.from || 0) + (k % c.n));
    } else if (this.act) {
      this.show(CLIPS.idle.r, cyc(CLIPS.idle));
    } else if (this.panelOpen || this.hover) {
      this.show(CLIPS.wait.r, cyc(CLIPS.wait)); // waiting quietly for a choice
    } else if (this.asleep) {
      this.show(5, 5);
    } else if (this.gaze >= 0) {
      this.show(9 + (this.gaze >> 3), this.gaze & 7);
    } else {
      this.show(CLIPS.idle.r, cyc(CLIPS.idle));
      if (!this.reduced && now - this.lastAct > SLEEP_AFTER) this.play('sleep', () => (this.asleep = true));
      else if (!this.reduced && now > this.nextGlance) { this.nextGlance = now + 9000 + Math.random() * 9000; this.play('glance'); }
    }
    requestAnimationFrame(this.tick);
  }
}
