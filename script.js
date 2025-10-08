const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

function smoothScrollTo(target) {
  const el = typeof target === 'string' ? $(target) : target;
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function setupNav() {
  $$('[data-scroll]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-scroll');
      smoothScrollTo(target);
    });
  });
}

function setupReveal() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });
  $$('.reveal').forEach(el => io.observe(el));
}

function setupModal() {
  const modal = $('#demoModal');
  const openers = $$('[data-open-modal]');
  const closers = $$('[data-close-modal]');
  function open() {
    modal.setAttribute('open', '');
    modal.removeAttribute('aria-hidden');
  }
  function close() {
    modal.removeAttribute('open');
    modal.setAttribute('aria-hidden', 'true');
  }
  openers.forEach(btn => btn.addEventListener('click', open));
  closers.forEach(btn => btn.addEventListener('click', close));
  modal.addEventListener('click', e => {
    if (e.target.matches('.modal__backdrop')) close();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') close();
  });
  const form = $('#demoForm');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      showToast('Thanks! We will reach out shortly.');
      close();
      form.reset();
    });
  }
}

function showToast(message) {
  const toast = $('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove('show'), 2200);
}

function setupQuickActions() {
  $$('.qa').forEach(btn => {
    btn.addEventListener('click', () => {
      const msg = btn.getAttribute('data-toast') || 'Done';
      showToast(msg);
    });
  });
}

function animateCounts() {
  const els = $$('[data-count-to]');
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.getAttribute('data-count-to') || '0', 10);
      const start = performance.now();
      const duration = 900;
      function tick(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.floor(target * eased).toLocaleString();
        if (t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      io.unobserve(el);
    });
  }, { threshold: 0.5 });
  els.forEach(el => io.observe(el));
}

function setupCarousel() {
  const root = $('[data-carousel]');
  if (!root) return;
  const track = $('.carousel__track', root);
  const slides = $$('.carousel__slide', root);
  const prev = $('[data-carousel-prev]', root);
  const next = $('[data-carousel-next]', root);
  const dotsRoot = $('.carousel__dots', root);

  let index = 0;
  function update() {
    slides.forEach((s, i) => s.classList.toggle('is-active', i === index));
    track.style.transform = `translateX(${-index * 100}%)`;
    if (dotsRoot) {
      dotsRoot.querySelectorAll('button').forEach((d, i) => d.classList.toggle('is-active', i === index));
    }
  }
  function go(delta) {
    index = (index + delta + slides.length) % slides.length;
    update();
  }
  prev && prev.addEventListener('click', () => go(-1));
  next && next.addEventListener('click', () => go(1));
  if (dotsRoot) {
    slides.forEach((_, i) => {
      const b = document.createElement('button');
      b.addEventListener('click', () => { index = i; update(); });
      dotsRoot.appendChild(b);
    });
  }
  let auto = setInterval(() => go(1), 5000);
  root.addEventListener('mouseenter', () => clearInterval(auto));
  root.addEventListener('mouseleave', () => auto = setInterval(() => go(1), 5000));
  update();
}

function setYear() {
  const y = $('#year');
  if (y) y.textContent = new Date().getFullYear();
}

window.addEventListener('DOMContentLoaded', () => {
  setupNav();
  setupReveal();
  setupModal();
  setupQuickActions();
  animateCounts();
  setupCarousel();
  setYear();
});

