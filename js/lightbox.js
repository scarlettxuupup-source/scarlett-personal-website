// One quiet overlay for films (YouTube, Vimeo or a video file) and photographs (with previous / next).
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

let box, stage, cap, prevBtn, nextBtn, lastFocus, photos = null, at = 0;

function build() {
  box = document.createElement('div');
  box.className = 'lb';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.innerHTML = `
    <div class="lb-frame"><div class="lb-stage"></div><p class="lb-cap"></p></div>
    <button class="lb-btn lb-close glass" aria-label="Close">Close</button>
    <button class="lb-btn lb-prev glass" aria-label="Previous photo">←</button>
    <button class="lb-btn lb-next glass" aria-label="Next photo">→</button>`;
  document.body.appendChild(box);
  stage = box.querySelector('.lb-stage');
  cap = box.querySelector('.lb-cap');
  prevBtn = box.querySelector('.lb-prev');
  nextBtn = box.querySelector('.lb-next');
  box.querySelector('.lb-close').addEventListener('click', close);
  prevBtn.addEventListener('click', () => step(-1));
  nextBtn.addEventListener('click', () => step(1));
  box.addEventListener('click', (e) => { if (e.target === box) close(); });
  document.addEventListener('keydown', (e) => {
    if (!box.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (photos && e.key === 'ArrowLeft') step(-1);
    if (photos && e.key === 'ArrowRight') step(1);
  });
}

function show(kind) {
  if (!box) build();
  lastFocus = document.activeElement;
  box.dataset.kind = kind;
  box.classList.add('open');
  document.documentElement.classList.add('lb-lock');
  box.querySelector('.lb-close').focus({ preventScroll: true });
}

export function close() {
  if (!box) return;
  box.classList.remove('open');
  document.documentElement.classList.remove('lb-lock');
  stage.innerHTML = ''; // stops any video
  photos = null;
  lastFocus && lastFocus.focus({ preventScroll: true });
}

export function openFilm(f) {
  show('film');
  let media;
  if (f.youtube) media = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(f.youtube)}?autoplay=1&rel=0" title="${esc(f.title)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
  else if (f.vimeo) media = `<iframe src="https://player.vimeo.com/video/${encodeURIComponent(f.vimeo)}?autoplay=1&dnt=1" title="${esc(f.title)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
  else media = `<video src="${encodeURI(f.file)}" ${f.poster ? `poster="${esc(f.poster)}"` : ''} controls autoplay playsinline></video>`;
  stage.innerHTML = `<div class="lb-video">${media}</div>`;
  // title and credits on one line, the film's one-line intro beneath them
  cap.innerHTML = `<span class="lb-t">${esc(f.title)}</span><span>${esc(f.role)} — ${esc(f.when)}</span>${f.line ? `<span class="lb-line">${esc(f.line)}</span>` : ''}`;
}

export function openPhotos(list, i) {
  photos = list; at = i;
  show('photo');
  render();
}

function step(d) { if (!photos) return; at = (at + d + photos.length) % photos.length; render(); }

function render() {
  const p = photos[at];
  stage.innerHTML = `<img src="${esc(p.src)}" alt="${esc(p.title || '')}">`;
  cap.innerHTML = `<span class="lb-t">${esc(p.title || '')}</span><span>${at + 1} / ${photos.length}</span>`;
}
