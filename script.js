/* =========================================================
   RHEIN-RUHR BILDUNGSVEREIN e.V. – SCRIPT
   script.js
   ========================================================= */

'use strict';

/* ── Navbar Scroll Effect ── */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  function onScroll() {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load
})();


/* ── Hero Slider ── */
(function initSlider() {
  const slides   = document.querySelectorAll('.slide');
  const dots     = document.querySelectorAll('.dot');
  const prevBtn  = document.getElementById('prevBtn');
  const nextBtn  = document.getElementById('nextBtn');

  if (!slides.length) return;

  let current  = 0;
  let timer    = null;
  const DELAY  = 5500; // ms between auto-advance

  function goTo(index) {
    // Deactivate current
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    dots[current].setAttribute('aria-selected', 'false');

    // Calculate next index (wrap around)
    current = (index + slides.length) % slides.length;

    // Activate new
    slides[current].classList.add('active');
    dots[current].classList.add('active');
    dots[current].setAttribute('aria-selected', 'true');
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  function startTimer() {
    stopTimer();
    timer = setInterval(next, DELAY);
  }

  function stopTimer() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  // Button events
  if (nextBtn) nextBtn.addEventListener('click', () => { next(); startTimer(); });
  if (prevBtn) prevBtn.addEventListener('click', () => { prev(); startTimer(); });

  // Dot events
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { goTo(i); startTimer(); });
  });

  // Touch/swipe support
  let touchStartX = 0;
  const sliderEl = document.querySelector('.hero');
  if (sliderEl) {
    sliderEl.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });

    sliderEl.addEventListener('touchend', (e) => {
      const delta = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(delta) > 50) {
        delta < 0 ? next() : prev();
        startTimer();
      }
    }, { passive: true });
  }

  // Keyboard accessibility
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft')  { prev(); startTimer(); }
    if (e.key === 'ArrowRight') { next(); startTimer(); }
  });

  // Pause on hover
  if (sliderEl) {
    sliderEl.addEventListener('mouseenter', stopTimer);
    sliderEl.addEventListener('mouseleave', startTimer);
  }

  // Start auto-play
  startTimer();
})();


/* ── Mobile Menu ── */
(function initMobileMenu() {
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const body       = document.body;

  if (!hamburger || !mobileMenu) return;

  function openMenu() {
    hamburger.classList.add('open');
    mobileMenu.classList.add('open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    hamburger.setAttribute('aria-expanded', 'true');
    body.style.overflow = 'hidden';
  }

  function closeMenu() {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    hamburger.setAttribute('aria-expanded', 'false');
    body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    hamburger.classList.contains('open') ? closeMenu() : openMenu();
  });

  // Close on link click
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });

  // Close on backdrop click (outside inner div)
  mobileMenu.addEventListener('click', (e) => {
    if (e.target === mobileMenu) closeMenu();
  });
})();


/* ── Animated Counter (Stats Bar) ── */
(function initCounters() {
  const counters = document.querySelectorAll('.stat-num[data-target]');
  if (!counters.length) return;

  const DURATION = 1800; // ms

  function animateCounter(el) {
    const target  = parseInt(el.dataset.target, 10);
    const start   = performance.now();

    function update(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / DURATION, 1);
      // Ease-out cubic
      const eased    = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = target + (el.dataset.suffix || '');
    }
    requestAnimationFrame(update);
  }

  // Use IntersectionObserver to trigger when stats bar enters view
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        counters.forEach(animateCounter);
        observer.disconnect();
      }
    });
  }, { threshold: 0.5 });

  const statsBar = document.querySelector('.stats-bar');
  if (statsBar) observer.observe(statsBar);
})();


/* ── Scroll Reveal ── */
(function initScrollReveal() {
  const revealEls = document.querySelectorAll(
    '.service-card, .location-card, .why-list li, .section-header, .why-text, .why-visual, .cta-inner'
  );

  if (!revealEls.length || !('IntersectionObserver' in window)) return;

  revealEls.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealEls.forEach(el => observer.observe(el));
})();


/* ── Smooth Active Highlight in Navbar ── */
(function initNavHighlight() {
  const links = document.querySelectorAll('.nav-link');
  const path  = window.location.pathname;

  links.forEach(link => {
    const href = link.getAttribute('href');
    if (href && href !== '#' && path.startsWith(href)) {
      link.style.color = 'var(--clr-accent)';
    }
  });
})();


/* ── Stagger Delay on Service Cards ── */
(function initStaggerCards() {
  const cards = document.querySelectorAll('.service-card');
  cards.forEach((card, i) => {
    card.style.transitionDelay = `${i * 60}ms`;
  });

  const locCards = document.querySelectorAll('.location-card');
  locCards.forEach((card, i) => {
    card.style.transitionDelay = `${i * 50}ms`;
  });
})();


/* ── Services Carousel (Auto-sliding) ── */
(function initServicesCarousel() {
  const grid        = document.getElementById('servicesGrid');
  const wrapper     = document.getElementById('servicesCarousel');
  const dotsEl      = document.getElementById('carouselDots');
  const prevBtn     = document.getElementById('servicesPrev');
  const nextBtn     = document.getElementById('servicesNext');
  const progressBar = document.getElementById('carouselProgressBar');

  if (!grid || !wrapper) return;

  const DELAY    = 4000;
  const GAP      = 24;
  let current    = 0;
  let autoTimer  = null;
  let progTimer  = null;
  let progVal    = 0;

  /* ── Helpers ── */
  function colCount() {
    const w = window.innerWidth;
    if (w < 640)  return 1;
    if (w < 1024) return 2;
    return 3;
  }

  function cards() {
    return Array.from(grid.querySelectorAll('.service-card'));
  }

  function totalSteps() {
    return Math.max(1, Math.ceil(cards().length / colCount()));
  }

  /* Card width = wrapper width share */
  function cardWidth() {
    const cols  = colCount();
    const total = wrapper.offsetWidth;            // no getBoundingClientRect needed
    return (total - GAP * (cols - 1)) / cols;
  }

  function stepOffset(index) {
    return index * (cardWidth() + GAP) * colCount();
  }

  /* ── Render ── */
  function applyLayout() {
    const cw = cardWidth();
    cards().forEach(c => {
      c.style.flex    = `0 0 ${cw}px`;
      c.style.minWidth = `${cw}px`;
    });
  }

  function goTo(index) {
    const steps = totalSteps();
    current     = ((index % steps) + steps) % steps;
    grid.style.transform = `translateX(-${stepOffset(current)}px)`;
    updateDots();
    resetProgress();
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  /* ── Dots ── */
  function buildDots() {
    dotsEl.innerHTML = '';
    for (let i = 0; i < totalSteps(); i++) {
      const btn = document.createElement('button');
      btn.className = 'carousel-dot' + (i === current ? ' active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-label', `Seite ${i + 1}`);
      btn.addEventListener('click', () => { goTo(i); startAuto(); });
      dotsEl.appendChild(btn);
    }
  }

  function updateDots() {
    dotsEl.querySelectorAll('.carousel-dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  }

  /* ── Progress bar ── */
  function resetProgress() {
    clearInterval(progTimer);
    progVal = 0;
    if (progressBar) progressBar.style.width = '0%';
  }

  function startProgress() {
    resetProgress();
    const step = (50 / DELAY) * 100;
    progTimer = setInterval(() => {
      progVal = Math.min(progVal + step, 100);
      if (progressBar) progressBar.style.width = progVal + '%';
    }, 50);
  }

  /* ── Auto play ── */
  function stopAuto() {
    clearInterval(autoTimer);
    clearInterval(progTimer);
    autoTimer = null;
  }

  function startAuto() {
    stopAuto();
    startProgress();
    autoTimer = setInterval(() => { next(); startProgress(); }, DELAY);
  }

  /* ── Events ── */
  if (prevBtn) prevBtn.addEventListener('click', () => { prev(); startAuto(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { next(); startAuto(); });

  wrapper.addEventListener('mouseenter', stopAuto);
  wrapper.addEventListener('mouseleave', startAuto);

  let touchX = 0;
  wrapper.addEventListener('touchstart', e => { touchX = e.changedTouches[0].clientX; }, { passive: true });
  wrapper.addEventListener('touchend',   e => {
    const d = e.changedTouches[0].clientX - touchX;
    if (Math.abs(d) > 50) { d < 0 ? next() : prev(); startAuto(); }
  }, { passive: true });

  let resizeT;
  window.addEventListener('resize', () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(() => { applyLayout(); buildDots(); goTo(0); startAuto(); }, 200);
  });

  /* ── Init (after paint so offsetWidth is correct) ── */
  requestAnimationFrame(() => {
    applyLayout();
    buildDots();
    goTo(0);
    startAuto();
  });
})();
