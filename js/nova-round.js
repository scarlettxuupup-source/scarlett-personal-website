// One "round" with Nova: what the visitor has asked, played and unlocked, and how long they have been on the site.
// The round carries across pages of the site (in sessionStorage), and a reload of any page starts a new one.
// Only time while a page of the site is visible counts: a hidden tab, or the gap while the next page loads, does not.
// If storage is blocked, everything still works on the current page; it just doesn't carry over.

const KEY = 'nova-round';
const MIN = 60 * 1000;

// When things unlock, in visible time on the site this round.
export const TIMES = {
  mem: [2 * MIN, 5 * MIN, 8 * MIN], // Remember the stars: round 1, 2, 3 (each also needs the round before it)
  secret: 10 * MIN,                 // Nova offers her secret (separate from every game)
};

export const fresh = () => ({
  v: 1,
  elapsed: 0,                                   // ms of visible time this round
  entry: null,                                  // 'explore' | 'meet' | 'fun'
  view: { kind: 'greet' },                      // what the panel shows right now
  hist: [],                                     // short text history, newest last
  asked: [],                                    // Meet Nova questions already asked
  photo: { runs: 0, favs: [], shown: [] },      // Guess my favorite photo: launches, favorites, photos shown
  mem: { done: [false, false, false], seen: 0 },// Remember the stars: rounds won, newest round the visitor has seen offered
  secret: 'locked',                             // 'locked' | 'invited' | 'later' | 'told'
});

let store = null;
try { store = window.sessionStorage; store.setItem('nova-t', '1'); store.removeItem('nova-t'); } catch (_) { store = null; }

const navType = () => { try { return performance.getEntriesByType('navigation')[0]?.type || ''; } catch (_) { return ''; } };

function read() {
  try {
    const s = JSON.parse(store?.getItem(KEY) || 'null');
    if (s && s.v === 1) return { ...fresh(), ...s, photo: { ...fresh().photo, ...s.photo }, mem: { ...fresh().mem, ...s.mem } };
  } catch (_) { /* unreadable: start fresh */ }
  return fresh();
}

class Round {
  constructor() {
    try {
      store?.removeItem('nova-guide');                     // the guide's state before rounds existed
      if (navType() === 'reload') store?.removeItem(KEY);  // a reload of any page starts a new round
    } catch (_) { /* fine */ }
    this.st = read();
    this.subs = new Set();
    this.since = document.visibilityState === 'visible' ? performance.now() : null;

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') this.since = performance.now();
      else { this.flush(); this.since = null; this.save(); }
    });
    // leaving for another page of the site: write the time down so the next page picks it up
    addEventListener('pagehide', () => { this.flush(); this.since = null; this.save(); });
    // back to a page kept in memory (back / forward): another page may have moved the round on
    addEventListener('pageshow', (e) => {
      if (!e.persisted) return;
      this.st = read();
      this.since = document.visibilityState === 'visible' ? performance.now() : null;
      this.emit('sync');
    });
    setInterval(() => { this.flush(); this.save(); this.emit('tick'); }, 1000);
  }

  // add the visible time since the last check (a long gap, like a sleeping laptop, counts as a few seconds at most)
  flush() {
    if (this.since === null) return;
    const now = performance.now();
    this.st.elapsed += Math.min(Math.max(0, now - this.since), 5000);
    this.since = now;
  }

  get elapsed() { this.flush(); return this.st.elapsed; }

  save() { try { store?.setItem(KEY, JSON.stringify(this.st)); } catch (_) { /* still works on this page */ } }

  on(fn) { this.subs.add(fn); return () => this.subs.delete(fn); }
  emit(type) { this.subs.forEach((fn) => fn(type)); }
}

export const round = new Round();
