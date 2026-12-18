/* ==========================================================================
   THREADS BY ANSHIKA — Shared Utilities & Data Validation
   ========================================================================== */

(function (global) {
  'use strict';

  const TBA = (global.TBA = global.TBA || {});
  const activeScrollLocks = new Set();

  /**
   * Safely escape HTML special characters before inserting into templates.
   */
  function escapeHtml(text) {
    return String(text ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Lock page scrolling for a named overlay (prevents conflicts when switching modals).
   */
  function lockScroll(lockId) {
    activeScrollLocks.add(lockId);
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
  }

  /**
   * Release page scroll lock only when no overlays remain open.
   */
  function unlockScroll(lockId) {
    activeScrollLocks.delete(lockId);
    if (activeScrollLocks.size === 0) {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }
  }

  /**
   * Validate PRODUCTS_CATALOG and PRODUCT_CATEGORIES at startup.
   * Logs clear warnings if a duplicate ID or missing field is introduced.
   */
  function validateCatalog() {
    const categories = Array.isArray(global.PRODUCT_CATEGORIES)
      ? global.PRODUCT_CATEGORIES
      : [];
    const catalog = Array.isArray(global.PRODUCTS_CATALOG)
      ? global.PRODUCTS_CATALOG
      : [];
    const config = global.SITE_CONFIG || {};

    const categoryIds = new Set(categories.map((c) => c.id));
    const seenProductIds = new Set();
    const validProducts = [];

    catalog.forEach((product, index) => {
      if (!product || typeof product !== 'object') return;

      const id = String(product.id || '').trim();
      if (!id) {
        console.warn(`[Products] Item at index ${index} is missing a unique "id".`);
        return;
      }

      if (seenProductIds.has(id)) {
        console.warn(
          `[Products] Duplicate product ID "${id}" detected in js/products.js. Each product must have a unique ID.`
        );
      }
      seenProductIds.add(id);

      if (!product.name) {
        console.warn(`[Products] Product "${id}" is missing a "name".`);
      }
      if (!product.image) {
        console.warn(`[Products] Product "${id}" is missing a main "image" path.`);
      }
      if (product.category && categoryIds.size && !categoryIds.has(product.category)) {
        console.warn(
          `[Products] Product "${id}" uses category "${product.category}", which is not in PRODUCT_CATEGORIES.`
        );
      }

      if (product.visible === false || product.status === 'draft') {
        return;
      }

      if (config.showUnavailableProducts === false && product.available === false) {
        return;
      }

      validProducts.push(product);
    });

    return validProducts;
  }

  /**
   * Return validated products sorted by display order.
   */
  function getSortedProducts() {
    return validateCatalog().sort((a, b) => {
      const orderA = typeof a.order === 'number' ? a.order : 999;
      const orderB = typeof b.order === 'number' ? b.order : 999;
      return orderA - orderB;
    });
  }

  /**
   * Return configured visible categories sorted by display order.
   */
  function getCategories() {
    const raw = Array.isArray(global.PRODUCT_CATEGORIES)
      ? global.PRODUCT_CATEGORIES
      : [{ id: 'all', label: 'All Creations' }];
    return raw
      .filter((c) => c && c.visible !== false)
      .slice()
      .sort((a, b) => {
        if (a.id === 'all') return -1;
        if (b.id === 'all') return 1;
        const oa = typeof a.order === 'number' ? a.order : 999;
        const ob = typeof b.order === 'number' ? b.order : 999;
        return oa - ob;
      });
  }

  function parseTimestampMs(val) {
    if (!val) return 0;
    if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
    if (typeof val.toMillis === 'function') return val.toMillis();
    if (typeof val.seconds === 'number') return val.seconds * 1000;
    if (typeof val === 'string') {
      const parsed = Date.parse(val);
      return Number.isFinite(parsed) ? parsed : 0;
    }
    return 0;
  }

  /**
   * Sort gallery items strictly newest upload first, keeping seeded items
   * in their curated sequence below newly uploaded creations.
   */
  function sortGalleryNewestFirst(items) {
    if (!Array.isArray(items)) return [];
    return items.slice().sort((a, b) => {
      const tsA = parseTimestampMs(a.createdAt || a.uploadedAt || a.updatedAt);
      const tsB = parseTimestampMs(b.createdAt || b.uploadedAt || b.updatedAt);
      if (tsA !== tsB) return tsB - tsA;
      const oa = typeof a.order === 'number' ? a.order : 999;
      const ob = typeof b.order === 'number' ? b.order : 999;
      return oa - ob;
    });
  }

  function formatIndianNumber(num) {
    if (!Number.isFinite(num) || num <= 0) return '';
    return new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: num % 1 === 0 ? 0 : 2,
    }).format(num);
  }

  /**
   * Format product prices in Indian Rupee (INR) notation (e.g., 5000 -> ₹5,000).
   * Returns an empty string for empty, null, invalid, or zero values.
   */
  function formatIndianPrice(rawPrice) {
    if (rawPrice === null || rawPrice === undefined) return '';

    if (typeof rawPrice === 'number') {
      const formatted = formatIndianNumber(rawPrice);
      return formatted ? `₹${formatted}` : '';
    }

    const trimmed = String(rawPrice).trim();
    if (!trimmed) return '';

    const lowered = trimmed.toLowerCase();
    if (
      lowered === 'null' ||
      lowered === 'undefined' ||
      lowered === 'n/a' ||
      lowered === 'none' ||
      lowered === '-'
    ) {
      return '';
    }

    const exactMatch = trimmed.match(/^(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d+)?)\s*$/i);
    if (exactMatch) {
      const num = Number(exactMatch[1].replace(/,/g, ''));
      const formatted = formatIndianNumber(num);
      return formatted ? `₹${formatted}` : '';
    }

    let hasAnyNumber = false;
    let hasPositiveNumber = false;
    const formattedText = trimmed
      .replace(/(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d+)?)/gi, (full, numStr) => {
        hasAnyNumber = true;
        const num = Number(numStr.replace(/,/g, ''));
        const formatted = formatIndianNumber(num);
        if (!formatted) return '';
        hasPositiveNumber = true;
        const leadingSpace = /^\s/.test(full) ? ' ' : '';
        return `${leadingSpace}₹${formatted}`;
      })
      .replace(/\s{2,}/g, ' ')
      .trim();

    if (hasAnyNumber && !hasPositiveNumber) return '';
    return formattedText;
  }

  TBA.utils = {
    escapeHtml,
    lockScroll,
    unlockScroll,
    validateCatalog,
    getSortedProducts,
    getCategories,
    parseTimestampMs,
    sortGalleryNewestFirst,
    formatIndianPrice,
  };
})(window);
