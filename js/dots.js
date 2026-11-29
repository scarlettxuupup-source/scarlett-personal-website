// Dot field: the dots are stars. They turn slowly around a pole above the page, like the star trails
// in Scarlett's photograph, and gather into "formations" (the name, each project cover, the closing line).
// One gold dot travels between formations; on the home page it arrives first, as a meteor.

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

// palette for dots: [ivory, moonlight]
const COLORS = [[248, 247, 242], [117, 158, 196]];
const ALPHA_STEPS = 10;
const TRAIL_STEPS = 4;
const SPIN = -0.0042;            // rad/s; negative = counter-clockwise on screen, as the northern sky turns
const TRAIL_MAX = 0.05;          // longest trail, as an angle around the pole (~3°)
const METEOR = { start: 0.5, dur: 1.6 };

export class DotField {
  constructor(canvas, goldEl, opts = {}) {
    this.c = canvas;
    this.ctx = canvas.getContext('2d');
    this.gold = goldEl;
    this.opts = opts;            // { meteor, trails, horizon: element }
    this.mobile = matchMedia('(max-width: 760px)').matches;
    this.N = this.mobile ? 1100 : 2600;
    const N = this.N;
    this.px = new Float32Array(N); this.py = new Float32Array(N);
    this.vx = new Float32Array(N); this.vy = new Float32Array(N);
    this.hu = new Float32Array(N); this.hv = new Float32Array(N);
    this.sr = new Float32Array(N); this.sa = new Float32Array(N); this.wk = new Int32Array(N);
    this.dl = new Float32Array(N); this.ph = new Float32Array(N);
    this.fr = new Float32Array(N); this.fa = new Float32Array(N); this.fc = new Uint8Array(N);
    this.forms = [];
    this.t0 = performance.now();
    this.styles = [];
    for (let c = 0; c < COLORS.length; c++) for (let a = 0; a <= ALPHA_STEPS; a++)
      this.styles.push(`rgba(${COLORS[c][0]},${COLORS[c][1]},${COLORS[c][2]},${(a / ALPHA_STEPS).toFixed(2)})`);
    this.buckets = this.styles.map(() => []);
    this.trailStyles = [];
    for (let c = 0; c < COLORS.length; c++) for (let a = 1; a <= TRAIL_STEPS; a++)
      this.trailStyles.push(`rgba(${COLORS[c][0]},${COLORS[c][1]},${COLORS[c][2]},${(a / TRAIL_STEPS * 0.26).toFixed(3)})`);
    this.trailBuckets = this.trailStyles.map(() => []);

    for (let i = 0; i < N; i++) {
      this.hu[i] = Math.random();
      this.hv[i] = Math.random();
      this.dl[i] = Math.random();
      this.ph[i] = Math.random() * Math.PI * 2;
      const r = Math.random();
      this.fr[i] = 0.45 + r * r * 0.95;
      this.fa[i] = 0.1 + Math.random() * 0.32;
      this.fc[i] = Math.random() < 0.7 ? 1 : 0;
    }
    this.resize();
    const sy = scrollY;
    for (let i = 0; i < N; i++) {
      const [x, y] = this.skyAt(i, 0);
      this.px[i] = x; this.py[i] = y + sy;
    }
    this.gx = this.W * 0.64; this.gy = this.H * 0.3 + sy; this.gvx = 0; this.gvy = 0; this.gs = 8;
    this.goldOpacity = 0;
    this.loop = this.loop.bind(this);
  }

  resize() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    this.dpr = dpr;
    this.W = innerWidth; this.H = innerHeight;
    this.c.width = Math.round(this.W * dpr); this.c.height = Math.round(this.H * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.layoutSky();
  }

  // stars sit on rings around a pole above the top-right of the screen;
  // only the slice of sky the screen can see is filled, and stars wrap around within it
  layoutSky() {
    const { W, H } = this;
    const P = (this.pole = [W * 0.74, -H * 0.5]);
    let aMin = Infinity, aMax = -Infinity, rMax = 0;
    for (let k = 0; k <= 40; k++) {
      const s = k / 40;
      for (const [x, y] of [[s * W, 0], [s * W, H], [0, s * H], [W, s * H]]) {
        const a = Math.atan2(y - P[1], x - P[0]);
        aMin = Math.min(aMin, a); aMax = Math.max(aMax, a);
        rMax = Math.max(rMax, Math.hypot(x - P[0], y - P[1]));
      }
    }
    const rMin = -P[1];
    this.aMin = aMin - 0.05; this.span = aMax - aMin + 0.1;
    for (let i = 0; i < this.N; i++) {
      this.sr[i] = Math.sqrt(this.hu[i] * (rMax * rMax - rMin * rMin) + rMin * rMin);
      this.sa[i] = this.aMin + this.hv[i] * this.span;
      this.wk[i] = 0;
    }
  }

  // free position of star i at time t (viewport coordinates)
  skyAt(i, t) {
    const raw = this.sa[i] - this.aMin + SPIN * t;
    const k = Math.floor(raw / this.span);
    const a = this.aMin + raw - k * this.span;
    this.lastWrap = k;
    const r = this.sr[i];
    return [this.pole[0] + r * Math.cos(a), this.pole[1] + r * Math.sin(a)];
  }

  // formation: { el, pts:Float32Array [u,v,r(rel. to width),a,color]*, count, seal:{u,v,size}, gate(rect,H,t)->0..1,
  //              onReveal(r), dotFade, pd?: per-point delays 0..1, spread?,
  //              settle?: how close (px) the dots must be before the reveal, revealIn?: reveal speed per frame }
  add(form) {
    form.g = 0; form.reveal = 0; form.rect = null;
    this.forms.push(form);
    return form;
  }

  start() { this.t0 = performance.now(); this.last = 0; requestAnimationFrame(this.loop); }

  loop(now) {
    const t = (now - this.t0) / 1000;
    const dt = this.last ? Math.min(0.5, (now - this.last) / 1000) : 1 / 60;
    this.last = now;
    // physics is tuned per 60fps frame; take several small steps on slow or throttled frames
    const steps = clamp(Math.round(dt * 60), 1, 30);
    this.steps = steps;
    const { W, H, N, px, py, vx, vy } = this;
    const sy = scrollY;
    const focus = sy + H * 0.5;

    // 1. where is each formation, and how gathered should it be?
    for (const f of this.forms) {
      const r = f.el.getBoundingClientRect();
      f.x = r.left; f.y = r.top + sy; f.w = r.width; f.h = r.height;
      f.cy = f.y + f.h / 2;
      f.g = f.count && f.w > 0 ? f.gate(r, H, t) : 0; // hidden elements (e.g. on phones) never gather
    }

    // the two strongest formations share the particles (normally only one is non-zero)
    let a = null, b = null;
    for (const f of this.forms) {
      if (f.g <= 0.001) continue;
      if (!a || f.g > a.g) { b = a; a = f; } else if (!b || f.g > b.g) { b = f; }
    }

    // hero only: star trails, and no stars over the lake in the photograph
    const heroVis = this.opts.trails ? 1 - smooth(H * 0.05, H * 0.7, sy) : 0;
    let lakeTop = -1e9, lakeBot = -1e9;
    if (this.opts.horizon) {
      const hr = this.opts.horizon.getBoundingClientRect();
      lakeTop = hr.top + hr.height * 0.56; lakeBot = hr.bottom;
    }
    const trailLen = TRAIL_MAX * smooth(1.2, 18, t);
    const [Px, Py] = this.pole;

    // 2. move particles
    const intro = smooth(0, 1.4, t);
    let settleA = 0, settleN = 0;
    for (const bk of this.buckets) bk.length = 0;
    for (const bk of this.trailBuckets) bk.length = 0;

    const pair = [a, b];
    for (let i = 0; i < N; i++) {
      // free position: this star's place in the slowly turning sky
      let [tx, ty] = this.skyAt(i, t);
      const wrapped = this.lastWrap !== this.wk[i];
      this.wk[i] = this.lastWrap;
      ty += sy;
      let rr = this.fr[i], aa = this.fa[i] * intro, col = this.fc[i];
      let gsum = 0, sfx = null, sfy = 0;

      for (const f of pair) {
        if (!f || i >= f.count) continue;
        const d = f.pd ? f.pd[i] : this.dl[i];
        const sp = f.spread ?? 0.42;
        const gi = easeInOut(clamp((f.g - d * sp) / (1 - sp), 0, 1));
        if (gi <= 0) continue;
        const k = i * 5, p = f.pts;
        const fx = f.x + p[k] * f.w, fy = f.y + p[k + 1] * f.h;
        tx += (fx - tx) * gi; ty += (fy - ty) * gi;
        const fade = 1 - f.reveal * (f.dotFade ?? 0.9);
        rr += (p[k + 2] * f.w - rr) * gi;
        aa += (p[k + 3] * fade - aa) * gi;
        if (gi > 0.5) col = p[k + 4];
        gsum += gi;
        if (f === a && (i & 3) === 0) { sfx = fx; sfy = fy; }
      }

      let x = px[i], y = py[i], u = vx[i], v = vy[i];
      if (wrapped && gsum < 0.02) { x = tx; y = ty; u = v = 0; } // a star leaving one edge of the sky re-enters at the other
      const k = 0.028 + 0.085 * Math.min(1, gsum);
      for (let s = 0; s < steps; s++) {
        u = (u + (tx - x) * k) * 0.8; v = (v + (ty - y) * k) * 0.8;
        x += u; y += v;
      }
      px[i] = x; py[i] = y; vx[i] = u; vy[i] = v;
      if (sfx !== null) { settleA += Math.abs(x - sfx) + Math.abs(y - sfy); settleN++; }

      const sx = px[i], syy = py[i] - sy;
      if (syy < -10 || syy > H + 10 || sx < -10 || sx > W + 10) continue;
      if (gsum < 0.5 && syy > lakeTop - 30 && syy < lakeBot) {
        aa *= 1 - smooth(lakeTop - 30, lakeTop + 6, syy) * (1 - smooth(lakeBot - 50, lakeBot, syy));
      }
      if (aa < 0.02) continue;
      const ai = Math.round(clamp(aa, 0, 1) * ALPHA_STEPS);
      const bk = this.buckets[col * (ALPHA_STEPS + 1) + ai];
      if (!bk) continue; // never let one odd value stop the animation
      bk.push(sx, syy, Math.max(0.35, rr));

      // a short arc behind the brighter free stars, growing in the first seconds like a time-lapse
      if (heroVis > 0.02 && trailLen > 0.002 && gsum < 0.02 && this.fa[i] > 0.24) {
        const dxp = sx - Px, dyp = syy - Py;
        const tr = Math.hypot(dxp, dyp), ta = Math.atan2(dyp, dxp);
        const lvl = Math.round(clamp((this.fa[i] - 0.24) / 0.18, 0, 1) * (TRAIL_STEPS - 1) * heroVis * intro);
        this.trailBuckets[col * TRAIL_STEPS + lvl].push(tr, ta);
      }
    }

    // 3. reveal the real thing (image / crisp text) once the dots have actually arrived
    for (const f of this.forms) {
      let target = 0;
      if (f === a && f.g > 0.94) {
        const avg = settleN ? settleA / settleN : 0;
        target = avg < (f.settle ?? 3.5) ? 1 : 0;
      }
      const rate = 1 - Math.pow(1 - (target > f.reveal ? (f.revealIn ?? 0.06) : 0.14), steps);
      f.reveal += (target - f.reveal) * rate;
      if (f.reveal < 0.002) f.reveal = 0;
      f.onReveal && f.onReveal(f.reveal);
    }

    // 4. draw: trails first, stars on top
    const ctx = this.ctx;
    ctx.clearRect(0, 0, W, H);
    if (heroVis > 0.02) {
      ctx.lineWidth = 0.8; ctx.lineCap = 'round';
      for (let s = 0; s < this.trailBuckets.length; s++) {
        const bk = this.trailBuckets[s];
        if (!bk.length) continue;
        ctx.strokeStyle = this.trailStyles[s];
        ctx.beginPath();
        for (let j = 0; j < bk.length; j += 2) {
          const tr = bk[j], ta = bk[j + 1];
          ctx.moveTo(Px + tr * Math.cos(ta), Py + tr * Math.sin(ta));
          ctx.arc(Px, Py, tr, ta, ta + trailLen);
        }
        ctx.stroke();
      }
    }
    for (let s = 0; s < this.buckets.length; s++) {
      const bk = this.buckets[s];
      if (!bk.length) continue;
      ctx.fillStyle = this.styles[s];
      ctx.beginPath();
      for (let j = 0; j < bk.length; j += 3) {
        ctx.moveTo(bk[j] + bk[j + 2], bk[j + 1]);
        ctx.arc(bk[j], bk[j + 1], bk[j + 2], 0, 6.2832);
      }
      ctx.fill();
    }

    // 5. the gold dot: glides from one formation's seal to the next as you scroll
    this.moveGold(focus, t);

    requestAnimationFrame(this.loop);
  }

  moveGold(focus, t) {
    // one stop per element: several formations can share one element (the work stage)
    const fs = this.forms.filter((f, i, all) => f.seal && f.count && f.w > 0
      && all.findIndex((o) => o.el === f.el && o.seal && o.count) === i);
    if (!fs.length) return;
    let tx, ty, ts;
    const sealOf = (f) => [f.x + f.seal.u * f.w, f.y + f.seal.v * f.h, f.seal.size];
    if (focus <= fs[0].cy) { [tx, ty, ts] = sealOf(fs[0]); }
    else if (focus >= fs[fs.length - 1].cy) { [tx, ty, ts] = sealOf(fs[fs.length - 1]); }
    else {
      let i = 0;
      while (i < fs.length - 1 && fs[i + 1].cy < focus) i++;
      const A = fs[i], B = fs[i + 1];
      const span = B.cy - A.cy;
      const p = (focus - A.cy) / span;
      const [ax, ay, as] = sealOf(A), [bx, by, bs] = sealOf(B);
      if (span > this.H * 2.2) {
        // long stretch between formations: rest, then fly in
        [tx, ty, ts] = p < 0.5 ? [ax, ay, as] : [bx, by, bs];
      } else {
        const q = smooth(0.28, 0.72, p);
        tx = ax + (bx - ax) * q; ty = ay + (by - ay) * q; ts = as + (bs - as) * q;
      }
    }

    // home page arrival: the gold dot comes in as a meteor and lands as the period of the name
    if (this.opts.meteor && t < METEOR.start + METEOR.dur) {
      this.gold.style.opacity = '0';
      if (t < METEOR.start) return;
      const p = (t - METEOR.start) / METEOR.dur, q = easeOut(p);
      const sy = scrollY;
      const fx = this.W * 0.94, fy = sy - this.H * 0.04;
      const x = fx + (tx - fx) * q, y = fy + (ty - fy) * q;
      const ctx = this.ctx;
      const hx = x, hy = y - sy;
      const back = 0.09 * (1 - q) + 0.012;
      const q2 = easeOut(Math.max(0, p - back));
      const lx = fx + (tx - fx) * q2, ly = fy + (ty - fy) * q2;
      const g = ctx.createLinearGradient(hx, hy, lx, ly - sy);
      g.addColorStop(0, 'rgba(230,202,131,.95)'); g.addColorStop(1, 'rgba(230,202,131,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 1.6 * (1 - q * 0.5); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(lx, ly - sy); ctx.stroke();
      this.gx = x; this.gy = y; this.gvx = this.gvy = 0;
      this.gs = 4 + (ts - 4) * smooth(0.55, 1, p);
      this.goldOpacity = smooth(0, 0.08, p);
      this.paintGold();
      return;
    }

    const k = this.opts.meteor ? 0.07 : (t < 2.4 ? 0.012 + 0.03 * smooth(1.2, 2.4, t) : 0.07);
    const show = this.opts.meteor ? 1 : smooth(0.4, 1.4, t);
    for (let s = 0; s < this.steps; s++) {
      this.gvx = (this.gvx + (tx - this.gx) * k) * 0.78;
      this.gvy = (this.gvy + (ty - this.gy) * k) * 0.78;
      this.gx += this.gvx; this.gy += this.gvy;
      this.gs += (ts - this.gs) * 0.08;
      this.goldOpacity += (show - this.goldOpacity) * 0.08;
    }
    this.paintGold();
  }

  paintGold() {
    const sc = this.gs / 20;
    this.gold.style.opacity = this.goldOpacity.toFixed(3);
    this.gold.style.transform = `translate3d(${this.gx.toFixed(2)}px, ${(this.gy - scrollY).toFixed(2)}px, 0) scale(${sc.toFixed(3)})`;
  }
}

// ───────── sampling helpers ─────────

// Sample the glyphs of an element (skipping .dot spans) into normalized points.
// Returns { pts, count, seal } where seal = the position of the trailing period (.dot).
export function sampleText(el, maxPts) {
  const box = el.getBoundingClientRect();
  const pad = Math.ceil(box.height * 0.3);
  const w = Math.ceil(box.width) + pad * 2, h = Math.ceil(box.height) + pad * 2;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  cx.fillStyle = '#fff';
  let seal = null;
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const parent = node.parentElement;
    const cs = getComputedStyle(parent);
    cx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const asc = cx.measureText('Hg').fontBoundingBoxAscent;
    for (let k = 0; k < node.length; k++) {
      const ch = node.data[k];
      if (!ch.trim()) continue;
      const range = document.createRange(); range.setStart(node, k); range.setEnd(node, k + 1);
      const cr = range.getBoundingClientRect();
      const x = cr.left - box.left + pad, base = cr.top - box.top + pad + asc;
      if (parent.classList.contains('dot')) {
        const m = cx.measureText(ch);
        const l = x - m.actualBoundingBoxLeft, r = x + m.actualBoundingBoxRight;
        const top = base - m.actualBoundingBoxAscent, bot = base + m.actualBoundingBoxDescent;
        const size = Math.max(r - l, bot - top);
        seal = { u: ((l + r) / 2 - pad) / box.width, v: ((top + bot) / 2 - pad) / box.height, size: size * 0.92 };
        continue;
      }
      cx.fillText(ch, x, base);
    }
  }
  const data = cx.getImageData(0, 0, w, h).data;
  let filled = 0;
  for (let i = 3; i < data.length; i += 16) if (data[i] > 128) filled++;
  filled *= 4;
  const step = Math.max(2, Math.sqrt(filled / maxPts) * 0.97);
  const raw = [];
  for (let y = step / 2; y < h; y += step) {
    for (let x = step / 2; x < w; x += step) {
      const jx = x + (Math.random() - 0.5) * step * 0.35, jy = y + (Math.random() - 0.5) * step * 0.35;
      const ix = jx | 0, iy = jy | 0;
      if (ix < 0 || iy < 0 || ix >= w || iy >= h) continue;
      if (data[(iy * w + ix) * 4 + 3] > 140) raw.push(jx, jy);
    }
  }
  let n = raw.length / 2;
  const idx = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [idx[i], idx[j]] = [idx[j], idx[i]]; }
  n = Math.min(n, maxPts);
  const pts = new Float32Array(n * 5);
  const rad = Math.max(0.7, step * 0.34) / box.width;
  for (let q = 0; q < n; q++) {
    const s = idx[q];
    pts[q * 5] = (raw[s * 2] - pad) / box.width;
    pts[q * 5 + 1] = (raw[s * 2 + 1] - pad) / box.height;
    pts[q * 5 + 2] = rad;
    pts[q * 5 + 3] = 0.92;
    pts[q * 5 + 4] = 0;
  }
  return { pts, count: n, seal };
}

// Sample an image (cover-cropped to the given aspect) into a halftone grid.
export function sampleImage(img, aspect, maxPts) {
  const cols = Math.round(Math.sqrt(maxPts * aspect));
  const rows = Math.floor(maxPts / cols);
  const cv = document.createElement('canvas'); cv.width = cols; cv.height = rows;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  const ia = iw / ih;
  let sw = iw, sh = ih, sx = 0, sy = 0;
  if (ia > aspect) { sw = ih * aspect; sx = (iw - sw) / 2; } else { sh = iw / aspect; sy = (ih - sh) / 2; }
  cx.imageSmoothingQuality = 'high';
  cx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);
  const d = cx.getImageData(0, 0, cols, rows).data;
  const L = new Float32Array(cols * rows);
  for (let i = 0; i < L.length; i++) L[i] = (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255;
  const sorted = Float32Array.from(L).sort();
  const lo = sorted[Math.floor(L.length * 0.04)], hi = sorted[Math.floor(L.length * 0.97)];
  const n = cols * rows;
  const pts = new Float32Array(n * 5);
  const order = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [order[i], order[j]] = [order[j], order[i]]; }
  for (let q = 0; q < n; q++) {
    const i = order[q];
    const c = i % cols, r = (i / cols) | 0;
    const l = Math.pow(clamp((L[i] - lo) / Math.max(0.05, hi - lo), 0, 1), 0.85);
    pts[q * 5] = (c + 0.5) / cols;
    pts[q * 5 + 1] = (r + 0.5) / rows;
    pts[q * 5 + 2] = (1 / cols) * (0.045 + 0.2 * l);
    pts[q * 5 + 3] = 0.18 + 0.82 * l;
    pts[q * 5 + 4] = l < 0.4 ? 1 : 0;
  }
  return { pts, count: n };
}
