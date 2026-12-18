/* ==========================================================================
   THREADS BY ANSHIKA — Smart Scrollable Product Showcase & Category Filters
   ========================================================================== */

(function (global) {
  'use strict';

  const TBA = (global.TBA = global.TBA || {});

  function initShowcase() {
    const utils = TBA.utils;
    let categories = utils.getCategories();
    let catalog = utils.getSortedProducts();

    const tabsContainer = document.getElementById('category-tabs');
    const grid = document.getElementById('product-grid');
    const scrollArea = document.getElementById('showcase-scroll-area');
    const countEl = document.getElementById('showcase-count');
    const scrollHint = document.getElementById('showcase-scroll-hint');
    const bottomFade = document.getElementById('showcase-bottom-fade');
    const toggleWrap = document.getElementById('showcase-toggle-wrap');

    if (!grid) return;

    let activeCategory = 'all';
    let filterButtons = [];

    const bindCategoryTabs = () => {
      if (tabsContainer && categories.length) {
        tabsContainer.innerHTML = '';
        categories.forEach((cat, index) => {
          const isSelected = cat.id === activeCategory || (index === 0 && !categories.some((c) => c.id === activeCategory));
          const btn = document.createElement('button');
          btn.className = `filter-chip${isSelected ? ' is-active' : ''}`;
          btn.type = 'button';
          btn.setAttribute('role', 'tab');
          btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
          btn.dataset.filter = cat.id;
          btn.textContent = cat.label;
          tabsContainer.appendChild(btn);
        });
        filterButtons = Array.from(tabsContainer.querySelectorAll('.filter-chip'));
        if (!categories.some((c) => c.id === activeCategory)) {
          activeCategory = categories[0].id || 'all';
        }
      } else {
        filterButtons = Array.from(document.querySelectorAll('#category-tabs .filter-chip'));
      }

      filterButtons.forEach((btn, idx) => {
        btn.addEventListener('click', () => selectCategoryTab(btn));
        btn.addEventListener('keydown', (event) => {
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault();
            const dir = event.key === 'ArrowRight' ? 1 : -1;
            const nextBtn =
              filterButtons[(idx + dir + filterButtons.length) % filterButtons.length];
            nextBtn.focus();
            selectCategoryTab(nextBtn);
          }
        });
      });
    };

    const getCategoryItems = (category) =>
      category === 'all'
        ? catalog
        : catalog.filter((item) => item.category === category);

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

    const openProduct = (productId, triggerEl) => {
      if (TBA.productDetails && typeof TBA.productDetails.open === 'function') {
        TBA.productDetails.open(productId, triggerEl);
      } else if (typeof global.openProductDetail === 'function') {
        global.openProductDetail(productId, triggerEl);
      }
    };

    const createProductCard = (product, animate = false) => {
      const card = document.createElement('article');
      const isUnavailable = product.available === false;
      card.className = `product-card${animate ? ' is-expanding' : ''}${
        isUnavailable ? ' is-unavailable' : ''
      }`;
      card.dataset.productId = product.id;
      card.dataset.category = product.category;

      const formattedPrice = utils.formatIndianPrice
        ? utils.formatIndianPrice(product.price)
        : String(product.price || '').trim();
      const priceMarkup = formattedPrice
        ? `<span class="product-price-tag" aria-label="Price ${utils.escapeHtml(formattedPrice)}">${utils.escapeHtml(formattedPrice)}</span>`
        : '';
      const badgeLabel = isUnavailable
        ? 'Currently Unavailable'
        : product.bestSeller
        ? 'Best Seller'
        : product.featured
        ? 'Featured'
        : '';
      const availabilityMarkup = badgeLabel
        ? `<span class="${isUnavailable ? 'availability-badge' : 'featured-badge'}">${utils.escapeHtml(badgeLabel)}</span>`
        : '';

      card.innerHTML = `
        <div class="product-media">
          <img
            src="${utils.escapeHtml(product.image)}"
            alt="${utils.escapeHtml(product.name)}"
            loading="lazy">
          <span class="category-badge">${utils.escapeHtml(product.categoryLabel)}</span>
          ${availabilityMarkup}
        </div>
        <div class="product-body">
          <h3>${utils.escapeHtml(product.name)}</h3>
          ${priceMarkup}
          <p>${utils.escapeHtml(product.shortDescription)}</p>
          <div class="product-footer">
            <button
              class="btn btn-card view-detail-btn"
              type="button"
              aria-label="View details for ${utils.escapeHtml(product.name)}">
              <span>View Details</span>
              <span aria-hidden="true">&#8594;</span>
            </button>
          </div>
        </div>
      `;

      const imgEl = card.querySelector('img');
      if (imgEl) {
        imgEl.addEventListener('error', () => {
          imgEl.alt = `${product.name} (image unavailable)`;
        });
      }

      const detailBtn = card.querySelector('.view-detail-btn');
      card.addEventListener('click', (event) => {
        event.stopPropagation();
        openProduct(product.id, detailBtn || card);
      });

      return card;
    };

    const renderShowcase = (newlyAddedStartIndex = -1) => {
      const items = getCategoryItems(activeCategory);
      const visibleItems = items;

      grid.innerHTML = '';

      if (!visibleItems.length) {
        const emptyState = document.createElement('p');
        emptyState.className = 'showcase-empty-state';
        emptyState.textContent =
          'No creations are listed in this category yet. Please check back soon or send us a custom gift request!';
        grid.appendChild(emptyState);
      } else {
        visibleItems.forEach((product, idx) => {
          const shouldAnimate =
            newlyAddedStartIndex >= 0 && idx >= newlyAddedStartIndex;
          grid.appendChild(createProductCard(product, shouldAnimate));
        });
      }

      if (countEl) {
        const activeCatObj = categories.find((c) => c.id === activeCategory);
        const catLabel =
          activeCategory === 'all'
            ? 'creations'
            : (activeCatObj?.label || items[0]?.categoryLabel || 'creations').toLowerCase();
        countEl.textContent = `Showing ${visibleItems.length} of ${items.length} ${catLabel}`;
      }

      if (toggleWrap) {
        toggleWrap.classList.add('is-hidden');
      }

      requestAnimationFrame(updateScrollIndicators);
    };

    const selectCategoryTab = (btn) => {
      const nextCategory = btn.dataset.filter || 'all';
      if (nextCategory === activeCategory) return;

      activeCategory = nextCategory;

      filterButtons.forEach((b) => {
        const isCurrent = b === btn;
        b.classList.toggle('is-active', isCurrent);
        b.setAttribute('aria-selected', String(isCurrent));
      });

      if (scrollArea) {
        scrollArea.scrollTo({ top: 0, behavior: 'smooth' });
      }
      renderShowcase(0);
    };

    bindCategoryTabs();

    if (scrollArea) {
      scrollArea.addEventListener('scroll', updateScrollIndicators, { passive: true });
      global.addEventListener('resize', updateScrollIndicators, { passive: true });
    }

    renderShowcase(-1);

    TBA.showcase.refresh = () => {
      categories = utils.getCategories();
      catalog = utils.getSortedProducts();
      bindCategoryTabs();
      renderShowcase(-1);
    };
  }

  TBA.showcase = { init: initShowcase };
})(window);
