/* ==========================================================================
   THREADS BY ANSHIKA — Scroll-Triggered Entrance Animations
   ========================================================================== */

(function (global) {
  'use strict';

  const TBA = (global.TBA = global.TBA || {});

  function initAnimations() {
    const revealItems = Array.from(document.querySelectorAll('.reveal'));
    if (!revealItems.length) return;

    const prefersReduced =
      global.matchMedia &&
      global.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !('IntersectionObserver' in global)) {
      revealItems.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const revealVisibleInViewport = () => {
      const viewBottom = global.innerHeight + 60;
      revealItems.forEach((el) => {
        if (el.classList.contains('is-visible')) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= viewBottom) {
          el.classList.add('is-visible');
        }
      });
    };

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: '0px 0px 40px 0px' }
    );

    revealItems.forEach((el) => observer.observe(el));
    global.addEventListener('scroll', revealVisibleInViewport, { passive: true });
    global.addEventListener('hashchange', revealVisibleInViewport);
    global.addEventListener('load', revealVisibleInViewport);
    revealVisibleInViewport();
    setTimeout(revealVisibleInViewport, 120);
  }

  TBA.animations = { init: initAnimations };
})(window);
