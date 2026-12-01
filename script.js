// Star Packaging – Template 1
document.addEventListener('DOMContentLoaded', () => {
  // Year
  document.getElementById('year').textContent = new Date().getFullYear();

  // Image fallbacks
  document.querySelectorAll('img').forEach(img => {
    const fail = () => {
      img.style.visibility = 'hidden';
      img.parentElement.classList.add('img-fallback');
    };
    if (img.complete && img.naturalWidth === 0) fail();
    else img.addEventListener('error', fail, { once: true });
  });

  // Sticky header + back to top
  const header = document.getElementById('header');
  const totop = document.getElementById('totop');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
    totop.classList.toggle('show', window.scrollY > 600);
  });
  totop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // Mobile menu
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  burger.addEventListener('click', () => {
    burger.classList.toggle('open');
    nav.classList.toggle('open');
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    burger.classList.remove('open'); nav.classList.remove('open');
  }));

  // Active nav on scroll
  const sections = [...document.querySelectorAll('section[id]')];
  const links = [...nav.querySelectorAll('a')];
  window.addEventListener('scroll', () => {
    let current = 'home';
    sections.forEach(s => { if (window.scrollY >= s.offsetTop - 140) current = s.id; });
    links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + current));
  });

  // Hero slider
  const slides = [...document.querySelectorAll('.slide')];
  const dotsWrap = document.querySelector('.hero__dots');
  slides.forEach((s, i) => {
    s.style.backgroundImage = `url('${s.dataset.bg}')`;
    const d = document.createElement('button');
    d.setAttribute('aria-label', 'Slide ' + (i + 1));
    d.addEventListener('click', () => { go(i); restart(); });
    dotsWrap.appendChild(d);
  });
  const dots = [...dotsWrap.children];
  let idx = 0, timer;
  function go(n) {
    slides[idx].classList.remove('active'); dots[idx].classList.remove('active');
    idx = (n + slides.length) % slides.length;
    slides[idx].classList.add('active'); dots[idx].classList.add('active');
  }
  function restart() { clearInterval(timer); timer = setInterval(() => go(idx + 1), 6500); }
  dots[0].classList.add('active');
  document.querySelectorAll('.hero__arrow').forEach(b =>
    b.addEventListener('click', () => { go(idx + Number(b.dataset.dir)); restart(); }));
  restart();

  // Reveal on scroll
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach((el, i) => {
    el.style.transitionDelay = (i % 5) * 0.08 + 's';
    io.observe(el);
  });

  // Counters
  const counterIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, end = +el.dataset.count, suffix = el.dataset.suffix || '';
      const start = performance.now(), dur = 1800;
      const tick = t => {
        const p = Math.min((t - start) / dur, 1);
        el.textContent = Math.floor(end * (1 - Math.pow(1 - p, 3))).toLocaleString() + (p === 1 ? suffix : '');
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      counterIO.unobserve(el);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('[data-count]').forEach(el => counterIO.observe(el));

  // Testimonials
  const ts = [...document.querySelectorAll('.tslide')];
  const tdots = document.querySelector('.tdots');
  let ti = 0;
  ts.forEach((_, i) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', 'Testimonial ' + (i + 1));
    b.addEventListener('click', () => showT(i));
    tdots.appendChild(b);
  });
  function showT(n) {
    ts[ti].classList.remove('active'); tdots.children[ti].classList.remove('active');
    ti = n; ts[ti].classList.add('active'); tdots.children[ti].classList.add('active');
  }
  tdots.children[0].classList.add('active');
  setInterval(() => showT((ti + 1) % ts.length), 6000);

  // Quote form (demo only)
  document.getElementById('quoteForm').addEventListener('submit', e => {
    e.preventDefault();
    document.getElementById('formMsg').textContent = '✓ Thanks! Our team will be in touch within 24 hours.';
    e.target.reset();
  });
});
