// Dimuat dengan `defer` sehingga DOM sudah siap saat script berjalan.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Navbar ----------
function toggleNavbar() {
  const links = document.getElementById('navbarLinks');
  const open = links.classList.toggle('active');
  document.body.classList.toggle('nav-open', open);
  const btn = document.querySelector('.navbar-toggle');
  btn.setAttribute('aria-expanded', open);
  btn.textContent = open ? '✕' : '☰';
}

function closeNavbar() {
  document.getElementById('navbarLinks').classList.remove('active');
  document.body.classList.remove('nav-open');
  const btn = document.querySelector('.navbar-toggle');
  btn.setAttribute('aria-expanded', 'false');
  btn.textContent = '☰';
}

// Active indicator yang bergerak mengikuti menu
const navLinks = [...document.querySelectorAll('.navbar-links a')];
const indicator = document.querySelector('.nav-indicator');

function setActive(id) {
  let current = null;
  navLinks.forEach(a => {
    const on = id && a.getAttribute('href') === '#' + id;
    a.classList.toggle('active', on);
    if (on) { a.setAttribute('aria-current', 'true'); current = a; } else a.removeAttribute('aria-current');
  });
  moveIndicator(current);
}

function moveIndicator(a) {
  if (!indicator) return;
  if (!a || getComputedStyle(indicator).display === 'none') { indicator.style.opacity = 0; return; }
  indicator.style.opacity = 1;
  indicator.style.width = a.offsetWidth + 'px';
  indicator.style.transform = 'translateX(' + a.offsetLeft + 'px)';
}

let activeId = null;
const navIds = navLinks.map(a => a.getAttribute('href').slice(1));
if ('IntersectionObserver' in window) {
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting && navIds.includes(e.target.id)) { activeId = e.target.id; setActive(activeId); } });
  }, { rootMargin: '-45% 0px -50% 0px' });
  navIds.forEach(id => { const s = document.getElementById(id); if (s) spy.observe(s); });
}
window.addEventListener('resize', () => setActive(activeId));

// ---------- Scroll: navbar, progress bar, back-to-top ----------
const navbar = document.getElementById('navbar');
const progress = document.getElementById('progress');
const toTop = document.getElementById('toTop');
let ticking = false;

function onScroll() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  navbar.classList.toggle('scrolled', y > 50);
  progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
  toTop.classList.toggle('show', y > 600);
  if (y < 300 && activeId) { activeId = null; setActive(null); }
  ticking = false;
}
window.addEventListener('scroll', () => {
  if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
}, { passive: true });
toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
onScroll();

// ---------- Scroll reveal (Intersection Observer) ----------
document.querySelectorAll('[data-stagger]').forEach(parent => {
  [...parent.children].forEach((child, i) => {
    child.classList.add('reveal');
    child.style.setProperty('--d', Math.min(i, 8) * 0.08 + 's');
  });
});

const revealTargets = document.querySelectorAll('.reveal, .timeline');
if (reduceMotion || !('IntersectionObserver' in window)) {
  revealTargets.forEach(el => el.classList.add('in'));
} else {
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add('in');
      obs.unobserve(el);
      // Lepas class reveal setelah selesai agar tidak mengganggu transisi hover.
      setTimeout(() => el.classList.remove('reveal'), 1600);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  revealTargets.forEach(el => io.observe(el));
}

// ---------- Typing effect ----------
(function typing() {
  const el = document.getElementById('typed');
  if (!el || reduceMotion) return;
  let roles;
  try { roles = JSON.parse(el.dataset.roles); } catch (e) { return; }
  let i = 0, text = roles[0], deleting = true;
  function step() {
    if (deleting) {
      text = text.slice(0, -1);
      if (!text) { deleting = false; i = (i + 1) % roles.length; }
    } else {
      text = roles[i].slice(0, text.length + 1);
      if (text === roles[i]) { el.textContent = text; deleting = true; return setTimeout(step, 2000); }
    }
    el.textContent = text;
    setTimeout(step, deleting ? 28 : 55);
  }
  setTimeout(step, 2600);
})();

// ---------- Loader ----------
function hideLoader() { document.body.classList.add('ready'); }
if (document.readyState === 'complete') hideLoader();
else window.addEventListener('load', hideLoader);
setTimeout(hideLoader, 2500);

// ---------- Projects & modal ----------
const projects = {
  smoke: {
    title: 'IoT Smoke Monitoring',
    image: 'assets/smoke.jpg',
    description: 'Sistem IoT untuk memantau asap rokok menggunakan ESP32 dan sensor MQ-135. Data dikirim ke Firebase dan ditampilkan real-time melalui web dan aplikasi mobile.',
    tech: 'ESP32, MQ-135, Firebase, HTML, JavaScript',
    github: 'https://github.com/Hammdii/IoT-Smoke-Monitoring-ESP32.git'
  },
  electric: {
    title: 'Pemantauan Listrik',
    image: 'assets/smartlistrik.jpeg',
    description: 'Sistem monitoring konsumsi listrik untuk memantau tegangan, arus, dan daya secara real-time berbasis IoT.',
    tech: 'ESP32, Sensor Arus, Blynk, Web Dashboard',
    github: 'https://github.com/Hammdii/Smart-Electricity-Monitoring-ESP32.git'
  },
  fire: {
    title: 'Deteksi Kebakaran',
    image: 'assets/flame.jpeg',
    description: 'Sistem deteksi dini kebakaran menggunakan sensor api dan suhu dengan notifikasi peringatan berbasis IoT.',
    tech: 'ESP32, Flame Sensor, Temperature Sensor, Telegram',
    github: 'https://github.com/Hammdii/Fire-Detection-System-ESP32.git'
  }
};

const modal = document.getElementById('projectModal');
let lastFocus = null;

function openModal(key) {
  const p = projects[key];
  if (!p) return;
  lastFocus = document.activeElement;
  const img = document.getElementById('modalImage');
  img.src = p.image;
  img.alt = p.title;
  document.getElementById('modalTitle').textContent = p.title;
  document.getElementById('modalDescription').textContent = p.description;
  document.getElementById('modalTech').innerHTML = '<strong>Tech Stack:</strong> ' + p.tech;
  document.getElementById('modalGithub').innerHTML = p.github
    ? '<strong>Repository:</strong> <a href="' + p.github + '" target="_blank" rel="noopener">' + p.github + '</a>'
    : '';
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
  modal.querySelector('.close-btn').focus();
}

function closeModal() {
  modal.classList.remove('open');
  document.body.style.overflow = '';
  if (lastFocus) lastFocus.focus();
}

modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('open')) closeModal(); });

// ---------- Carousel ----------
let currentSlide = 0;
const totalSlides = document.querySelectorAll('.carousel-slide').length;

function showSlide(index) {
  document.getElementById('carouselContainer').style.transform = 'translateX(-' + index * 100 + '%)';
}
function nextSlide() { currentSlide = (currentSlide + 1) % totalSlides; showSlide(currentSlide); }
function prevSlide() { currentSlide = (currentSlide - 1 + totalSlides) % totalSlides; showSlide(currentSlide); }

if (!reduceMotion) {
  let timer = setInterval(nextSlide, 5000);
  const carousel = document.getElementById('carousel');
  const pause = () => clearInterval(timer);
  const resume = () => { clearInterval(timer); timer = setInterval(nextSlide, 5000); };
  carousel.addEventListener('mouseenter', pause);
  carousel.addEventListener('mouseleave', resume);
  carousel.addEventListener('focusin', pause);
  carousel.addEventListener('focusout', resume);
}
