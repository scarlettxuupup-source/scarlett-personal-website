// The S of the mark, awake. Hovering the mark rewrites the S (chrome.js); once it is written, the S opens onto the
// night, like a window, and golden light runs through it the way stars draw trails in a long exposure: hair-thin
// threads of light, each fading behind its bright head, flowing slowly along the S at their own speeds. Behind them is
// a field of sharp, still-twinkling stars, most of them faint and a few bright, and now and then a four-pointed star
// turning slowly. Nothing is blurred and nothing is outlined: the S is drawn by the light alone. When the pointer
// leaves, no new light comes, what is there fades, and the S turns back to solid white.
// The light is drawn on a small canvas laid over the logo and cut to the S's own stroke (the same path, 80 wide);
// the strokes of 徐 that cross over the S are cut out of it, so they still cross over the light.

const VB = [160, 72, 616, 794];           // the logo's viewBox
const HALF = 40;                          // half the S's stroke width, in SVG units (.logo path: stroke-width 80)
const WAKE = 1000, SLEEP = 1200;          // ms for the S to open, and to turn white again
const STILL = 450;                        // the same, with reduced motion (the light does not move)
const TOUCH = 2600;                       // on a touchscreen there is no hover: the light stays this long, then rests
const THREADS = 44, DUST = 140, STARS = 3; // at once, sized for the S as it is shown (about 68 × 3.6 px)
const IVORY = [248, 247, 242];            // the S at rest (--ivory)
const NIGHT = [9, 13, 26];                // the S when open: the night of the page (--ink), a shade deeper
const CORE = [255, 248, 228];             // the hot middle of the light
const GOLD = [246, 206, 122];
const DEEP = [214, 158, 78];              // far, dim light

const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${clamp(a, 0, 1).toFixed(3)})`;

// points along the S, with the direction across it, so light can run anywhere inside the stroke
function along(path) {
  const L = path.getTotalLength();
  const N = 240;
  const pts = [];
  for (let i = 0; i <= N; i++) { const p = path.getPointAtLength((L * i) / N); pts.push([p.x, p.y]); }
  const nor = pts.map((_, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1;
    return [-dy / m, dx / m, dx / m, dy / m];   // normal, then tangent
  });
  // the point at distance s along the S, n units across it
  const at = (s, n) => {
    let x, y, nx, ny;
    if (s <= 0 || s >= L) {                     // past an end: keep going straight out through the round cap
      const i = s <= 0 ? 0 : N, d = s <= 0 ? s : s - L;
      [nx, ny] = nor[i];
      x = pts[i][0] + nor[i][2] * d; y = pts[i][1] + nor[i][3] * d;
    } else {
      const f = (s / L) * N, i = Math.floor(f), k = f - i, j = Math.min(N, i + 1);
      x = pts[i][0] + (pts[j][0] - pts[i][0]) * k; y = pts[i][1] + (pts[j][1] - pts[i][1]) * k;
      nx = nor[i][0] + (nor[j][0] - nor[i][0]) * k; ny = nor[i][1] + (nor[j][1] - nor[i][1]) * k;
    }
    return [x + nx * n, y + ny * n];
  };
  return { L, at };
}

// a star of the field, drawn once and stamped: a sharp bright point with only a breath of light around it
function pointSprite(c) {
  const S = 32, h = S / 2;
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const x = cv.getContext('2d');
  const gr = x.createRadialGradient(h, h, 0, h, h, h);
  gr.addColorStop(0, rgba(CORE, 1));
  gr.addColorStop(0.3, rgba(c, 1));
  gr.addColorStop(0.42, rgba(c, 0.14));
  gr.addColorStop(1, rgba(c, 0));
  x.fillStyle = gr;
  x.fillRect(0, 0, S, S);
  return cv;
}

// a thread of light: a bright head with a fine tail fading out behind it along the S
function thread(L, still, seed) {
  const lane = rnd(-30, 30);
  return {
    lane, n: lane,
    s: rnd(-0.05, 1) * L,
    v: still ? 0 : rnd(40, 95),                          // SVG units a second: the S is about 1500 long
    len: rnd(70, 190),
    w: rnd(3.5, 6.5),
    a: rnd(0.45, 1),
    sway: [rnd(0.2, 0.6), rnd(0, 6.3), rnd(1, 3)],
    age: seed ? -rnd(0, 1.5) : 0,                        // the first threads come in over a moment, not all at once
    life: still ? Infinity : rnd(2.5, 5),
  };
}

// a star of the field behind the threads. z is depth: most stars are far, faint and slow, a few are near and bright,
// as in a real night sky
function dust(L, still, seed) {
  const z = Math.random() ** 1.3;
  const lane = rnd(-32, 32);
  return {
    z, lane, n: lane,
    s: rnd(-0.02, 1.02) * L,
    v: still ? 0 : (10 + 44 * z) * rnd(0.8, 1.2),
    sway: [rnd(0.25, 0.8), rnd(0, 6.3), rnd(1, 4)],
    r: (4 + 9 * z * z) * rnd(0.85, 1.15),
    a: 0.2 + 0.8 * z * z,
    c: z > 0.7 ? 0 : z > 0.3 ? 1 : 2,                   // which sprite: pale, gold, deep
    tw: rnd(0.35, 1.2), tp: rnd(0, 6.3),
    age: seed ? -rnd(0, 1) : 0,
    life: still ? Infinity : rnd(2.8, 6.5),
  };
}

// a four-pointed star, drifting slowly and turning a little as it breathes
function star(L, still) {
  const lane = rnd(-20, 20);
  return {
    lane, n: lane,
    s: rnd(0.06, 0.94) * L,
    v: still ? 0 : rnd(8, 22),
    sway: [rnd(0.2, 0.5), rnd(0, 6.3), rnd(1, 3)],
    size: rnd(30, 42),                                   // the length of the long points
    tw: rnd(0.3, 0.7), tp: rnd(0, 6.3),
    spin: rnd(-0.35, 0.35), turn: rnd(0, 0.5),
    age: 0, life: still ? Infinity : rnd(3.5, 6.5),
  };
}

// the four-pointed star itself: thin straight points and a small round middle, sharp-edged
function starShape(c, A, a) {
  const t = A * 0.085;
  c.fillStyle = rgba(CORE, a);
  c.beginPath();
  c.moveTo(0, -A); c.lineTo(t, -t); c.lineTo(A * 0.8, 0); c.lineTo(t, t);
  c.lineTo(0, A); c.lineTo(-t, t); c.lineTo(-A * 0.8, 0); c.lineTo(-t, -t);
  c.closePath(); c.fill();
  c.beginPath(); c.arc(0, 0, A * 0.13, 0, 6.283); c.fill();
}

// s: the S path of the logo. rewrite(): the existing 900 ms S animation, returning its Animation.
// over: the strokes of 徐 drawn over the S, which must stay over its light.
export function crystalS(s, { reduced = false, rewrite, over = [] } = {}) {
  const svg = s.ownerSVGElement;
  const mark = svg.parentNode;
  let canvas = null, ctx = null, k = 1, geo = null, sPath = null, overPaths = [];
  let state = 'idle';          // 'idle' | 'writing' (the S is being rewritten) | 'glass' (opening, awake or resting)
  let want = false;            // the pointer is on the mark
  let g = 0, target = 0;       // how open the S is, 0 (solid white) to 1 (awake)
  let raf = 0, last = 0, clock = 0, next = 0, touchTimer = 0;
  let threads = [], field = [], stars = [], points = null;

  function build() {
    canvas = document.createElement('canvas');
    canvas.className = 'xs-sky';
    canvas.setAttribute('aria-hidden', 'true');
    mark.appendChild(canvas);
    ctx = canvas.getContext('2d');
    sPath = new Path2D(s.getAttribute('d'));
    overPaths = over.map((p) => new Path2D(p.getAttribute('d')));
    geo = along(s);
    points = [CORE, GOLD, DEEP].map(pointSprite);
    addEventListener('resize', () => { if (state === 'glass') place(); });
  }

  // lay the canvas exactly over the logo, at the screen's own pixel density
  function place() {
    const sr = svg.getBoundingClientRect(), mr = mark.getBoundingClientRect();
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    Object.assign(canvas.style, { left: `${sr.left - mr.left}px`, top: `${sr.top - mr.top}px`, width: `${sr.width}px`, height: `${sr.height}px` });
    canvas.width = Math.max(1, Math.round(sr.width * dpr));
    canvas.height = Math.max(1, Math.round(sr.height * dpr));
    k = canvas.height / VB[3];
  }

  function twinkle(t, f, p) { return reduced ? 1 : 0.5 + 0.5 * Math.sin(t * f * 6.283 + p); }

  function drift(p, dt) {
    p.age += dt;
    p.s += p.v * dt;
    p.n = clamp(p.lane + Math.sin(clock * p.sway[0] + p.sway[1]) * p.sway[2], -35, 35);
    return p.age < p.life && p.s - (p.len || 0) < geo.L + 30;
  }

  function advance(dt) {
    // while the pointer stays, the light is topped up as it fades, anywhere along the S; a star comes now and then
    if (target) {
      while (threads.length < THREADS) threads.push(thread(geo.L, false, false));
      while (field.length < DUST) field.push(dust(geo.L, false, false));
      if (stars.length < STARS && clock >= next) { stars.push(star(geo.L, false)); next = clock + rnd(0.5, 1.6); }
    }
    threads = threads.filter((p) => drift(p, dt));
    field = field.filter((p) => drift(p, dt));
    stars = stars.filter((p) => drift(p, dt));
  }

  const env = (p, i, o) => (reduced ? 1 : smooth(p.age / i) * smooth((p.life - p.age) / o));

  function draw(m) {
    const c = ctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;
    c.clearRect(0, 0, canvas.width, canvas.height);
    if (m <= 0.002) return;
    c.setTransform(k, 0, 0, k, -VB[0] * k, -VB[1] * k);   // draw in the logo's own units
    c.globalCompositeOperation = 'lighter';                // light adds up where it overlaps
    // the threads: a fine line along the S, from nothing at the tail to full light at the head
    c.lineCap = 'round'; c.lineJoin = 'round';
    threads.forEach((p) => {
      const e = p.a * env(p, 0.6, 0.9) * m;
      if (e < 0.01) return;
      const [hx, hy] = geo.at(p.s, p.n);
      let tx = hx, ty = hy;
      c.beginPath();
      for (let i = 0; i <= 10; i++) {
        [tx, ty] = geo.at(p.s - (p.len * i) / 10, p.n);
        if (i) c.lineTo(tx, ty); else c.moveTo(tx, ty);
      }
      const gr = c.createLinearGradient(tx, ty, hx, hy);
      gr.addColorStop(0, rgba(DEEP, 0));
      gr.addColorStop(0.65, rgba(GOLD, 0.45 * e));
      gr.addColorStop(1, rgba(CORE, e));
      c.strokeStyle = gr; c.lineWidth = p.w; c.stroke();
      c.fillStyle = rgba(CORE, e);
      c.beginPath(); c.arc(hx, hy, p.w * 0.85, 0, 6.283); c.fill();
    });
    // the field of stars behind them
    field.forEach((p) => {
      const e = p.a * env(p, 0.7, 0.9) * (0.55 + 0.45 * twinkle(clock, p.tw, p.tp)) * m;
      if (e < 0.01) return;
      const [x, y] = geo.at(p.s, p.n);
      const R = p.r * 2.4;
      c.globalAlpha = Math.min(1, e);
      c.drawImage(points[p.c], x - R, y - R, R * 2, R * 2);
    });
    c.globalAlpha = 1;
    // a few four-pointed stars
    stars.forEach((p) => {
      const e = env(p, 1, 1.2) * m;
      if (e < 0.01) return;
      const b = 0.55 + 0.45 * twinkle(clock, p.tw, p.tp);
      const [x, y] = geo.at(p.s, p.n);
      c.save();
      c.translate(x, y);
      c.rotate(p.turn + (reduced ? 0 : p.spin * clock));
      starShape(c, p.size * (0.7 + 0.3 * b), e * b);
      c.restore();
    });
    // keep the light inside the S, and under the strokes of 徐 that cross over it
    c.strokeStyle = '#000'; c.lineWidth = HALF * 2; c.lineCap = 'round'; c.lineJoin = 'round';
    c.globalCompositeOperation = 'destination-in';
    c.stroke(sPath);
    c.globalCompositeOperation = 'destination-out';
    c.lineWidth = HALF * 2 + 1.5 / k;   // a pixel wider, so no light shows at their soft edges
    overPaths.forEach((p) => c.stroke(p));
  }

  function frame(now) {
    const dt = clamp((now - last) / 1000, 0, 0.05);   // a frame's time can fall just before the moment it woke
    last = now;
    clock += dt;
    const span = (reduced ? STILL : target ? WAKE : SLEEP) / 1000;
    g = clamp(g + (target ? 1 : -1) * (dt / span), 0, 1);
    const open = smooth(g);
    s.style.stroke = `rgb(${IVORY.map((v, i) => Math.round(v + (NIGHT[i] - v) * open)).join(',')})`;
    if (!reduced) advance(dt);
    draw(smooth((g - 0.25) / 0.75));   // the light comes once the S has begun to open, and leaves before it whitens
    if (g === 0 && !target) { rest(); return; }
    raf = requestAnimationFrame(frame);
  }

  // back to the S exactly as it was: no inline colour, no canvas, no frames
  function rest() {
    cancelAnimationFrame(raf);
    raf = 0;
    s.style.stroke = '';
    if (canvas) canvas.style.display = 'none';
    threads = []; field = []; stars = [];
    state = 'idle';
  }

  function wake() {
    if (!canvas) build();
    if (state !== 'glass') {
      place();
      canvas.style.display = 'block';
      clock = 0;
      if (reduced) {
        // with reduced motion: the same night held still, a few threads, the stars, two four-pointed stars
        threads = Array.from({ length: 14 }, () => thread(geo.L, true, false));
        field = Array.from({ length: DUST }, () => dust(geo.L, true, false));
        stars = [star(geo.L, true), star(geo.L, true)];
      } else {
        // the S fills with light at once (each piece fading in at its own moment), then keeps flowing
        threads = Array.from({ length: THREADS }, () => thread(geo.L, false, true));
        field = Array.from({ length: DUST }, () => dust(geo.L, false, true));
        stars = [];
        next = 0.4;
      }
    }
    state = 'glass';
    target = 1;
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }

  function enter(type) {
    want = true;
    if (type === 'touch') {
      // no hover on a touchscreen: a tap wakes the light for a moment
      clearTimeout(touchTimer);
      touchTimer = setTimeout(leave, (state === 'idle' && !reduced ? 900 : 0) + TOUCH);
    }
    if (state === 'glass') { wake(); return; }   // still opening or resting: wake again without rewriting the S
    if (state === 'writing') return;              // it wakes when the S is written
    if (reduced) { wake(); return; }
    state = 'writing';
    const done = () => { if (want) wake(); else state = 'idle'; };
    rewrite().finished.then(done, done);
  }

  function leave() {
    want = false;
    clearTimeout(touchTimer);
    if (state === 'glass') {
      target = 0;
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }
  }

  return { enter, leave };
}
