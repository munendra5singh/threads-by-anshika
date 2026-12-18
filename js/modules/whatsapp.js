/* ==========================================================================
   THREADS BY ANSHIKA — WhatsApp Enquiry & Link Builder
   ========================================================================== */

(function (global) {
  'use strict';

  const TBA = (global.TBA = global.TBA || {});

  /**
   * Build a clean WhatsApp chat URL using the number in SITE_CONFIG.
   */
  function getNumber() {
    const raw = (global.SITE_CONFIG && global.SITE_CONFIG.whatsappNumber) || '';
    return String(raw).replace(/\D/g, '');
  }

  function buildUrl(message) {
    const number = getNumber();
    const defaultMsg =
      (global.SITE_CONFIG && global.SITE_CONFIG.whatsappDefaultMessage) || '';
    const finalMessage = message !== undefined ? message : defaultMsg;
    const encoded = encodeURIComponent(finalMessage);
    return `https://wa.me/${number}${encoded ? `?text=${encoded}` : ''}`;
  }

  function buildProductEnquiryUrl(product) {
    const brand = (global.SITE_CONFIG && global.SITE_CONFIG.brandName) || 'Threads by Anshika';
    const message = `Hi Anshika! I viewed "${product.name}" (${product.categoryLabel}) on ${brand} and would love to request a similar keepsake.`;
    return buildUrl(message);
  }

  function openEnquiry(message) {
    const url = buildUrl(message);
    const popup = global.open(url, '_blank', 'noopener,noreferrer');
    if (!popup) {
      global.location.href = url;
    }
  }

  TBA.whatsapp = {
    getNumber,
    buildUrl,
    buildProductEnquiryUrl,
    openEnquiry,
  };
})(window);
