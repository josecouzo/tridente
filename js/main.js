/* ============================================================
   TRIDENTE EXPERIENCE — main.js
   ============================================================ */

(function () {
  'use strict';

  /* ── Utilities ── */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

  /* ══════════════════════════════════════
     LOADER
  ══════════════════════════════════════ */
  (function initLoader() {
    const loader = $('#loader');
    const fill = $('#loaderFill');
    if (!loader || !fill) return;

    let progress = 0;
    const tick = setInterval(() => {
      progress += Math.random() * 18 + 6;
      fill.style.width = clamp(progress, 0, 92) + '%';
      if (progress >= 92) clearInterval(tick);
    }, 120);

    window.addEventListener('load', () => {
      clearInterval(tick);
      fill.style.width = '100%';
      setTimeout(() => {
        loader.classList.add('is-done');
        document.body.classList.remove('is-loading');
        triggerHeroReveal();
      }, 600);
    });

    // Fallback if load doesn't fire
    setTimeout(() => {
      fill.style.width = '100%';
      loader.classList.add('is-done');
      document.body.classList.remove('is-loading');
      triggerHeroReveal();
    }, 3200);
  })();

  function triggerHeroReveal() {
    $$('.hero .reveal-up, .hero .reveal-fade').forEach((el, i) => {
      setTimeout(() => el.classList.add('is-visible'), i * 130 + 100);
    });
  }

  /* ══════════════════════════════════════
     CUSTOM CURSOR
  ══════════════════════════════════════ */
  (function initCursor() {
    const dot = $('#cursor');
    const ring = $('#cursorRing');
    if (!dot || !ring) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    let mx = 0, my = 0, rx = 0, ry = 0;
    let raf;

    document.addEventListener('mousemove', e => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.left = mx + 'px';
      dot.style.top = my + 'px';
    });

    const animateRing = () => {
      rx = lerp(rx, mx, 0.14);
      ry = lerp(ry, my, 0.14);
      ring.style.left = rx + 'px';
      ring.style.top = ry + 'px';
      raf = requestAnimationFrame(animateRing);
    };
    animateRing();

    const hoverEls = 'a, button, .yacht-card, .acc-item, .exp-nav-item, .hs-dot, .pkg-card';
    $$(hoverEls).forEach(el => {
      el.addEventListener('mouseenter', () => ring.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => ring.classList.remove('is-hover'));
    });

    document.addEventListener('mouseleave', () => {
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      dot.style.opacity = '1';
      ring.style.opacity = '1';
    });
  })();

  /* ══════════════════════════════════════
     SCROLL PROGRESS BAR
  ══════════════════════════════════════ */
  (function initScrollBar() {
    const bar = $('#scrollBar');
    if (!bar) return;
    window.addEventListener('scroll', () => {
      const pct = window.scrollY / (document.body.scrollHeight - window.innerHeight) * 100;
      bar.style.width = clamp(pct, 0, 100) + '%';
    }, { passive: true });
  })();

  /* ══════════════════════════════════════
     NAV
  ══════════════════════════════════════ */
  (function initNav() {
    const nav = $('#nav');
    if (!nav) return;
    const onScroll = () => {
      nav.classList.toggle('is-scrolled', window.scrollY > 60);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  })();

  /* ══════════════════════════════════════
     MOBILE MENU
  ══════════════════════════════════════ */
  (function initMobileMenu() {
    const burger = $('#burger');
    const menu = $('#mobileMenu');
    if (!burger || !menu) return;

    const toggle = () => {
      const open = burger.classList.toggle('is-open');
      menu.classList.toggle('is-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    };

    burger.addEventListener('click', toggle);
    $$('.mobile-menu a', menu).forEach(a => {
      a.addEventListener('click', () => {
        burger.classList.remove('is-open');
        menu.classList.remove('is-open');
        document.body.style.overflow = '';
      });
    });
  })();

  /* ══════════════════════════════════════
     HERO SLIDER — full-screen photo slides
  ══════════════════════════════════════ */
  (function initHeroSlider() {
    const slides = $$('.hero-slide');
    const dots = $$('.hs-dot');
    if (!slides.length) return;

    let current = 0;
    let timer;

    const goTo = (idx) => {
      slides[current].classList.remove('is-active');
      dots[current]?.classList.remove('is-active');
      current = (idx + slides.length) % slides.length;
      slides[current].classList.add('is-active');
      dots[current]?.classList.add('is-active');
    };

    const resetTimer = () => {
      clearInterval(timer);
      timer = setInterval(() => goTo(current + 1), 5500);
    };

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => { goTo(i); resetTimer(); });
    });

    resetTimer();
  })();

  /* ══════════════════════════════════════
     INTERSECTION OBSERVER — reveal
  ══════════════════════════════════════ */
  (function initReveal() {
    const targets = $$('.reveal-up, .reveal-fade, .reveal-clip');
    if (!targets.length) return;

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    targets.forEach(el => {
      if (!el.closest('.hero')) io.observe(el);
    });
  })();

  /* ══════════════════════════════════════
     REVEAL WORD
  ══════════════════════════════════════ */
  (function initRevealWord() {
    const section = $('.reveal-word');
    const text = $('#rwText');
    if (!section || !text) return;

    const wordDesktop = text.dataset.wordDesktop || text.textContent.trim();
    const wordMobile = text.dataset.wordMobile || wordDesktop;
    const mobileQuery = window.matchMedia('(max-width: 1024px)');
    let currentWord = null;

    // A different photo per letter, cycled if the word has more letters
    // than images.
    const letterImages = [
      'imagen/contenido/DJI_0133.jpg',
      'imagen/contenido/DJI_0102.jpg',
      'imagen/contenido/DJI_0191.jpg',
      'imagen/galery/two-wine-glasses-yacht-sunset.jpg',
      'imagen/Services/Gemini_Generated_Image_eamo19eamo19eamo.png',
      'imagen/contenido/DJI_0155.jpg',
      'imagen/galery/big-yacht-with-boats-sea-summer-greece.jpg',
      'imagen/contenido/DJI_0180.jpg'
    ];

    // Build the letter spans for a given word. Shorter word on mobile
    // by design — it also sidesteps overflow on narrow screens.
    const buildWord = (word) => {
      currentWord = word;
      text.setAttribute('aria-label', word.charAt(0) + word.slice(1).toLowerCase());
      text.innerHTML = word.split('').map((letter, i) => {
        const img = letterImages[i % letterImages.length];
        return (
          `<span class="rw-letter" style="--i:${i}">` +
          `<span class="rw-base">${letter}</span>` +
          `<span class="rw-image" style="background-image:url('${img}')">${letter}</span>` +
          `<span class="rw-sweep">${letter}</span>` +
          `</span>`
        );
      }).join('');
    };

    // Scale the word up to fill the available width in a single line,
    // instead of relying on a fixed size that can overflow/wrap.
    const fitText = () => {
      text.style.fontSize = '';
      const available = text.parentElement.clientWidth;
      const natural = text.scrollWidth;
      if (!natural || !available) return;
      const current = parseFloat(getComputedStyle(text).fontSize);
      const fill = mobileQuery.matches ? 0.82 : 0.94;
      const scale = (available * fill) / natural;
      text.style.fontSize = `${Math.min(current * scale, 250)}px`;
    };

    // .rw-image uses the same fixed-attachment background-image as the
    // section itself (see CSS), so every letter is naturally a clear
    // "window" into the exact same viewport-aligned photo — no JS needed
    // to position it.
    const fitAndRefit = () => {
      fitText();
      // A font swap or late layout shift can change scrollWidth after
      // this frame paints — refit once more on the next frame to be safe.
      requestAnimationFrame(fitText);
    };

    const applyWordForViewport = () => {
      const word = mobileQuery.matches ? wordMobile : wordDesktop;
      if (word !== currentWord) buildWord(word);
      fitAndRefit();
    };

    applyWordForViewport();
    window.addEventListener('resize', applyWordForViewport);
    window.addEventListener('load', fitAndRefit);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(fitAndRefit);
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          applyWordForViewport();
          section.classList.add('is-visible');
          io.unobserve(section);
        }
      });
    }, { threshold: 0.3 });

    io.observe(section);
  })();

  /* ══════════════════════════════════════
     COUNTER ANIMATION
  ══════════════════════════════════════ */
  (function initCounters() {
    const counters = $$('.counter');
    if (!counters.length) return;

    const animateCount = (el) => {
      const target = parseInt(el.dataset.target, 10);
      const duration = 1800;
      const start = performance.now();
      const step = (now) => {
        const t = Math.min((now - start) / duration, 1);
        const ease = 1 - Math.pow(1 - t, 4);
        el.textContent = Math.round(ease * target);
        if (t < 1) requestAnimationFrame(step);
        else el.textContent = target;
      };
      requestAnimationFrame(step);
    };

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(c => io.observe(c));
  })();

  /* ══════════════════════════════════════
     EXPERIENCES — Sticky Scroll
  ══════════════════════════════════════ */
  (function initExpSticky() {
    const driver = $('.exp-scroll-driver');
    if (!driver) return;

    const isMobile = () => window.matchMedia('(max-width: 900px)').matches;

    const texts   = $$('.exp-text');
    const photos  = $$('.exp-photo');
    const navBtns = $$('.exp-nav-item');
    const total   = texts.length;
    let current   = -1;

    const setActive = (idx) => {
      if (idx === current) return;
      current = idx;
      texts.forEach((t, i)  => t.classList.toggle('is-active', i === idx));
      photos.forEach((p, i) => p.classList.toggle('is-active', i === idx));
      navBtns.forEach((n, i) => n.classList.toggle('is-active', i === idx));
    };

    const onScroll = () => {
      if (isMobile()) return;
      const rect      = driver.getBoundingClientRect();
      const scrollable = driver.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const progress = clamp(-rect.top / scrollable, 0, 1);
      const idx = Math.min(Math.floor(progress * total), total - 1);
      setActive(idx);
    };

    // Nav button click: scroll to the corresponding position in the driver
    navBtns.forEach((btn, i) => {
      btn.addEventListener('click', () => {
        if (isMobile()) return;
        const rect      = driver.getBoundingClientRect();
        const scrollable = driver.offsetHeight - window.innerHeight;
        const target    = window.scrollY + rect.top + (i / total) * scrollable + 2;
        window.scrollTo({ top: target, behavior: 'smooth' });
      });
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    setActive(0);
  })();

  /* ══════════════════════════════════════
     ACCORDION GALLERY — hover expand + lightbox
     Adapted from 21st.dev ExpandableGallery
  ══════════════════════════════════════ */
  (function initAccordionGallery() {
    const gallery = $('#accGallery');
    const lightbox = $('#lightbox');
    const lbImg = $('#lbImg');
    const lbClose = $('#lbClose');
    const lbBackdrop = $('#lbBackdrop');
    const lbPrev = $('#lbPrev');
    const lbNext = $('#lbNext');
    if (!gallery || !lightbox) return;

    const items = $$('.acc-item', gallery);
    const sources = items.map(item => item.querySelector('img')?.src || '');
    let currentIdx = 0;

    /* ── Lightbox ── */
    const open = (idx) => {
      currentIdx = idx;
      lbImg.src = sources[idx];
      lightbox.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    };
    const close = () => {
      lightbox.classList.remove('is-open');
      document.body.style.overflow = '';
    };
    const showImg = (idx) => {
      currentIdx = (idx + sources.length) % sources.length;
      lbImg.style.opacity = '0';
      setTimeout(() => {
        lbImg.src = sources[currentIdx];
        lbImg.style.opacity = '1';
      }, 200);
    };

    lbClose?.addEventListener('click', close);
    lbBackdrop?.addEventListener('click', close);
    lbPrev?.addEventListener('click', () => showImg(currentIdx - 1));
    lbNext?.addEventListener('click', () => showImg(currentIdx + 1));
    document.addEventListener('keydown', e => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') showImg(currentIdx - 1);
      if (e.key === 'ArrowRight') showImg(currentIdx + 1);
    });

    /* ── Mobile: vertical accordion ── */
    const isMobileView = () => window.matchMedia('(max-width: 640px)').matches;

    if (isMobileView()) {
      const setMobileActive = (idx) => {
        items.forEach((it, i) => it.classList.toggle('is-active', i === idx));
      };
      setMobileActive(0); // first card expanded by default

      items.forEach((item, i) => {
        item.addEventListener('click', () => {
          if (item.classList.contains('is-active')) {
            open(i); // tap again on expanded → open lightbox
          } else {
            setMobileActive(i); // tap collapsed → expand it
          }
        });
      });
      return; // skip desktop hover logic
    }

    /* ── Desktop: hover accordion ── */
    items.forEach(item => {
      item.addEventListener('mouseenter', () => {
        gallery.classList.add('has-hover');
        items.forEach(it => it.classList.remove('is-hovered'));
        item.classList.add('is-hovered');
      });
      item.addEventListener('click', () => open(items.indexOf(item)));
    });
    gallery.addEventListener('mouseleave', () => {
      gallery.classList.remove('has-hover');
      items.forEach(it => it.classList.remove('is-hovered'));
    });
  })();

  /* ══════════════════════════════════════
     TESTIMONIALS SLIDER
  ══════════════════════════════════════ */
  (function initTestimonials() {
    const track = $('#testiTrack');
    const dotsWrap = $('#testiDots');
    const prevBtn = $('#tPrev');
    const nextBtn = $('#tNext');
    if (!track) return;

    const items = $$('.testi', track);
    let current = 0;
    let autoTimer;

    const goTo = (idx) => {
      items[current].classList.remove('active');
      current = (idx + items.length) % items.length;
      items[current].classList.add('active');
      updateDots();
    };

    const buildDots = () => {
      items.forEach((_, i) => {
        const btn = document.createElement('button');
        btn.className = 'testi-dot' + (i === 0 ? ' active' : '');
        btn.setAttribute('aria-label', `Testimonial ${i + 1}`);
        btn.addEventListener('click', () => { goTo(i); resetAuto(); });
        dotsWrap.appendChild(btn);
      });
    };

    const updateDots = () => {
      $$('.testi-dot', dotsWrap).forEach((d, i) => {
        d.classList.toggle('active', i === current);
      });
    };

    const resetAuto = () => {
      clearInterval(autoTimer);
      autoTimer = setInterval(() => goTo(current + 1), 6000);
    };

    prevBtn?.addEventListener('click', () => { goTo(current - 1); resetAuto(); });
    nextBtn?.addEventListener('click', () => { goTo(current + 1); resetAuto(); });

    buildDots();
    resetAuto();
  })();

  /* ══════════════════════════════════════
     FAQ ACCORDION
  ══════════════════════════════════════ */
  (function initFaq() {
    const items = $$('.faq-item');
    if (!items.length) return;

    items.forEach(item => {
      const btn = item.querySelector('.faq-q');
      btn.addEventListener('click', () => {
        const isOpen = item.classList.contains('is-open');
        items.forEach(other => {
          other.classList.remove('is-open');
          other.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
        });
        if (!isOpen) {
          item.classList.add('is-open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
  })();

  /* ══════════════════════════════════════
     SMOOTH NAV LINKS
  ══════════════════════════════════════ */
  (function initSmoothNav() {
    $$('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        const target = $(a.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      });
    });
  })();

  /* ══════════════════════════════════════
     WHATSAPP — fuente única de verdad
  ══════════════════════════════════════ */
  // TODO(cliente): reemplazar por el número real (formato: 52 + 10 dígitos, sin espacios ni +)
  const WHATSAPP_NUMBER = '529981234567';

  function buildWaLink(message) {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  (function initWaLinksSync() {
    const genericMsg = '¡Hola! Quiero información sobre Tridente Experience 🛥️';
    $$('.wa-static-link').forEach(a => {
      a.href = buildWaLink(genericMsg);
    });
  })();

  /* ══════════════════════════════════════
     CONTACT FORM
  ══════════════════════════════════════ */
  (function initForm() {
    const form = $('#contactForm');
    if (!form) return;

    // Keep select labels floating when a value is selected
    const selects = form.querySelectorAll('select');
    selects.forEach(sel => {
      sel.addEventListener('change', () => {
        sel.classList.toggle('has-value', sel.value !== '');
      });
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      const lines = [
        '¡Hola! Quiero cotizar una experiencia con Tridente 🛥️',
        data.name && `Nombre: ${data.name}`,
        data.type && `Tipo: ${data.type}`,
        data.yacht && `Yate: ${data.yacht}`,
        data.date && `Fecha: ${data.date}`,
        data.guests && `Invitadas: ${data.guests}`,
        data.message && `Detalles: ${data.message}`,
      ].filter(Boolean);
      window.open(buildWaLink(lines.join('\n')), '_blank', 'noopener');
    });
  })();

  /* ══════════════════════════════════════
     YACHT CTA — preselect yacht in contact form
  ══════════════════════════════════════ */
  (function initYachtCta() {
    const yachtSelect = $('#fy');
    if (!yachtSelect) return;

    $$('.yacht-cta').forEach(cta => {
      cta.addEventListener('click', () => {
        yachtSelect.value = cta.dataset.yacht;
        yachtSelect.dispatchEvent(new Event('change'));
      });
    });
  })();

  /* ══════════════════════════════════════
     PACKAGE CTA — WhatsApp deep-link per paquete
  ══════════════════════════════════════ */
  (function initPackageCta() {
    $$('.pkg-cta[data-package]').forEach(cta => {
      cta.addEventListener('click', e => {
        e.preventDefault();
        const pkg = cta.dataset.package;
        const msg = `¡Hola! Me interesa el paquete "${pkg}" para mi despedida de soltera. ¿Me pueden dar más info? 🎉`;
        window.open(buildWaLink(msg), '_blank', 'noopener');
      });
    });
  })();

  /* ══════════════════════════════════════
     PARALLAX — stats background
  ══════════════════════════════════════ */
  (function initParallax() {
    const section = $('.stats');
    const img = section?.querySelector('.stats-bg img');
    if (!img) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const update = () => {
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.bottom < 0 || rect.top > vh) return;
      const progress = (vh - rect.top) / (vh + rect.height);
      const shift = (progress - 0.5) * 80;
      img.style.transform = `translateY(${shift}px) scale(1.15)`;
    };

    window.addEventListener('scroll', update, { passive: true });
    update();
  })();

  /* ══════════════════════════════════════
     INK REVEAL — canvas ink-wipe quote background
  ══════════════════════════════════════ */
  (function initInkReveal() {
    const section = $('#inkQuote');
    const canvas = $('#inkCanvas');
    const hint = $('#inkQuote .ink-quote-hint');
    if (!section || !canvas) return;

    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (isTouch && hint) hint.textContent = 'Desliza el dedo para revelar';

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const maskColor = [14, 158, 147]; // --turquoise-deep, matches section background
    const brushSize = 280;
    const lifetime = 900;
    const rStart = 20;
    const rVary = 0.45;
    const stampStep = 16;
    const maxStamps = 260;
    const segments = 36;
    const wobble = [0.14, 0.08, 0.05];
    const gradientInnerRadius = 0.2;
    const gradientStops = [0.95, 0.88, 0];

    let stamps = [];
    let running = false;
    let lastPos = null;
    let dims = { w: 0, h: 0 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = section.getBoundingClientRect();
      dims = { w: rect.width, h: rect.height };
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      canvas.style.width = rect.width + 'px';
      canvas.style.height = rect.height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = `rgb(${maskColor.join(',')})`;
      ctx.fillRect(0, 0, dims.w, dims.h);
    };

    const carveInk = (x, y, r, seed, alpha) => {
      const g = ctx.createRadialGradient(x, y, r * gradientInnerRadius, x, y, r);
      g.addColorStop(0, `rgba(0,0,0,${gradientStops[0] * alpha})`);
      g.addColorStop(0.5, `rgba(0,0,0,${gradientStops[1] * alpha})`);
      g.addColorStop(1, `rgba(0,0,0,${gradientStops[2] * alpha})`);
      ctx.fillStyle = g;
      ctx.beginPath();
      for (let i = 0; i <= segments; i++) {
        const a = (i / segments) * Math.PI * 2;
        const wob = 0.78 +
          wobble[0] * Math.sin(a * 3 + seed) +
          wobble[1] * Math.sin(a * 5 + seed * 2.1) +
          wobble[2] * Math.sin(a * 7 + seed * 0.7);
        const px = x + Math.cos(a) * r * wob;
        const py = y + Math.sin(a) * r * wob;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    };

    const addStamp = (x, y) => {
      if (stamps.length >= maxStamps) stamps.shift();
      stamps.push({
        x, y,
        born: performance.now(),
        seed: Math.random() * Math.PI * 2,
        rmax: brushSize * (1 - rVary + Math.random() * rVary),
      });
    };

    const stampAlong = (x, y) => {
      if (!lastPos) {
        addStamp(x, y);
      } else {
        const dx = x - lastPos.x;
        const dy = y - lastPos.y;
        const dist = Math.hypot(dx, dy);
        const steps = Math.max(1, Math.ceil(dist / stampStep));
        for (let i = 1; i <= steps; i++) {
          addStamp(lastPos.x + (dx * i) / steps, lastPos.y + (dy * i) / steps);
        }
      }
      lastPos = { x, y };
    };

    const loop = () => {
      const now = performance.now();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = `rgb(${maskColor.join(',')})`;
      ctx.fillRect(0, 0, dims.w, dims.h);
      ctx.globalCompositeOperation = 'destination-out';

      for (let i = stamps.length - 1; i >= 0; i--) {
        const t = (now - stamps[i].born) / lifetime;
        if (t >= 1) { stamps.splice(i, 1); continue; }
        const ease = 1 - Math.pow(1 - t, 3);
        const r = rStart + (stamps[i].rmax - rStart) * ease;
        const alpha = 1 - t * t;
        carveInk(stamps[i].x, stamps[i].y, r, stamps[i].seed, alpha);
      }

      if (stamps.length) {
        requestAnimationFrame(loop);
      } else {
        running = false;
      }
    };

    const startLoop = () => {
      if (!running) {
        running = true;
        requestAnimationFrame(loop);
      }
    };

    const getRelativePos = (clientX, clientY) => {
      const rect = section.getBoundingClientRect();
      return { x: clientX - rect.left, y: clientY - rect.top };
    };

    resize();
    window.addEventListener('resize', resize);

    if (isTouch) {
      section.addEventListener('touchstart', (e) => {
        const t = e.touches[0];
        const pos = getRelativePos(t.clientX, t.clientY);
        lastPos = pos;
        stampAlong(pos.x, pos.y);
        startLoop();
      }, { passive: true });
      section.addEventListener('touchmove', (e) => {
        e.preventDefault(); // painting the ink takes priority over page scroll here
        const t = e.touches[0];
        const pos = getRelativePos(t.clientX, t.clientY);
        stampAlong(pos.x, pos.y);
        startLoop();
      }, { passive: false });
      section.addEventListener('touchend', () => { lastPos = null; });
      section.addEventListener('touchcancel', () => { lastPos = null; });
    } else {
      section.addEventListener('mouseenter', (e) => {
        const pos = getRelativePos(e.clientX, e.clientY);
        lastPos = pos;
        stampAlong(pos.x, pos.y);
        startLoop();
      });
      section.addEventListener('mousemove', (e) => {
        const pos = getRelativePos(e.clientX, e.clientY);
        stampAlong(pos.x, pos.y);
        startLoop();
      });
      section.addEventListener('mouseleave', () => {
        lastPos = null;
      });
    }
  })();

})();
