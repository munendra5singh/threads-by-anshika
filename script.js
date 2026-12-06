/* ==========================================================================
   THREADS BY ANSHIKA — Interactive Boutique Experience
   ========================================================================== */

/**
 * BRAND CONTACT CONFIGURATION
 */
const BRAND_CONFIG = {
  whatsappNumber: '917536808483',
  whatsappDisplay: '+91 7536808483',
  instagramUrl: 'https://www.instagram.com/glam_s_craft_by_anshika_?gwpx=MTNwejdlNW5lZWljcg==',
  instagramDisplay: '@glam_s_craft_by_anshika_',
  email: 'singh2005munendra@gmail.com',
  emailDisplay: 'singh2005munendra@gmail.com',
};

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initBrandContacts();
  initYear();
  initHeaderAndNavigation();
  initMobileDrawer();
  initMobileQuickBar();
  initCustomOrderStudio();
  initSmartShowcase();
  initProductDetailPage();
  initGalleryToggle();
  initGalleryVideo();
  initLightbox();
  initScrollReveals();
});

/* --------------------------------------------------------------------------
   1. Populate Contact Links & Placeholders
   -------------------------------------------------------------------------- */
function initBrandContacts() {
  const defaultMsg = encodeURIComponent(
    "Hi Anshika! I visited Threads by Anshika and would love to enquire about a personalised handmade embroidery gift."
  );

  document.querySelectorAll('[data-whatsapp-link]').forEach((el) => {
    el.setAttribute('href', `https://wa.me/${BRAND_CONFIG.whatsappNumber}?text=${defaultMsg}`);
  });

  const hasVerifiedInstagram = Boolean(BRAND_CONFIG.instagramUrl && BRAND_CONFIG.instagramDisplay);
  document.querySelectorAll('[data-instagram-item]').forEach((el) => {
    el.hidden = !hasVerifiedInstagram;
  });

  if (hasVerifiedInstagram) {
    document.querySelectorAll('[data-instagram-link]').forEach((el) => {
      el.setAttribute('href', BRAND_CONFIG.instagramUrl);
    });
  }

  document.querySelectorAll('[data-email-link]').forEach((el) => {
    el.setAttribute(
      'href',
      `mailto:${BRAND_CONFIG.email}?subject=${encodeURIComponent('Custom Order Enquiry — Threads by Anshika')}`
    );
  });

  const waText = document.getElementById('display-whatsapp');
  const igText = document.getElementById('display-instagram');
  const emText = document.getElementById('display-email');

  if (waText) waText.textContent = BRAND_CONFIG.whatsappDisplay;
  if (igText && hasVerifiedInstagram) igText.textContent = BRAND_CONFIG.instagramDisplay;
  if (emText) {
    const atIndex = BRAND_CONFIG.emailDisplay.indexOf('@');
    if (atIndex > 0) {
      const domainSpan = document.createElement('span');
      domainSpan.style.whiteSpace = 'nowrap';
      domainSpan.textContent = BRAND_CONFIG.emailDisplay.slice(atIndex + 1);
      emText.replaceChildren(
        document.createTextNode(BRAND_CONFIG.emailDisplay.slice(0, atIndex + 1)),
        document.createElement('wbr'),
        domainSpan
      );
    } else {
      emText.textContent = BRAND_CONFIG.emailDisplay;
    }
  }
}

function initYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

/* --------------------------------------------------------------------------
   1b. Light / Dark Boutique Theme Switcher & Persistence
   -------------------------------------------------------------------------- */
function initThemeToggle() {
  const toggleBtn = document.getElementById('theme-toggle');
  const root = document.documentElement;
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  const storageKey = 'tba-theme';
  const mediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  const getSavedTheme = () => {
    try {
      const val = localStorage.getItem(storageKey);
      return val === 'dark' || val === 'light' ? val : null;
    } catch {
      return null;
    }
  };

  const applyTheme = (theme, persist = false) => {
    const normalized = theme === 'dark' ? 'dark' : 'light';
    root.setAttribute('data-theme', normalized);

    if (metaTheme) {
      metaTheme.setAttribute('content', normalized === 'dark' ? '#190F17' : '#FCECEF');
    }

    if (toggleBtn) {
      const nextLabel = normalized === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode';
      toggleBtn.setAttribute('aria-label', nextLabel);
      toggleBtn.setAttribute('aria-pressed', String(normalized === 'dark'));
      toggleBtn.setAttribute('title', nextLabel);
    }

    if (persist) {
      try {
        localStorage.setItem(storageKey, normalized);
      } catch {
        // Ignore storage write restrictions
      }
    }
  };

  const initial = getSavedTheme() || (mediaQuery && mediaQuery.matches ? 'dark' : 'light');
  applyTheme(initial, false);

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark', true);
    });
  }

  if (mediaQuery) {
    const onSystemChange = (event) => {
      if (!getSavedTheme()) {
        applyTheme(event.matches ? 'dark' : 'light', false);
      }
    };
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', onSystemChange);
    } else if (typeof mediaQuery.addListener === 'function') {
      mediaQuery.addListener(onSystemChange);
    }
  }
}

/* --------------------------------------------------------------------------
   2. Sticky Header & Active Section Highlighting
   -------------------------------------------------------------------------- */
function initHeaderAndNavigation() {
  const header = document.getElementById('site-header');
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const mobileNavLinks = Array.from(document.querySelectorAll('.mobile-nav-links a'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const onScroll = () => {
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 18);
    }

    const scrollPos = window.scrollY + 140;
    let activeId = '';

    for (const section of sections) {
      if (section.offsetTop <= scrollPos && section.offsetTop + section.offsetHeight > scrollPos) {
        activeId = `#${section.id}`;
        break;
      }
    }

    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === activeId);
    });

    const mobileActiveId = activeId || '#home';
    mobileNavLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === mobileActiveId);
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* --------------------------------------------------------------------------
   3. Accessible Mobile Navigation Drawer
   -------------------------------------------------------------------------- */
function initMobileDrawer() {
  const toggleBtn = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const closeBtn = document.getElementById('drawer-close');
  const backdrop = document.getElementById('drawer-backdrop');
  const drawerLinks = drawer ? drawer.querySelectorAll('a') : [];

  if (!toggleBtn || !drawer) return;

  const setScrollLocked = (locked) => {
    const overflowVal = locked ? 'hidden' : '';
    document.documentElement.style.overflow = overflowVal;
    document.body.style.overflow = overflowVal;
  };

  const setOpen = (isOpen) => {
    drawer.classList.toggle('is-open', isOpen);
    drawer.setAttribute('aria-hidden', String(!isOpen));
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    setScrollLocked(isOpen);

    if (isOpen && closeBtn) {
      closeBtn.focus();
    } else if (!isOpen) {
      toggleBtn.focus();
    }
  };

  toggleBtn.addEventListener('click', () => setOpen(true));
  if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));
  if (backdrop) backdrop.addEventListener('click', () => setOpen(false));

  drawerLinks.forEach((link) => {
    link.addEventListener('click', () => {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      toggleBtn.setAttribute('aria-expanded', 'false');
      setScrollLocked(false);
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
      setOpen(false);
    }
  });
}

/* --------------------------------------------------------------------------
   3b. Mobile Quick Bar (Scroll to Top + WhatsApp)
   -------------------------------------------------------------------------- */
function initMobileQuickBar() {
  const scrollTopBtn = document.getElementById('scroll-top-btn');
  if (!scrollTopBtn) return;

  const updateScrollState = () => {
    const isScrolled = window.scrollY > 180;
    scrollTopBtn.classList.toggle('is-visible', isScrolled);
    scrollTopBtn.setAttribute('aria-hidden', String(!isScrolled));
    scrollTopBtn.tabIndex = isScrolled ? 0 : -1;
  };

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('scroll', updateScrollState, { passive: true });
  updateScrollState();
}

/* --------------------------------------------------------------------------
   4. Smart Scrollable Product Showcase (Category Filter + Show More / Less)
   -------------------------------------------------------------------------- */
function initSmartShowcase() {
  const catalog = Array.isArray(window.PRODUCTS_CATALOG || PRODUCTS_CATALOG)
    ? [...PRODUCTS_CATALOG].sort((a, b) => (a.order || 999) - (b.order || 999))
    : [];
  const grid = document.getElementById('product-grid');
  const scrollArea = document.getElementById('showcase-scroll-area');
  const filterButtons = Array.from(document.querySelectorAll('#category-tabs .filter-chip'));
  const countEl = document.getElementById('showcase-count');
  const scrollHint = document.getElementById('showcase-scroll-hint');
  const bottomFade = document.getElementById('showcase-bottom-fade');
  const toggleWrap = document.getElementById('showcase-toggle-wrap');
  const toggleBtn = document.getElementById('showcase-toggle-btn');
  const toggleLabel = toggleBtn ? toggleBtn.querySelector('.toggle-label') : null;
  const giftStyleSelect = document.getElementById('gift-style');

  if (!grid || !catalog.length) return;

  // Append any additional PRODUCTS_CATALOG titles cleanly before "Other"
  if (giftStyleSelect) {
    const existingValues = new Set(Array.from(giftStyleSelect.options).map((o) => o.value));
    const otherOpt = giftStyleSelect.querySelector('option[value="Other"]');
    catalog.forEach((product) => {
      if (!existingValues.has(product.name)) {
        const opt = document.createElement('option');
        opt.value = product.name;
        opt.textContent = product.name;
        if (otherOpt) {
          giftStyleSelect.insertBefore(opt, otherOpt);
        } else {
          giftStyleSelect.appendChild(opt);
        }
      }
    });
    giftStyleSelect.dispatchEvent(new Event('change'));
  }

  const PAGE_SIZE = 4;
  let activeCategory = 'all';
  const visibleLimitByCategory = {};

  const getCategoryItems = (category) =>
    category === 'all' ? catalog : catalog.filter((item) => item.category === category);

  const updateScrollIndicators = () => {
    if (!scrollArea) return;
    const canScroll = scrollArea.scrollHeight > scrollArea.clientHeight + 8;
    const nearBottom =
      scrollArea.scrollTop + scrollArea.clientHeight >= scrollArea.scrollHeight - 16;

    if (bottomFade) {
      bottomFade.classList.toggle('is-hidden', !canScroll || nearBottom);
    }
    if (scrollHint) {
      scrollHint.classList.toggle('is-hidden', !canScroll || nearBottom);
    }
  };

  const createProductCard = (product, animate = false) => {
    const card = document.createElement('article');
    card.className = `product-card${animate ? ' is-expanding' : ''}`;
    card.dataset.productId = product.id;
    card.dataset.category = product.category;
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `View details for ${product.name}`);

    card.innerHTML = `
      <div class="product-media">
        <img
          src="${product.image}"
          alt="${escapeHtml(product.name)}"
          loading="lazy">
        <span class="category-badge">${escapeHtml(product.categoryLabel)}</span>
      </div>
      <div class="product-body">
        <h3>${escapeHtml(product.name)}</h3>
        <p>${escapeHtml(product.shortDescription)}</p>
        <div class="product-footer">
          <button class="btn btn-card view-detail-btn" type="button">
            <span>View Details</span>
            <span aria-hidden="true">&#8594;</span>
          </button>
        </div>
      </div>
    `;

    const handleOpen = (event) => {
      event.stopPropagation();
      if (typeof window.openProductDetail === 'function') {
        window.openProductDetail(product.id, card);
      }
    };

    card.addEventListener('click', handleOpen);
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        handleOpen(event);
      }
    });

    return card;
  };

  const renderShowcase = (newlyAddedStartIndex = -1) => {
    const items = getCategoryItems(activeCategory);
    if (!(activeCategory in visibleLimitByCategory)) {
      visibleLimitByCategory[activeCategory] = PAGE_SIZE;
    }

    const currentLimit = visibleLimitByCategory[activeCategory];
    const visibleItems = items.slice(0, currentLimit);

    grid.innerHTML = '';
    visibleItems.forEach((product, idx) => {
      const shouldAnimate = newlyAddedStartIndex >= 0 && idx >= newlyAddedStartIndex;
      grid.appendChild(createProductCard(product, shouldAnimate));
    });

    if (countEl) {
      const catLabel =
        activeCategory === 'all'
          ? 'creations'
          : (items[0]?.categoryLabel || 'creations').toLowerCase();
      countEl.textContent = `Showing ${visibleItems.length} of ${items.length} ${catLabel}`;
    }

    const hasMoreThanInitial = items.length > PAGE_SIZE;
    const allShown = visibleItems.length >= items.length;

    if (toggleWrap && toggleBtn && toggleLabel) {
      toggleWrap.classList.toggle('is-hidden', !hasMoreThanInitial);
      toggleBtn.setAttribute('aria-expanded', String(allShown));
      toggleLabel.textContent = allShown ? 'Show Less' : 'Show More';
    }

    requestAnimationFrame(updateScrollIndicators);
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextCategory = btn.dataset.filter || 'all';
      if (nextCategory === activeCategory) return;

      activeCategory = nextCategory;
      if (!(activeCategory in visibleLimitByCategory)) {
        visibleLimitByCategory[activeCategory] = PAGE_SIZE;
      }

      filterButtons.forEach((b) => {
        const isCurrent = b === btn;
        b.classList.toggle('is-active', isCurrent);
        b.setAttribute('aria-selected', String(isCurrent));
      });

      if (scrollArea) {
        scrollArea.scrollTo({ top: 0, behavior: 'smooth' });
      }
      renderShowcase(0);
    });
  });

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const items = getCategoryItems(activeCategory);
      const currentLimit = visibleLimitByCategory[activeCategory] || PAGE_SIZE;

      if (currentLimit >= items.length) {
        visibleLimitByCategory[activeCategory] = PAGE_SIZE;
        renderShowcase(-1);
        if (scrollArea) {
          scrollArea.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } else {
        const prevLimit = currentLimit;
        visibleLimitByCategory[activeCategory] = Math.min(currentLimit + PAGE_SIZE, items.length);
        renderShowcase(prevLimit);
      }
    });
  }

  if (scrollArea) {
    scrollArea.addEventListener('scroll', updateScrollIndicators, { passive: true });
    window.addEventListener('resize', updateScrollIndicators, { passive: true });
  }

  renderShowcase(-1);
}

/* --------------------------------------------------------------------------
   4a. Dynamic Product Detail Popup Modal (#product/<id>)
   -------------------------------------------------------------------------- */
function initProductDetailPage() {
  const detailView = document.getElementById('product-detail-view');
  const backdrop = document.getElementById('detail-backdrop');
  const closeBtn = document.getElementById('detail-close-btn');
  const prevImgBtn = document.getElementById('detail-prev-img');
  const nextImgBtn = document.getElementById('detail-next-img');
  const dotsWrap = document.getElementById('detail-photo-dots');
  const mainImg = document.getElementById('detail-main-img');
  const categoryPill = document.getElementById('detail-category');
  const titleEl = document.getElementById('detail-title');
  const fullDescEl = document.getElementById('detail-full-desc');
  const persNameEl = document.getElementById('detail-pers-name');
  const persDateEl = document.getElementById('detail-pers-date');
  const persMsgEl = document.getElementById('detail-pers-message');
  const persDesignEl = document.getElementById('detail-pers-design');
  const customOrderBtn = document.getElementById('detail-custom-order-btn');
  const whatsappBtn = document.getElementById('detail-whatsapp-btn');

  if (!detailView || !Array.isArray(PRODUCTS_CATALOG)) return;

  let activeProduct = null;
  let activeImages = [];
  let activeImageIndex = 0;
  let lastTriggerEl = null;

  const renderPhotoSlide = (index) => {
    if (!activeImages.length) return;
    activeImageIndex = (index + activeImages.length) % activeImages.length;

    if (mainImg) {
      mainImg.src = activeImages[activeImageIndex];
      mainImg.alt = `${activeProduct?.name || 'Handmade keepsake'} — photo ${activeImageIndex + 1}`;
    }

    const hasMultiple = activeImages.length > 1;
    prevImgBtn?.classList.toggle('is-hidden', !hasMultiple);
    nextImgBtn?.classList.toggle('is-hidden', !hasMultiple);

    if (dotsWrap) {
      dotsWrap.innerHTML = '';
      if (hasMultiple) {
        activeImages.forEach((_, idx) => {
          const dot = document.createElement('span');
          dot.className = `detail-dot${idx === activeImageIndex ? ' is-active' : ''}`;
          dotsWrap.appendChild(dot);
        });
      }
    }
  };

  const openProductDetail = (productId, triggerEl = null, updateHash = true) => {
    const product = PRODUCTS_CATALOG.find((p) => p.id === productId);
    if (!product) return;

    activeProduct = product;
    lastTriggerEl = triggerEl || document.activeElement;
    activeImages = [product.image, ...(product.additionalImages || [])].filter(
      (src, idx, arr) => src && arr.indexOf(src) === idx
    );

    if (categoryPill) categoryPill.textContent = product.categoryLabel;
    if (titleEl) titleEl.textContent = product.name;
    if (fullDescEl) fullDescEl.textContent = product.fullDescription;

    const cust = product.customisation || {};
    if (persNameEl) persNameEl.textContent = cust.nameCustomisation || 'Custom names stitched to order.';
    if (persDateEl) persDateEl.textContent = cust.specialDates || 'Special date or year included.';
    if (persMsgEl) persMsgEl.textContent = cust.personalMessages || 'Add your heartfelt note or quote.';
    if (persDesignEl) {
      const photoNote = cust.photographRequirements || '';
      const designNote = cust.designPreferences || '';
      persDesignEl.textContent = [photoNote, designNote].filter(Boolean).join(' • ');
    }

    if (whatsappBtn) {
      const waMessage = encodeURIComponent(
        `Hi Anshika! I viewed "${product.name}" (${product.categoryLabel}) on Threads by Anshika and would love to request a similar keepsake.`
      );
      whatsappBtn.setAttribute('href', `https://wa.me/${BRAND_CONFIG.whatsappNumber}?text=${waMessage}`);
    }

    renderPhotoSlide(0);

    const scrollWrap = detailView.querySelector('.detail-modal-scroll');
    if (scrollWrap) scrollWrap.scrollTop = 0;

    detailView.classList.add('is-open');
    detailView.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    if (updateHash && window.location.hash !== `#product/${product.id}`) {
      history.replaceState(null, '', `#product/${product.id}`);
    }

    closeBtn?.focus();
  };

  const closeProductDetail = (clearHash = true) => {
    if (!detailView.classList.contains('is-open')) return;
    detailView.classList.remove('is-open');
    detailView.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    if (clearHash && window.location.hash.startsWith('#product/')) {
      history.replaceState(null, '', '#creations');
    }

    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  };

  window.openProductDetail = openProductDetail;

  closeBtn?.addEventListener('click', () => closeProductDetail(true));
  backdrop?.addEventListener('click', () => closeProductDetail(true));
  prevImgBtn?.addEventListener('click', () => renderPhotoSlide(activeImageIndex - 1));
  nextImgBtn?.addEventListener('click', () => renderPhotoSlide(activeImageIndex + 1));

  customOrderBtn?.addEventListener('click', () => {
    const product = activeProduct;
    closeProductDetail(false);
    history.replaceState(null, '', '#custom-studio');
    if (product && typeof window.selectCustomGiftStyle === 'function') {
      window.selectCustomGiftStyle(product.name, product.categoryLabel);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (!detailView.classList.contains('is-open')) return;
    if (event.key === 'Escape') closeProductDetail(true);
    if (event.key === 'ArrowLeft') renderPhotoSlide(activeImageIndex - 1);
    if (event.key === 'ArrowRight') renderPhotoSlide(activeImageIndex + 1);
  });

  const checkHashRoute = () => {
    const hash = window.location.hash || '';
    if (hash.startsWith('#product/')) {
      const id = decodeURIComponent(hash.replace('#product/', ''));
      openProductDetail(id, null, false);
    } else if (detailView.classList.contains('is-open')) {
      closeProductDetail(false);
    }
  };

  window.addEventListener('hashchange', checkHashRoute);
  checkHashRoute();
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* --------------------------------------------------------------------------
   4b. The Keepsake Gallery — Show More / Show Less Toggle
   -------------------------------------------------------------------------- */
function initGalleryToggle() {
  const tiles = Array.from(document.querySelectorAll('#gallery-mosaic .gallery-tile'));
  const toggleWrap = document.getElementById('gallery-toggle-wrap');
  const toggleBtn = document.getElementById('gallery-toggle-btn');
  const toggleLabel = toggleBtn ? toggleBtn.querySelector('.toggle-label') : null;

  if (!tiles.length || !toggleWrap || !toggleBtn || !toggleLabel) return;

  let isExpanded = false;

  const getInitialLimit = () => (window.innerWidth >= 960 ? 6 : 4);

  const renderGallery = (animateNewlyShown = false) => {
    const limit = getInitialLimit();
    const hasMore = tiles.length > limit;

    tiles.forEach((tile, index) => {
      const shouldCollapse = !isExpanded && index >= limit;
      const wasCollapsed = tile.classList.contains('is-collapsed');

      tile.classList.toggle('is-collapsed', shouldCollapse);

      if (!shouldCollapse) {
        tile.classList.add('is-visible');
        if (animateNewlyShown && wasCollapsed) {
          tile.classList.remove('is-expanding');
          void tile.offsetWidth;
          tile.classList.add('is-expanding');
        }
      } else {
        tile.classList.remove('is-expanding');
      }
    });

    toggleWrap.classList.toggle('is-hidden', !hasMore);
    toggleBtn.setAttribute('aria-expanded', String(isExpanded));
    toggleLabel.textContent = isExpanded ? 'Show Less' : 'Show More';
  };

  toggleBtn.addEventListener('click', () => {
    const wasExpanded = isExpanded;
    isExpanded = !isExpanded;
    renderGallery(!wasExpanded);

    if (wasExpanded) {
      const gallerySection = document.getElementById('gallery');
      if (gallerySection) {
        const rect = gallerySection.getBoundingClientRect();
        if (rect.top < -120) {
          gallerySection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    }
  });

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => renderGallery(false), 120);
  });

  renderGallery(false);
}

/* --------------------------------------------------------------------------
   5. 3-Step Custom Gift Customizer, Validation & WhatsApp/Email Integration
   -------------------------------------------------------------------------- */
function initCustomOrderStudio() {
  const form = document.getElementById('enquiry-form');
  const giftStyleInput = document.getElementById('gift-style');
  const occasionInput = document.getElementById('occasion');
  const namesInput = document.getElementById('recipient-names');
  const dateInput = document.getElementById('special-date');
  const messageInput = document.getElementById('custom-message');
  const paletteInput = document.getElementById('palette-choice');
  const extraDetailsInput = document.getElementById('additional-custom-details');
  const customerNameInput = document.getElementById('customer-name');
  const customerWaInput = document.getElementById('customer-whatsapp');
  const customerEmailInput = document.getElementById('customer-email');
  const instructionsInput = document.getElementById('additional-instructions');

  const steps = Array.from(document.querySelectorAll('.wizard-step'));
  const progressBtns = Array.from(document.querySelectorAll('#wizard-progress .progress-step'));
  const feedbackEl = document.getElementById('enquiry-feedback');
  const whatsappBtn = document.getElementById('send-whatsapp-btn');
  const emailBtn = document.getElementById('send-email-btn');

  // Step 4 Review Summary Elements
  const summaryStyle = document.getElementById('summary-gift-style');
  const summaryOccasion = document.getElementById('summary-occasion');
  const summaryNames = document.getElementById('summary-names');
  const summaryDate = document.getElementById('summary-date');
  const summaryMessage = document.getElementById('summary-message');
  const summaryColours = document.getElementById('summary-colours');
  const summaryCustomDetails = document.getElementById('summary-custom-details');
  const summaryCustomerName = document.getElementById('summary-customer-name');
  const summaryCustomerWhatsapp = document.getElementById('summary-customer-whatsapp');
  const summaryCustomerEmail = document.getElementById('summary-customer-email');
  const summaryInstructions = document.getElementById('summary-instructions');

  if (!form || !giftStyleInput || !steps.length) return;

  let currentStep = 1;
  let isSubmitting = false;

  const setFieldError = (inputEl, errorId, message) => {
    const fieldWrap = inputEl ? inputEl.closest('.form-field') : null;
    const errorEl = document.getElementById(errorId);
    if (fieldWrap) fieldWrap.classList.toggle('has-error', Boolean(message));
    if (errorEl) errorEl.textContent = message || '';
  };

  const clearFieldError = (inputEl) => {
    const fieldWrap = inputEl ? inputEl.closest('.form-field') : null;
    if (!fieldWrap) return;
    fieldWrap.classList.remove('has-error');
    const err = fieldWrap.querySelector('.field-error');
    if (err) err.textContent = '';
  };

  const validateStep = (stepNumber) => {
    let valid = true;

    if (stepNumber === 1) {
      if (!giftStyleInput.value.trim()) {
        setFieldError(giftStyleInput, 'err-gift-style', 'Please choose your preferred handmade gift style.');
        valid = false;
      } else {
        setFieldError(giftStyleInput, 'err-gift-style', '');
      }

      if (!occasionInput?.value.trim()) {
        setFieldError(occasionInput, 'err-occasion', 'Please select the occasion for this keepsake.');
        valid = false;
      } else {
        setFieldError(occasionInput, 'err-occasion', '');
      }
    }

    if (stepNumber === 2) {
      if (!namesInput?.value.trim()) {
        setFieldError(namesInput, 'err-recipient-names', 'Please enter the name(s) you would like stitched.');
        valid = false;
      } else {
        setFieldError(namesInput, 'err-recipient-names', '');
      }
    }

    if (stepNumber === 3) {
      if (!customerNameInput?.value.trim()) {
        setFieldError(customerNameInput, 'err-customer-name', 'Please enter your name so Anshika knows who to address.');
        valid = false;
      } else {
        setFieldError(customerNameInput, 'err-customer-name', '');
      }

      const rawPhone = (customerWaInput?.value || '').replace(/\D/g, '');
      if (rawPhone.length < 10) {
        setFieldError(customerWaInput, 'err-customer-whatsapp', 'Please enter a valid 10-digit WhatsApp number.');
        valid = false;
      } else {
        setFieldError(customerWaInput, 'err-customer-whatsapp', '');
      }

      const emailVal = customerEmailInput?.value.trim() || '';
      if (emailVal && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        setFieldError(customerEmailInput, 'err-customer-email', 'Please enter a valid email address or leave this field blank.');
        valid = false;
      } else {
        setFieldError(customerEmailInput, 'err-customer-email', '');
      }
    }

    return valid;
  };

  const goToStep = (targetStep, focusTargetId = null) => {
    currentStep = Math.max(1, Math.min(4, targetStep));

    if (currentStep === 4) {
      updateSummary();
    }

    steps.forEach((stepEl) => {
      const stepNum = Number(stepEl.dataset.step);
      const isCurrent = stepNum === currentStep;
      stepEl.hidden = !isCurrent;
      stepEl.classList.toggle('is-active', isCurrent);
    });

    progressBtns.forEach((btn) => {
      const stepNum = Number(btn.dataset.stepTarget);
      const circle = btn.querySelector('.step-circle');
      const isCurrent = stepNum === currentStep;
      const isCompleted = stepNum < currentStep;

      btn.classList.toggle('is-active', isCurrent);
      btn.classList.toggle('is-completed', isCompleted);
      if (isCurrent) {
        btn.setAttribute('aria-current', 'step');
      } else {
        btn.removeAttribute('aria-current');
      }

      if (circle) {
        circle.textContent = isCompleted ? '✓' : String(stepNum);
      }
    });

    if (typeof focusTargetId === 'string' && focusTargetId) {
      document.getElementById(focusTargetId)?.focus({ preventScroll: true });
    } else if (focusTargetId === true) {
      const activeStepEl = steps.find((s) => Number(s.dataset.step) === currentStep);
      const firstInput = activeStepEl?.querySelector('input, select, textarea');
      firstInput?.focus({ preventScroll: true });
    }
  };

  const setSummaryText = (el, value, fallbackText) => {
    if (!el) return;
    const clean = (value || '').trim();
    el.textContent = clean || fallbackText;
    el.classList.toggle('is-empty', !clean);
  };

  const updateSummary = () => {
    setSummaryText(summaryStyle, giftStyleInput.value, 'Not selected');
    setSummaryText(summaryOccasion, occasionInput?.value, 'Not selected');
    setSummaryText(summaryNames, namesInput?.value, 'Not provided');
    setSummaryText(summaryDate, dateInput?.value, 'Not specified');
    setSummaryText(summaryMessage, messageInput?.value, 'Not specified');
    setSummaryText(summaryColours, paletteInput?.value, 'Blush Pink & Deep Rose');
    setSummaryText(summaryCustomDetails, extraDetailsInput?.value, 'Not specified');
    setSummaryText(summaryCustomerName, customerNameInput?.value, 'Not provided');
    setSummaryText(summaryCustomerWhatsapp, customerWaInput?.value, 'Not provided');
    setSummaryText(summaryCustomerEmail, customerEmailInput?.value, 'Not provided');
    setSummaryText(summaryInstructions, instructionsInput?.value, 'None');
  };

  // Live update & error clearing on every field
  form.querySelectorAll('input, select, textarea').forEach((field) => {
    field.addEventListener('input', () => {
      clearFieldError(field);
      updateSummary();
    });
    field.addEventListener('change', () => {
      clearFieldError(field);
      updateSummary();
    });
  });

  // Next / Back buttons
  form.querySelectorAll('.wizard-next-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!validateStep(currentStep)) return;
      const next = Number(btn.dataset.nextStep || currentStep + 1);
      goToStep(next, true);
    });
  });

  form.querySelectorAll('.wizard-back-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prev = Number(btn.dataset.prevStep || currentStep - 1);
      goToStep(prev, false);
    });
  });

  // Progress indicator click navigation (allow jumping back or validated forward)
  progressBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = Number(btn.dataset.stepTarget);
      if (target < currentStep) {
        goToStep(target, false);
      } else if (target > currentStep) {
        for (let s = currentStep; s < target; s++) {
          if (!validateStep(s)) {
            goToStep(s, true);
            return;
          }
        }
        goToStep(target, true);
      }
    });
  });

  // Summary Edit links jump to relevant step & focus the target input
  document.querySelectorAll('.summary-edit-link[data-jump-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = Number(btn.dataset.jumpStep);
      const focusId = btn.dataset.focusId || true;
      goToStep(target, focusId);
      document.getElementById('custom-studio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  const buildEnquiryText = () => {
    const extraCustom = extraDetailsInput?.value.trim() || '';
    const extraInstr = instructionsInput?.value.trim() || '';
    const combinedAdditional = [extraCustom, extraInstr ? `Instructions: ${extraInstr}` : '']
      .filter(Boolean)
      .join(' | ');

    const lines = [
      'Hello Threads by Anshika!',
      '',
      'I would like to enquire about a customized handmade keepsake.',
      '',
      `Gift Style: ${giftStyleInput.value.trim() || 'Custom Handmade Gift'}`,
      `Occasion: ${occasionInput?.value.trim() || 'Not specified'}`,
      `Name(s) to Stitch: ${namesInput?.value.trim() || 'Not specified'}`,
      `Special Date: ${dateInput?.value.trim() || 'Not specified'}`,
      `Special Message: ${messageInput?.value.trim() || 'Not specified'}`,
      `Preferred Colours: ${paletteInput?.value.trim() || 'Blush Pink & Deep Rose'}`,
      `Additional Details: ${combinedAdditional || 'None'}`,
      '',
      `Customer Name: ${customerNameInput?.value.trim() || ''}`,
      `WhatsApp Number: ${customerWaInput?.value.trim() || ''}`,
      `Email: ${customerEmailInput?.value.trim() || 'Not provided'}`,
      '',
      'Please share the details and pricing. Thank you!',
    ];
    return lines.join('\n');
  };

  const showStatusMessage = (text) => {
    if (!feedbackEl) return;
    feedbackEl.textContent = text;
    feedbackEl.hidden = false;
  };

  const validateAllSteps = () => {
    for (let s = 1; s <= 3; s++) {
      if (!validateStep(s)) {
        goToStep(s, true);
        return false;
      }
    }
    return true;
  };

  if (whatsappBtn) {
    whatsappBtn.addEventListener('click', () => {
      if (isSubmitting) return;
      if (!validateAllSteps()) return;

      isSubmitting = true;
      whatsappBtn.disabled = true;

      const text = encodeURIComponent(buildEnquiryText());
      const url = `https://wa.me/${BRAND_CONFIG.whatsappNumber}?text=${text}`;
      window.open(url, '_blank', 'noopener,noreferrer');

      showStatusMessage(
        'Your dream keepsake enquiry is ready in WhatsApp! Simply review and tap Send in WhatsApp to share it with Threads by Anshika.'
      );

      setTimeout(() => {
        isSubmitting = false;
        whatsappBtn.disabled = false;
      }, 1500);
    });
  }

  if (emailBtn) {
    emailBtn.addEventListener('click', () => {
      if (isSubmitting) return;
      if (!validateAllSteps()) return;

      isSubmitting = true;
      const subject = encodeURIComponent('Custom Keepsake Enquiry – Threads by Anshika');
      const body = encodeURIComponent(buildEnquiryText());
      window.location.href = `mailto:${BRAND_CONFIG.email}?subject=${subject}&body=${body}`;

      showStatusMessage(
        `Your email app has been opened with your keepsake enquiry addressed to ${BRAND_CONFIG.email}.`
      );

      setTimeout(() => {
        isSubmitting = false;
      }, 1500);
    });
  }

  // Allow product cards / detail popup to prefill Step 1 & jump straight to the customizer
  window.selectCustomGiftStyle = (style, occasion) => {
    if (style) {
      const matchingOption = Array.from(giftStyleInput.options).find(
        (opt) => opt.value.toLowerCase() === style.toLowerCase()
      );
      giftStyleInput.value = matchingOption ? matchingOption.value : 'Custom Handmade Gift';
      clearFieldError(giftStyleInput);
    }

    if (occasion && occasionInput) {
      const occMatch = Array.from(occasionInput.options).find((opt) =>
        occasion.toLowerCase().includes(opt.value.toLowerCase()) && opt.value !== ''
      );
      occasionInput.value = occMatch ? occMatch.value : 'Other';
      clearFieldError(occasionInput);
    }

    updateSummary();
    goToStep(1, false);

    const studio = document.getElementById('custom-studio');
    if (studio) {
      studio.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  updateSummary();
  goToStep(1, false);
}

/* --------------------------------------------------------------------------
   5b. Featured Keepsake Gallery Video Lightbox (Lazy-Loaded)
   -------------------------------------------------------------------------- */
function initGalleryVideo() {
  const modal = document.getElementById('video-lightbox');
  const backdrop = document.getElementById('video-lightbox-backdrop');
  const closeBtn = document.getElementById('video-lightbox-close');
  const video = document.getElementById('gallery-video-player');
  const triggers = Array.from(document.querySelectorAll('[data-video-trigger]'));

  if (!modal || !video || !triggers.length) return;

  let lastFocused = null;
  let videoLoaded = false;

  const ensureVideoLoaded = () => {
    if (videoLoaded) return;
    const src = video.getAttribute('data-video-src');
    if (src) {
      video.src = src;
      video.load();
      videoLoaded = true;
    }
  };

  const openVideoModal = () => {
    lastFocused = document.activeElement;
    ensureVideoLoaded();
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    closeBtn?.focus();

    const playAttempt = video.play();
    if (playAttempt && typeof playAttempt.catch === 'function') {
      playAttempt.catch(() => {
        // Native controls remain available if browser pauses playback
      });
    }
  };

  const closeVideoModal = () => {
    video.pause();
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  };

  triggers.forEach((btn) => {
    btn.addEventListener('click', openVideoModal);
  });

  closeBtn?.addEventListener('click', closeVideoModal);
  backdrop?.addEventListener('click', closeVideoModal);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal.classList.contains('is-open')) {
      closeVideoModal();
    }
  });
}

/* --------------------------------------------------------------------------
   6. Full-Size Photo Lightbox
   -------------------------------------------------------------------------- */
function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const backdrop = document.getElementById('lightbox-backdrop');
  const closeBtn = document.getElementById('lightbox-close');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');
  const imgEl = document.getElementById('lightbox-img');
  const titleEl = document.getElementById('lightbox-title');
  const descEl = document.getElementById('lightbox-desc');
  const orderBtn = document.getElementById('lightbox-order-btn');

  const triggers = Array.from(document.querySelectorAll('[data-lightbox-src]'));
  if (!lightbox || !triggers.length) return;

  // Deduplicate by image src for clean prev/next gallery cycling
  const items = [];
  const seen = new Set();
  triggers.forEach((btn) => {
    const src = btn.dataset.lightboxSrc;
    if (!seen.has(src)) {
      seen.add(src);
      items.push({
        src,
        title: btn.dataset.lightboxTitle || 'Handmade Keepsake',
        desc: btn.dataset.lightboxDesc || '',
      });
    }
  });

  let currentIndex = 0;
  let lastFocused = null;

  const renderSlide = (index) => {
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
    lastFocused = document.activeElement;
    const foundIndex = items.findIndex((item) => item.src === src);
    renderSlide(foundIndex >= 0 ? foundIndex : 0);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeBtn?.focus();
  };

  const closeLightbox = () => {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  };

  triggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      openLightbox(btn.dataset.lightboxSrc);
    });
  });

  closeBtn?.addEventListener('click', closeLightbox);
  backdrop?.addEventListener('click', closeLightbox);
  prevBtn?.addEventListener('click', () => renderSlide(currentIndex - 1));
  nextBtn?.addEventListener('click', () => renderSlide(currentIndex + 1));

  orderBtn?.addEventListener('click', () => {
    const currentItem = items[currentIndex];
    closeLightbox();
    if (typeof window.selectCustomGiftStyle === 'function') {
      window.selectCustomGiftStyle(currentItem.title, '');
    }
  });

  document.addEventListener('keydown', (event) => {
    if (!lightbox.classList.contains('is-open')) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') renderSlide(currentIndex - 1);
    if (event.key === 'ArrowRight') renderSlide(currentIndex + 1);
  });
}

/* --------------------------------------------------------------------------
   7. Smooth Scroll-Triggered Entrance Animations
   -------------------------------------------------------------------------- */
function initScrollReveals() {
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  if (!revealItems.length) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const revealVisibleInViewport = () => {
    const viewBottom = window.innerHeight + 60;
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
  window.addEventListener('scroll', revealVisibleInViewport, { passive: true });
  window.addEventListener('hashchange', revealVisibleInViewport);
  window.addEventListener('load', revealVisibleInViewport);
  revealVisibleInViewport();
  setTimeout(revealVisibleInViewport, 120);
}
