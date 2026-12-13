document.addEventListener('DOMContentLoaded', () => {
  // 0. Light / Dark Theme Toggle
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-label');
  const iconMoon = document.getElementById('theme-icon-moon');
  const iconSun = document.getElementById('theme-icon-sun');

  const applyTheme = (theme) => {
    if (theme === 'dark') {
      root.setAttribute('data-theme', 'dark');
      if (themeLabel) themeLabel.textContent = 'Light';
      if (iconMoon) iconMoon.style.display = 'none';
      if (iconSun) iconSun.style.display = 'block';
    } else {
      root.removeAttribute('data-theme');
      if (themeLabel) themeLabel.textContent = 'Dark';
      if (iconMoon) iconMoon.style.display = 'block';
      if (iconSun) iconSun.style.display = 'none';
    }
    localStorage.setItem('lenco-theme', theme);
  };

  applyTheme(localStorage.getItem('lenco-theme') || 'light');

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  // 0b. Opening Intro: Write Logo Letter-by-Letter -> Grow Big -> Open Site
  const opener = document.getElementById('intro-opener');
  const introStage = document.getElementById('intro-stage');
  const writePaths = Array.from(document.querySelectorAll('.write-path'));
  const introSubText = document.querySelector('.intro-sub-text');

  const playOpeningAnimation = () => {
    if (!opener || !introStage || typeof gsap === 'undefined') {
      if (opener) opener.style.display = 'none';
      return;
    }

    opener.style.display = 'flex';
    opener.style.opacity = '1';
    gsap.set(introStage, { scale: 1, opacity: 1 });
    if (introSubText) gsap.set(introSubText, { opacity: 0, y: 6 });

    writePaths.forEach((p) => {
      const len = p.getTotalLength ? p.getTotalLength() : 400;
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = `${len}`;
    });

    const tl = gsap.timeline({
      onComplete: () => {
        opener.style.display = 'none';
      }
    });

    writePaths.forEach((p, idx) => {
      const dur = idx === 0 ? 0.42 : idx === 5 ? 0.28 : 0.26;
      tl.to(
        p,
        {
          strokeDashoffset: 0,
          duration: dur,
          ease: 'power2.inOut'
        },
        idx === 0 ? '0' : '-=0.1'
      );
    });

    if (introSubText) {
      tl.to(
        introSubText,
        {
          opacity: 1,
          y: 0,
          duration: 0.28,
          ease: 'power2.out'
        },
        '-=0.12'
      );
    }

    // Grow big across the screen & open the site
    tl.to(introStage, {
      scale: 3.4,
      opacity: 0,
      duration: 0.7,
      delay: 0.2,
      ease: 'power3.in'
    }).to(
      opener,
      {
        opacity: 0,
        duration: 0.4,
        ease: 'power2.out'
      },
      '-=0.42'
    );
  };

  playOpeningAnimation();

  // Clicking the header logo replays the writing & grow-open animation
  const brandLockup = document.querySelector('.brand-lockup');
  if (brandLockup) {
    brandLockup.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      playOpeningAnimation();
    });
  }

  // 1. Touch Ripple Micro-interaction
  document.querySelectorAll('.touch-ripple').forEach((el) => {
    el.addEventListener('pointerdown', (e) => {
      const rect = el.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement('span');
      ripple.className = 'ripple-circle';
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
      el.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    });
  });

  // 2. Magnetic Buttons
  document.querySelectorAll('.magnetic-btn').forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - rect.left - rect.width / 2) * 0.18;
      const dy = (e.clientY - rect.top - rect.height / 2) * 0.22;
      btn.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });

  // 3. GSAP Editorial Scroll Choreography
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    gsap.from('.hero-stagger', {
      y: 22,
      opacity: 0,
      duration: 0.7,
      stagger: 0.08,
      ease: 'power3.out'
    });

    // Animated Hero Metric Counters
    document.querySelectorAll('[data-count]').forEach((el) => {
      const target = parseInt(el.dataset.count, 10);
      const obj = { val: 0 };
      gsap.to(obj, {
        val: target,
        duration: 1.1,
        ease: 'power2.out',
        onUpdate: () => {
          el.textContent = String(Math.round(obj.val)).padStart(2, '0');
        }
      });
    });

    // Curtain Clip-Path Image Reveals on Scroll
    document.querySelectorAll('.clip-reveal-wrap').forEach((wrap) => {
      gsap.from(wrap, {
        clipPath: 'inset(12% 0% 0% 0%)',
        opacity: 0,
        y: 20,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: wrap,
          start: 'top 86%'
        }
      });
    });

    // Staggered Capability Cards
    gsap.from('.cap-card', {
      y: 24,
      opacity: 0,
      duration: 0.65,
      stagger: 0.1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.cap-grid',
        start: 'top 84%'
      }
    });
  }

  // 4. Interactive Draggable / Touch Card Stack Deck
  const stackCards = Array.from(document.querySelectorAll('.stack-card'));
  const deckPrev = document.getElementById('deck-prev');
  const deckNext = document.getElementById('deck-next');
  const deckCounter = document.getElementById('deck-counter');
  let activeDeckIdx = 0;

  const renderDeck = () => {
    const total = stackCards.length;
    stackCards.forEach((card, i) => {
      const offset = (i - activeDeckIdx + total) % total;
      if (offset === 0) {
        card.style.transform = 'translate3d(0, 0, 0) scale(1) rotate(0deg)';
        card.style.opacity = '1';
        card.style.zIndex = total;
        card.style.pointerEvents = 'auto';
      } else if (offset <= 3) {
        const y = offset * 12;
        const scale = 1 - offset * 0.045;
        const rot = offset % 2 === 1 ? 1.5 : -1.5;
        card.style.transform = `translate3d(0, ${y}px, ${-offset * 30}px) scale(${scale}) rotate(${rot}deg)`;
        card.style.opacity = String(1 - offset * 0.18);
        card.style.zIndex = total - offset;
        card.style.pointerEvents = 'none';
      } else {
        card.style.transform = 'translate3d(0, 36px, -120px) scale(0.84)';
        card.style.opacity = '0';
        card.style.zIndex = 0;
        card.style.pointerEvents = 'none';
      }
    });
    if (deckCounter) {
      deckCounter.textContent = `${String(activeDeckIdx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    }
  };

  const stepDeck = (dir) => {
    activeDeckIdx = (activeDeckIdx + dir + stackCards.length) % stackCards.length;
    renderDeck();
  };

  if (stackCards.length > 0) {
    renderDeck();
    if (deckPrev) deckPrev.addEventListener('click', () => stepDeck(-1));
    if (deckNext) deckNext.addEventListener('click', () => stepDeck(1));

    const stackEl = document.getElementById('card-stack');
    let startX = 0;
    let dragging = false;

    stackEl.addEventListener('pointerdown', (e) => {
      startX = e.clientX;
      dragging = true;
    });

    window.addEventListener('pointerup', (e) => {
      if (!dragging) return;
      dragging = false;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 45) {
        stepDeck(dx < 0 ? 1 : -1);
      }
    });
  }

  // 5. Category Filter Tabs with Sliding Pill Indicator
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const indicator = document.getElementById('filter-indicator');
  const rows = Array.from(document.querySelectorAll('.showcase-row'));

  const moveIndicator = (btn) => {
    if (!indicator || !btn) return;
    indicator.style.width = `${btn.offsetWidth}px`;
    indicator.style.transform = `translateX(${btn.offsetLeft - 4}px)`;
  };

  const activeBtn = document.querySelector('.filter-btn.active');
  if (activeBtn) moveIndicator(activeBtn);
  window.addEventListener('resize', () => {
    const current = document.querySelector('.filter-btn.active');
    if (current) moveIndicator(current);
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      moveIndicator(btn);

      const filter = btn.dataset.filter;
      rows.forEach((row) => {
        const show = filter === 'all' || row.dataset.category === filter;
        row.classList.toggle('hidden-filter', !show);
      });

      if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
    });
  });

  // 6. Swatch Hex Copy Toast
  const toast = document.getElementById('toast');
  let toastTimer = null;

  document.querySelectorAll('.swatch-card').forEach((card) => {
    card.addEventListener('click', () => {
      const hex = card.dataset.hex;
      if (navigator.clipboard) navigator.clipboard.writeText(hex).catch(() => {});
      toast.textContent = `Copied ${hex}`;
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
    });
  });

  // 7. Lightbox Inspector
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbTitle = document.getElementById('lb-title');
  const lbDesc = document.getElementById('lb-desc');
  const lbClose = document.getElementById('lb-close');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');
  let currentIdx = 0;

  const openLightboxAt = (idx) => {
    currentIdx = (idx + rows.length) % rows.length;
    const row = rows[currentIdx];
    const img = row.querySelector('.row-visual img');
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    if (lbTitle) lbTitle.textContent = '';
    if (lbDesc) lbDesc.textContent = '';
    lightbox.classList.add('open');
  };

  rows.forEach((row, idx) => {
    const visual = row.querySelector('.row-visual');
    const btn = row.querySelector('.btn-inspect');
    if (visual) {
      visual.addEventListener('click', () => openLightboxAt(idx));
      visual.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightboxAt(idx);
        }
      });
    }
    if (btn) btn.addEventListener('click', () => openLightboxAt(idx));
  });

  document.querySelectorAll('[data-open-index]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const idx = parseInt(trigger.dataset.openIndex, 10);
      if (!Number.isNaN(idx)) openLightboxAt(idx);
    });
  });

  const closeLightbox = () => lightbox.classList.remove('open');
  lbClose.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', () => openLightboxAt(currentIdx - 1));
  lbNext.addEventListener('click', () => openLightboxAt(currentIdx + 1));
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') openLightboxAt(currentIdx - 1);
    if (e.key === 'ArrowRight') openLightboxAt(currentIdx + 1);
  });
});
