// The Absolut × Ocean Spray case study (case.html?p=adv307). Its layout is its own, so its copy lives here with it.
// Three parts (insight, team strategy, my Uber Eats work), one or two sentences and one picture each; the detail sits in the "+" expanders and the full PDF.
//
// Sources, checked December 2026:
// - The final team deck (Canva, 26 slides) and Pernod Ricard's student media brief.
// - GWI export "Absolut Crosstab Final" (Dec 7, 2026): every percentage and average below was read from it.
//   The deck's slide 16 labels 40.2% / 152 as Uber Eats; in the export that row is "Uber Eats OR Uber".
//   Uber Eats alone is 25.8% / index 161.7 (as on the deck's slide 9), so that is the figure used here.
const IMG = 'assets/img/work/adv307/';
const DECK = 'assets/docs/absolut-ocean-spray-communications-strategy.pdf';
const [CRAN, GRAPE, PINE, RASP] = ['cranberry', 'grape', 'pineapple', 'raspberry'];

const can = (n, cls = '') => `<img ${cls ? `class="${cls}" ` : ''}src="${IMG}cans/${n}.webp" alt="">`;
const cans = (list) => list.map((n) => can(n)).join('');
const more = (label, body) => `<details class="ab-more"><summary>${label}</summary><div>${body}</div></details>`;

export const PHONES = [
  ['ue-home', 'Conceptual mockup: Home screen', 'Home screen', 'A new flavor to discover'],
  ['ue-storefront', 'Conceptual mockup: Store search', 'Store search', 'All four, ready to add'],
  ['ue-post-order', 'Conceptual mockup: After the order', 'After the order', 'A short video while they wait'],
].map(([n, title, name, line]) => ({ src: `${IMG}${n}.webp`, thumb: `${IMG}thumbs/${n}.webp`, title, name, line }));

// the deck's media mix (slide 13), clockwise from the top: [channel, share, planned budget, fill, label color]
const MIX = [
  ['Creators', 40, '$4.8M', '#3B6FE8', '#fff'],
  ['Audio streaming', 25, '$3.0M', '#C7E8F8', '#00209E'],
  ['Out of home', 15, '$1.8M', '#0066E6', '#fff'],
  ['Retail', 20, '$2.4M', '#64A8FA', '#00209E'],
];
const at = (share, r) => { const a = share / 50 * Math.PI; return `${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}`; };
const slices = (draw) => { let from = 0; return MIX.map((m) => { const a = from; from += m[1]; return draw(m, `M0 0L${at(a, 200)}A200 200 0 0 1 ${at(from, 200)}Z`, at(a + m[1] / 2, m[1] < 20 ? 138 : 122).split(' ')); }).join(''); };
const pie = () => `<svg class="ab-pie fade" viewBox="-204 -204 408 408" role="img" aria-label="Media mix: ${MIX.map(([n, v]) => `${n} ${v}%`).join(', ')}">${slices(([n, v, usd, fill, ink], d, [x, y]) => `
  <g><title>${n}: ${v}% of the plan (${usd})</title><path d="${d}" fill="${fill}"/><text x="${x}" y="${y}" fill="${ink}"><tspan class="n">${v}%</tspan><tspan x="${x}" dy="21">${n}</tspan></text></g>`)}</svg>`;
const retailPie = () => `<svg class="ab-pie-s" viewBox="-204 -204 408 408" aria-hidden="true">${slices(([n], d) => `<path d="${d}"${n === 'Retail' ? ' class="on"' : ''}/>`)}</svg>`;

const phone = (p, k) => `
  <li><p><b>${p.name}</b>${p.line}</p>
    <button class="ab-phone" data-k="${k}" aria-label="Open larger: ${p.title}"><img src="${p.src}" alt="${p.title}" width="693" height="1500" loading="lazy"></button></li>`;

// ranges such as 21–34 never break across lines
export const absolutHTML = () => pageHTML().replace(/(\d%?)–(\d)/g, '$1\u2060–\u2060$2');
const pageHTML = () => `
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@700&display=swap">
<div class="ab">
  <section class="ab-open">
    <div class="ab-in">
      <a class="back inv" href="index.html#p-adv307">← All work</a>
      <div class="ab-open-t">
        <p class="ab-tag">Academic proposal by a team of four, Fall&nbsp;2026</p>
        <h1>Absolut × Ocean&nbsp;Spray</h1>
        <p class="ab-lead">A media plan to make a canned cocktail the drink friends bring to a party.</p>
      </div>
      <div class="ab-cols" aria-hidden="true">
        <div>${cans([CRAN, PINE, GRAPE, RASP, CRAN, PINE, GRAPE, RASP])}</div>
        <div>${cans([GRAPE, RASP, CRAN, PINE, GRAPE, RASP, CRAN, PINE])}</div>
      </div>
    </div>
  </section>

  <section class="ab-insight" data-head="on-ice">
    <div class="ab-in">
      <p class="ab-tag">The insight</p>
      <h2>They want to bring something new.</h2>
      <div class="ab-ten fade" role="img" aria-label="Ten cans in a row, seven of them in color">${cans([CRAN, GRAPE, PINE, RASP, CRAN, GRAPE, PINE])}${can(CRAN, 'off').repeat(3)}</div>
      <div class="ab-row"><p class="ab-stat">7 in 10 young adults who buy canned cocktails enjoy finding unique drinks to share with friends.</p>
      ${more('See the data', `<p>70.3% of our audience agree, against 57.5% of U.S. internet users. This question had a smaller sample, so I read it as a direction, not an exact figure.</p><p>Audience: adults 21–34 who bought a ready-to-drink cocktail in the past 30 days.</p>`)}</div>
    </div>
  </section>

  <section class="ab-strategy" data-head="on-cobalt">
    <div class="ab-in">
      <div>
        <p class="ab-tag">Our strategy</p>
        <h2>Make Absolut&nbsp;× Ocean&nbsp;Spray the drink worth bringing to a social gathering.</h2>
        <p class="ab-lead">Our team of four did the research together and planned four channels to reach people before and during a get-together.</p>
        ${more('See the brief', `<p>Pernod Ricard’s student brief asked for a U.S. media plan for adults 21–34, July 2027 – June 2028. The $12M budget was for planning only.</p>`)}
      </div>
      ${pie()}
    </div>
  </section>

  <section class="ab-mine" data-head="on-ice">
    <div class="ab-in">
      <p class="ab-tag">My contribution: Uber Eats</p>
      <h2>I turned our strategy into a retail idea on Uber&nbsp;Eats.</h2>
      <div class="ab-row"><div class="ab-part">${retailPie()}<p class="ab-lead">Retail was 20% of our media mix. I proposed three placements that introduce the four flavors while people order for a get-together.</p></div>
      ${more('Why Uber Eats', `<p>25.8% of our audience used it in the past month. They are 62% more likely to use it than the average U.S. internet user.</p><p>That shows the right people are there. It does not prove an ad would cause a sale, so I would test that first.</p>`)}</div>
      <ol class="ab-phones">${PHONES.map(phone).join('')}</ol>
      <p class="ab-fine">Conceptual mockups made with AI image tools. Not a real Uber Eats partnership.</p>
    </div>
  </section>

  <section class="ab-end">
    <div class="ab-in fade">
      <p class="ab-lead">This was a class proposal. The campaign never ran.</p>
      <a class="ab-btn" href="${DECK}" target="_blank" rel="noopener">View Full Presentation <span aria-hidden="true">↗</span></a>
      <p class="ab-fine">Data: GWI Core and GWI Alcohol, U.S., Q3 2025–Q2 2026.</p>
    </div>
  </section>
</div>`;

// the fixed header takes the color of the field it sits over
export const initAbsolut = () => {
  const head = document.getElementById('siteHead'), fields = [...document.querySelectorAll('.ab [data-head]')];
  const update = () => {
    const here = fields.find((f) => { const r = f.getBoundingClientRect(); return r.top < 32 && r.bottom > 32; })?.dataset.head;
    ['on-ice', 'on-cobalt'].forEach((k) => head.classList.toggle(k, k === here));
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
};
