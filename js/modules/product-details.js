/* ==========================================================================
   THREADS BY ANSHIKA — Dynamic Individual Product Detail Modal (#product/<id>)
   ========================================================================== */

(function (global) {
  'use strict';

  const TBA = (global.TBA = global.TBA || {});

  function initProductDetails() {
    const utils = TBA.utils;
    const whatsapp = TBA.whatsapp;
    const catalog = utils.getSortedProducts();

    const detailView = document.getElementById('product-detail-view');
    const backdrop = document.getElementById('detail-backdrop');
    const closeBtn = document.getElementById('detail-close-btn');
    const prevImgBtn = document.getElementById('detail-prev-img');
    const nextImgBtn = document.getElementById('detail-next-img');
    const dotsWrap = document.getElementById('detail-photo-dots');
    const mainImg = document.getElementById('detail-main-img');
    const categoryPill = document.getElementById('detail-category');
    const titleEl = document.getElementById('detail-title');
    const metaInfoEl = document.getElementById('detail-meta-info');
    const fullDescEl = document.getElementById('detail-full-desc');
    const persNameEl = document.getElementById('detail-pers-name');
    const persDateEl = document.getElementById('detail-pers-date');
    const persMsgEl = document.getElementById('detail-pers-message');
    const persDesignEl = document.getElementById('detail-pers-design');
    const craftListEl = document.getElementById('detail-craft-list');
    const specsWrapEl = document.getElementById('detail-product-specs');
    const specsListEl = document.getElementById('detail-specs-list');
    const customOrderBtn = document.getElementById('detail-custom-order-btn');
    const whatsappBtn = document.getElementById('detail-whatsapp-btn');

    if (!detailView || !catalog.length) return;

    let activeProduct = null;
    let activeImages = [];
    let activeImageIndex = 0;
    let lastTriggerEl = null;

    const renderCustomFields = (product) => {
      if (!specsWrapEl || !specsListEl) return;
      specsListEl.innerHTML = '';

      const rawFields = Array.isArray(product?.customFields) ? product.customFields : [];
      const visibleFields = rawFields
        .filter((f) => f && f.showOnPublic !== false && String(f.label || '').trim())
        .sort((a, b) => (Number(a.displayOrder) || 999) - (Number(b.displayOrder) || 999));

      let renderedCount = 0;

      visibleFields.forEach((field) => {
        const type = field.type || 'text';
        let displayText = '';
        let multiValues = null;

        if (type === 'checkbox') {
          if (field.value === true) {
            displayText = 'Yes';
          }
        } else if (type === 'multiselect') {
          const arr = Array.isArray(field.value)
            ? field.value.map((v) => String(v).trim()).filter(Boolean)
            : [];
          if (arr.length) multiValues = arr;
        } else {
          displayText = String(field.value ?? '').trim();
        }

        if (!displayText && !multiValues) return;

        const item = document.createElement('div');
        const isWide =
          type === 'textarea' ||
          type === 'multiselect' ||
          displayText.length > 42 ||
          displayText.includes('\n');
        item.className = `detail-spec-item${isWide ? ' is-wide' : ''}`;

        const dt = document.createElement('dt');
        dt.textContent = String(field.label).trim();
        item.appendChild(dt);

        const dd = document.createElement('dd');
        if (multiValues) {
          const chips = document.createElement('div');
          chips.className = 'detail-spec-chips';
          multiValues.forEach((val) => {
            const chip = document.createElement('span');
            chip.className = 'detail-spec-chip';
            chip.textContent = val;
            chips.appendChild(chip);
          });
          dd.appendChild(chips);
        } else {
          dd.textContent = displayText;
        }
        item.appendChild(dd);
        specsListEl.appendChild(item);
        renderedCount++;
      });

      specsWrapEl.hidden = renderedCount === 0;
    };

    const updateProductSchema = (product, images) => {
      if (!product) return;
      const baseUrl = 'https://munendra5singh.github.io/threads-by-anshika/';
      const resolveUrl = (src) => {
        if (!src) return '';
        if (/^https?:\/\//i.test(src)) return src;
        return baseUrl + String(src).replace(/^\/+/, '');
      };

      const schema = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description: product.fullDescription || product.shortDescription || product.name,
        image: (images || []).map(resolveUrl).filter(Boolean),
        category: product.categoryLabel || product.category || 'Handmade Keepsakes',
        brand: {
          '@type': 'Brand',
          name: 'Threads by Anshika',
        },
        url: `${baseUrl}#product/${encodeURIComponent(product.id)}`,
      };

      const priceMatch = String(product.price || '').replace(/,/g, '').match(/(\d+(?:\.\d+)?)/);
      if (priceMatch) {
        schema.offers = {
          '@type': 'Offer',
          priceCurrency: 'INR',
          price: priceMatch[1],
          availability:
            product.available === false
              ? 'https://schema.org/OutOfStock'
              : 'https://schema.org/InStock',
          url: schema.url,
        };
      }

      let scriptEl = document.getElementById('dynamic-product-schema');
      if (!scriptEl) {
        scriptEl = document.createElement('script');
        scriptEl.id = 'dynamic-product-schema';
        scriptEl.type = 'application/ld+json';
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = JSON.stringify(schema);
    };

    const clearProductSchema = () => {
      document.getElementById('dynamic-product-schema')?.remove();
    };

    const renderPhotoSlide = (index) => {
      if (!activeImages.length) return;
      activeImageIndex = (index + activeImages.length) % activeImages.length;

      if (mainImg) {
        mainImg.src = activeImages[activeImageIndex];
        mainImg.alt = `${activeProduct?.name || 'Handmade keepsake'} — photo ${
          activeImageIndex + 1
        }`;
      }

      const hasMultiple = activeImages.length > 1;
      prevImgBtn?.classList.toggle('is-hidden', !hasMultiple);
      nextImgBtn?.classList.toggle('is-hidden', !hasMultiple);

      if (dotsWrap) {
        dotsWrap.innerHTML = '';
        if (hasMultiple) {
          activeImages.forEach((_, idx) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = `detail-dot${idx === activeImageIndex ? ' is-active' : ''}`;
            dot.setAttribute('aria-label', `View photo ${idx + 1}`);
            dot.addEventListener('click', () => renderPhotoSlide(idx));
            dotsWrap.appendChild(dot);
          });
        }
      }
    };

    const openProductDetail = (productId, triggerEl = null, updateHash = true) => {
      const latestCatalog = utils.getSortedProducts();
      const product = latestCatalog.find((p) => p.id === productId);
      if (!product) return;

      activeProduct = product;
      lastTriggerEl = triggerEl || document.activeElement;
      activeImages = [product.image, ...(product.additionalImages || [])].filter(
        (src, idx, arr) => src && arr.indexOf(src) === idx
      );

      if (categoryPill) categoryPill.textContent = product.categoryLabel;
      if (titleEl) titleEl.textContent = product.name;
      if (fullDescEl) fullDescEl.textContent = product.fullDescription;
      renderCustomFields(product);
      updateProductSchema(product, activeImages);

      if (metaInfoEl) {
        const formattedPrice = utils.formatIndianPrice
          ? utils.formatIndianPrice(product.price)
          : String(product.price || '').trim();
        const availabilityText =
          product.available === false
            ? 'Currently Unavailable'
            : product.availabilityLabel && formattedPrice
            ? product.availabilityLabel
            : '';

        metaInfoEl.innerHTML = '';
        if (formattedPrice) {
          const priceEl = document.createElement('span');
          priceEl.className = 'detail-price-tag';
          priceEl.textContent = formattedPrice;
          metaInfoEl.appendChild(priceEl);
        }
        if (availabilityText) {
          const statusEl = document.createElement('span');
          statusEl.className = `detail-availability-note${
            product.available === false ? ' is-unavailable' : ''
          }`;
          statusEl.textContent = availabilityText;
          metaInfoEl.appendChild(statusEl);
        }
        metaInfoEl.hidden = !formattedPrice && !availabilityText;
      }

      const cust = product.customisation || {};
      if (persNameEl) {
        persNameEl.textContent =
          cust.nameCustomisation || 'Custom names stitched to order.';
      }
      if (persDateEl) {
        persDateEl.textContent =
          cust.specialDates || 'Special date or year included.';
      }
      if (persMsgEl) {
        persMsgEl.textContent =
          cust.personalMessages || 'Add your heartfelt note or quote.';
      }
      if (persDesignEl) {
        const photoNote = cust.photographRequirements || '';
        const designNote = cust.designPreferences || '';
        persDesignEl.textContent = [photoNote, designNote]
          .filter(Boolean)
          .join(' • ');
      }

      if (craftListEl) {
        const craftItems = Array.isArray(cust.craftDetails)
          ? cust.craftDetails
          : [];
        craftListEl.innerHTML = '';
        craftItems.forEach((item) => {
          const li = document.createElement('li');
          li.textContent = item;
          craftListEl.appendChild(li);
        });
        craftListEl.closest('.pers-item')?.toggleAttribute('hidden', craftItems.length === 0);
      }

      if (whatsappBtn && whatsapp) {
        whatsappBtn.setAttribute('href', whatsapp.buildProductEnquiryUrl(product));
      }

      renderPhotoSlide(0);

      const scrollWrap = detailView.querySelector('.detail-modal-scroll');
      if (scrollWrap) scrollWrap.scrollTop = 0;

      detailView.classList.add('is-open');
      detailView.setAttribute('aria-hidden', 'false');
      utils.lockScroll('product-detail');

      if (updateHash && global.location.hash !== `#product/${product.id}`) {
        history.replaceState(null, '', `#product/${product.id}`);
      }

      closeBtn?.focus();
    };

    const closeProductDetail = (clearHash = true) => {
      if (!detailView.classList.contains('is-open')) return;
      detailView.classList.remove('is-open');
      detailView.setAttribute('aria-hidden', 'true');
      utils.unlockScroll('product-detail');
      clearProductSchema();

      if (clearHash && global.location.hash.startsWith('#product/')) {
        history.replaceState(null, '', '#creations');
      }

      if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
        lastTriggerEl.focus();
      }
    };

    closeBtn?.addEventListener('click', () => closeProductDetail(true));
    backdrop?.addEventListener('click', () => closeProductDetail(true));
    prevImgBtn?.addEventListener('click', () =>
      renderPhotoSlide(activeImageIndex - 1)
    );
    nextImgBtn?.addEventListener('click', () =>
      renderPhotoSlide(activeImageIndex + 1)
    );

    customOrderBtn?.addEventListener('click', () => {
      const product = activeProduct;
      closeProductDetail(false);
      history.replaceState(null, '', '#custom-studio');
      if (product) {
        const occasion = product.defaultOccasion || product.categoryLabel;
        if (TBA.customOrder?.selectGiftStyle) {
          TBA.customOrder.selectGiftStyle(product.name, occasion);
        } else if (typeof global.selectCustomGiftStyle === 'function') {
          global.selectCustomGiftStyle(product.name, occasion);
        }
      }
    });

    document.addEventListener('keydown', (event) => {
      if (!detailView.classList.contains('is-open')) return;
      if (event.key === 'Escape') closeProductDetail(true);
      if (event.key === 'ArrowLeft') renderPhotoSlide(activeImageIndex - 1);
      if (event.key === 'ArrowRight') renderPhotoSlide(activeImageIndex + 1);
    });

    const checkHashRoute = () => {
      const hash = global.location.hash || '';
      if (hash.startsWith('#product/')) {
        const id = decodeURIComponent(hash.replace('#product/', ''));
        openProductDetail(id, null, false);
      } else if (detailView.classList.contains('is-open')) {
        closeProductDetail(false);
      }
    };

    global.addEventListener('hashchange', checkHashRoute);
    checkHashRoute();

    TBA.productDetails = {
      open: openProductDetail,
      close: closeProductDetail,
      refreshActive: () => {
        if (activeProduct && detailView.classList.contains('is-open')) {
          openProductDetail(activeProduct.id, lastTriggerEl, false);
        }
      },
    };
    global.openProductDetail = openProductDetail;
  }

  TBA.productDetails = { init: initProductDetails };
})(window);
