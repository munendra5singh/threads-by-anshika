/* ==========================================================================
   THREADS BY ANSHIKA — Full-Size Photo Lightbox Modal
   ========================================================================== */

(function (global) {
  'use strict';

  const TBA = (global.TBA = global.TBA || {});

  function initLightbox() {
    const utils = TBA.utils;
    const lightbox = document.getElementById('lightbox');
    const backdrop = document.getElementById('lightbox-backdrop');
    const closeBtn = document.getElementById('lightbox-close');
    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');
    const imgEl = document.getElementById('lightbox-img');
    const titleEl = document.getElementById('lightbox-title');
    const descEl = document.getElementById('lightbox-desc');
    const orderBtn = document.getElementById('lightbox-order-btn');

    if (!lightbox) return;

    let items = [];
    let currentIndex = 0;
    let lastFocused = null;

    const collectItems = () => {
      const triggers = Array.from(document.querySelectorAll('[data-lightbox-src]'));
      const seen = new Set();
      items = [];
      triggers.forEach((btn) => {
        const src = btn.dataset.lightboxSrc;
        if (src && !seen.has(src)) {
          seen.add(src);
          items.push({
            src,
            title: btn.dataset.lightboxTitle || 'Handmade Keepsake',
            desc: btn.dataset.lightboxDesc || '',
            productId: btn.dataset.productId || '',
          });
        }
      });
    };

    const renderSlide = (index) => {
      if (!items.length) return;
      currentIndex = (index + items.length) % items.length;
      const item = items[currentIndex];
      if (imgEl) {
        imgEl.src = item.src;
        imgEl.alt = item.title;
      }
      if (titleEl) titleEl.textContent = item.title;
      if (descEl) descEl.textContent = item.desc;
    };

    const openLightbox = (src) => {
      collectItems();
      if (!items.length) return;
      lastFocused = document.activeElement;
      const foundIndex = items.findIndex((item) => item.src === src);
      renderSlide(foundIndex >= 0 ? foundIndex : 0);
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      utils.lockScroll('lightbox');
      closeBtn?.focus();
    };

    const closeLightbox = () => {
      if (!lightbox.classList.contains('is-open')) return;
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      utils.unlockScroll('lightbox');
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    };

    document.addEventListener('click', (event) => {
      const trigger = event.target.closest('[data-lightbox-src]');
      if (trigger) {
        openLightbox(trigger.dataset.lightboxSrc);
      }
    });

    closeBtn?.addEventListener('click', closeLightbox);
    backdrop?.addEventListener('click', closeLightbox);
    prevBtn?.addEventListener('click', () => renderSlide(currentIndex - 1));
    nextBtn?.addEventListener('click', () => renderSlide(currentIndex + 1));

    orderBtn?.addEventListener('click', () => {
      const currentItem = items[currentIndex];
      closeLightbox();
      if (!currentItem) return;

      const catalog = Array.isArray(global.PRODUCTS_CATALOG)
        ? global.PRODUCTS_CATALOG
        : [];
      const matchedProduct = currentItem.productId
        ? catalog.find((p) => p.id === currentItem.productId)
        : null;

      const styleName = matchedProduct ? matchedProduct.name : currentItem.title;
      const occasion = matchedProduct
        ? matchedProduct.defaultOccasion || matchedProduct.categoryLabel
        : '';

      if (TBA.customOrder?.selectGiftStyle) {
        TBA.customOrder.selectGiftStyle(styleName, occasion);
      } else if (typeof global.selectCustomGiftStyle === 'function') {
        global.selectCustomGiftStyle(styleName, occasion);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (event.key === 'Escape') closeLightbox();
      if (event.key === 'ArrowLeft') renderSlide(currentIndex - 1);
      if (event.key === 'ArrowRight') renderSlide(currentIndex + 1);
    });

    collectItems();

    TBA.lightbox.refresh = collectItems;
  }

  TBA.lightbox = { init: initLightbox };
})(window);
