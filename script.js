const $ = (s) => document.querySelector(s);
const colours = [
  ['Black', '#121212'], ['Platinum Silver', '#d6d6d6'], ['Midnight Blue', '#263b62'],
  ['Sand Pink', '#d8a6a5'], ['Sandstone', '#c8b9a5'], ['Olive Grey', '#85877a']
];
const PRICE = 39990;
const inr = (n) => '₹' + n.toLocaleString('en-IN');
let qty = 1, cart = 0, colourName = 'Black';

// ---------- Colour selector (big cards + quick swatches in hero) ----------
const box = $('#colourBox'), mini = $('#miniSwatches');
colours.forEach(([name, hex]) => {
  const card = document.createElement('button');
  card.className = 'colour-card';
  card.dataset.name = name;
  card.innerHTML = `<div class="colour-circle" style="background:${hex}"></div><h3>${name}</h3>`;
  card.onclick = () => changeColour(name, hex);
  box.appendChild(card);

  const dot = document.createElement('button');
  dot.style.background = hex;
  dot.title = name;
  dot.setAttribute('aria-label', name);
  dot.dataset.name = name;
  dot.onclick = () => changeColour(name, hex);
  mini.appendChild(dot);
});

function changeColour(name, hex) {
  colourName = name;
  document.documentElement.style.setProperty('--product', hex);
  $('#colourName').textContent = name;
  document.querySelectorAll('[data-name]').forEach((el) =>
    el.classList.toggle('selected', el.dataset.name === name));
}
changeColour('Black', '#121212');

// ---------- Theme (light / dark) ----------
const root = document.documentElement;
try { root.dataset.theme = localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); } catch (e) {}
$('#themeBtn').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
};

// ---------- Mobile menu ----------
const nav = $('#nav'), menuBtn = $('#menuBtn');
menuBtn.onclick = () => {
  const open = nav.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
};
nav.querySelectorAll('a').forEach((a) => a.onclick = () => nav.classList.remove('open'));

// ---------- Scroll: progress bar, sticky nav shadow, back-to-top ----------
addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('#progress').style.width = (scrollY / max * 100) + '%';
  $('#navbar').classList.toggle('scrolled', scrollY > 10);
  $('#toTop').classList.toggle('show', scrollY > 600);
}, { passive: true });
$('#toTop').onclick = () => scrollTo({ top: 0, behavior: 'smooth' });

// ---------- Animated counters ----------
const counters = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.to, start = performance.now();
    (function tick(now) {
      const p = Math.min((now - start) / 1200, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    })(start);
    counters.unobserve(el);
  });
}, { threshold: .6 });
document.querySelectorAll('.count').forEach((el) => counters.observe(el));

// ---------- Equaliser + noise-cancelling demo ----------
const music = $('#eq'), noise = $('#noiseEq');
[music, noise].forEach((el) => { for (let i = 0; i < 24; i++) el.appendChild(document.createElement('i')); });
let level = 0.07, shown = 0.07;
document.querySelectorAll('.mode').forEach((b) => b.onclick = () => {
  document.querySelectorAll('.mode').forEach((m) => m.classList.remove('active'));
  b.classList.add('active');
  level = +b.dataset.level;
  $('#modeText').textContent = b.dataset.text;
});
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
function animate(t) {
  shown += (level - shown) * 0.08;
  Array.from(music.children).forEach((bar, i) =>
    bar.style.height = (20 + 70 * Math.abs(Math.sin(t / 380 + i * .6)) * Math.abs(Math.cos(t / 900 + i))) + '%');
  Array.from(noise.children).forEach((bar, i) =>
    bar.style.height = (6 + 90 * shown * Math.abs(Math.sin(t / 220 + i * 1.3))) + '%');
  if (!still) requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

// ---------- Cart ----------
function setQty(n) {
  qty = Math.max(1, Math.min(10, n));
  $('#qty').textContent = qty;
  $('#total').textContent = inr(PRICE * qty);
}
$('#plus').onclick = () => setQty(qty + 1);
$('#minus').onclick = () => setQty(qty - 1);
let toastTimer;
$('#addCart').onclick = () => {
  cart += qty;
  $('#cartCount').textContent = cart;
  const t = $('#toast');
  t.textContent = `Added ${qty} × WH-1000XM6 (${colourName}) to your cart`;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  setQty(1);
};
