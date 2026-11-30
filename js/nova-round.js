// One "round" with Nova: what the visitor has asked, played and unlocked, and how long they have been on the site.
// The round carries across pages of the site (in sessionStorage), and a reload of any page starts a new one.
// Only time while a page of the site is visible counts: a hidden tab, or the gap while the next page loads, does not.
// If storage is blocked, everything still works on the current page; it just doesn't carry over.

const KEY = 'nova-round';
const SEC = 1000;
const MIN = 60 * SEC;

// When things unlock, in visible time on the site this round.
export const TIMES = {
  secret: 10 * MIN,                 // Nova offers her secret (separate from every game, which need no waiting)
  // Nova's one-time invitation to open her (only if the visitor hasn't yet). Design values: change them here.
  invite: {
    quiet: 10 * SEC,    // nothing before this
    normal: 20 * SEC,   // the usual invitation
    afterDrop: 2 * SEC, // after she was dragged and has settled, an earlier one ("I can talk, too.")
    linger: 10 * SEC,   // left alone, the bubble goes away after this (paused while hovered or focused)
  },
};

export const fresh = () => ({
  v: 1,
  elapsed: 0,                                   // ms of visible time this round
  entry: null,                                  // 'explore' | 'meet' | 'fun'
  view: { kind: 'greet' },                      // what the panel shows right now
  hist: [],                                     // short text history, newest last
  asked: [],                                    // Meet Nova questions already asked
  // Guess my favorite photo. runs: the first three launches (the little story, 0–3); favs/shown: photos used in it.
  // phase: 'story' | 'ready' | 'guess' | 'result' | 'rest' | 'treat' | 'drink' | 'fed'
  // done: guesses finished in this set of ten (the story counts as the first three); score: correct guesses this round;
  // q: the current question { n, ids, ans, pick, reply, first }, its answer fixed before any click; last: the previous question's photos;
  // lines: the last reply used from each pool; still: the last "still off duty" line; treats: their order on screen;
  // busy: a treat is being handed over; sets: sets of ten started after a treat
  photo: { runs: 0, favs: [], shown: [], phase: 'story', done: 0, score: 0, q: null, last: '', points: false,
    lines: { right: -1, wrong: -1 }, still: -1, treats: null, busy: false, sets: 0 },
  // Remember the stars: seq = this game's whole order (it grows by one star each round), level = the round (1–3, 0 before a game),
  // state: 'intro' | 'show' | 'input' | 'pass' | 'miss' | 'won' | 'ready'; got = stars repeated so far; cleared = rounds won this game;
  // wrong = the star tapped by mistake; wins = games won this round
  mem: { seq: [], level: 0, state: 'intro', got: 0, cleared: 0, wrong: -1, wins: 0 },
  reward: null,                                 // the little star for winning Remember the stars: null | 'gold' | 'moon'
  star: { bestLevel: 0, bestStars: 0, plays: 0 }, // Catch a star: best game this round (highest level, then stars), games finished
  // the white star from a perfect Catch a star (separate from Remember the stars' reward): unlocked once per round;
  // resting = put away for now; hinted = "Drag the star and let go." shown; greeted = her first-throw line said; rounds = throws
  fetch: { unlocked: false, resting: false, hinted: false, greeted: false, rounds: 0 },
  secret: 'locked',                             // 'locked' | 'invited' | 'later' | 'told'
  // the one-time invitation: opened = the visitor has opened Nova (any way); shown = an invitation has appeared;
  // line = which of the usual lines this round got; waiting = 'time' | 'drag' while one is due but has to wait
  invite: { opened: false, shown: false, line: null, kind: null, dragged: false, waiting: null },
});

let store = null;
try { store = window.sessionStorage; store.setItem('nova-t', '1'); store.removeItem('nova-t'); } catch (_) { store = null; }

const navType = () => { try { return performance.getEntriesByType('navigation')[0]?.type || ''; } catch (_) { return ''; } };

function read() {
  try {
    const s = JSON.parse(store?.getItem(KEY) || 'null');
    if (s && s.v === 1) return { ...fresh(), ...s, photo: { ...fresh().photo, ...s.photo }, mem: { ...fresh().mem, ...s.mem }, star: { ...fresh().star, ...s.star }, fetch: { ...fresh().fetch, ...s.fetch }, invite: { ...fresh().invite, ...s.invite } };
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
