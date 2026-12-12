document.addEventListener('DOMContentLoaded', () => {
  // Lenis Smooth Scrolling
  if (typeof Lenis !== 'undefined') {
    const lenis = new Lenis({
      duration: 1.25,
      smoothWheel: true
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    if (typeof ScrollTrigger !== 'undefined') {
      lenis.on('scroll', ScrollTrigger.update);
    }
  }

  // GSAP Logo Intro Reveal -> Site Open
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    const intro = document.getElementById('intro-reveal');
    const tl = gsap.timeline({
      onComplete: () => {
        if (intro) intro.style.display = 'none';
      }
    });

    tl.to('.intro-logo', {
      clipPath: 'inset(0 0% 0 0)',
      opacity: 1,
      y: 0,
      duration: 0.9,
      ease: 'power3.out'
    })
    .to('.intro-line', {
      width: '260px',
      duration: 0.55,
      ease: 'power2.inOut'
    }, '-=0.3')
    .to('.intro-logo-wrap', {
      y: -120,
      opacity: 0,
      duration: 0.7,
      delay: 0.3,
      ease: 'power3.in'
    })
    .to('.intro-reveal', {
      yPercent: -100,
      duration: 0.85,
      ease: 'power4.inOut'
    }, '-=0.45')
    .from('.hero-anim', {
      y: 32,
      opacity: 0,
      duration: 0.8,
      stagger: 0.12,
      ease: 'power3.out'
    }, '-=0.4');

    document.querySelectorAll('.split-section').forEach((section) => {
      const caption = section.querySelector('.caption-zone');
      const img = section.querySelector('.visual-zone img');

      gsap.from(caption, {
        y: 36,
        opacity: 0,
        duration: 0.85,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 75%'
        }
      });

      gsap.to(img, {
        yPercent: 6,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      });
    });
  }

  // Lightbox Inspector
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbTitle = document.getElementById('lb-title');
  const lbDesc = document.getElementById('lb-desc');
  const lbClose = document.getElementById('lb-close');

  document.querySelectorAll('.visual-zone').forEach((zone) => {
    zone.addEventListener('click', () => {
      const section = zone.closest('.split-section');
      const img = zone.querySelector('img');
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lbTitle.textContent = section.querySelector('.item-title').textContent;
      lbDesc.textContent = section.querySelector('.item-caption').textContent;
      lightbox.classList.add('open');
    });
  });

  const closeLightbox = () => lightbox.classList.remove('open');
  lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });
});
