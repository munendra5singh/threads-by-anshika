/* ==========================================================================
   THREADS BY ANSHIKA — Brand Identity, Contacts & Footer Year
   ========================================================================== */

(function (global) {
  'use strict';

  const TBA = (global.TBA = global.TBA || {});

  function renderEmailText(el, emailDisplay) {
    if (!el) return;
    const atIndex = emailDisplay.indexOf('@');
    if (atIndex > 0) {
      const domainSpan = document.createElement('span');
      domainSpan.style.whiteSpace = 'nowrap';
      domainSpan.textContent = emailDisplay.slice(atIndex + 1);
      el.replaceChildren(
        document.createTextNode(emailDisplay.slice(0, atIndex + 1)),
        document.createElement('wbr'),
        domainSpan
      );
    } else {
      el.textContent = emailDisplay;
    }
  }

  function initContacts() {
    const config = global.SITE_CONFIG || {};
    const whatsapp = TBA.whatsapp;

    // Sync logo, favicon, and brand text from SITE_CONFIG
    if (config.logoPath) {
      document.querySelectorAll('[data-brand-logo]').forEach((img) => {
        img.setAttribute('src', config.logoPath);
        if (config.logoAlt) img.setAttribute('alt', config.logoAlt);
      });
    }

    if (config.faviconPath) {
      document
        .querySelectorAll('link[rel="icon"], link[rel="shortcut icon"]')
        .forEach((link) => link.setAttribute('href', config.faviconPath));
    }

    if (config.appleTouchIconPath) {
      document
        .querySelectorAll('link[rel="apple-touch-icon"]')
        .forEach((link) => link.setAttribute('href', config.appleTouchIconPath));
    }

    if (config.brandName) {
      document.querySelectorAll('[data-brand-name]').forEach((el) => {
        el.textContent = config.brandName;
      });
    }

    if (config.brandSubtitle) {
      document.querySelectorAll('[data-brand-subtitle]').forEach((el) => {
        el.textContent = config.brandSubtitle;
      });
    }

    const drawerSub = document.querySelector('.mobile-drawer-head .brand-sub');
    if (drawerSub && config.drawerSubtitle) {
      drawerSub.textContent = config.drawerSubtitle;
    }

    const footerTagline = document.querySelector('.footer-tagline');
    if (footerTagline && config.footerTagline) {
      footerTagline.textContent = config.footerTagline;
    }

    // WhatsApp links
    const defaultWaUrl = whatsapp
      ? whatsapp.buildUrl()
      : `https://wa.me/${config.whatsappNumber || ''}`;

    document.querySelectorAll('[data-whatsapp-link]').forEach((el) => {
      el.setAttribute('href', defaultWaUrl);
    });

    // Phone call links (tel:)
    const rawPhone = String(
      config.phoneNumber || (config.whatsappNumber ? `+${String(config.whatsappNumber).replace(/^\+/, '')}` : '+917536808483')
    ).replace(/[^\d+]/g, '');
    const telHref = `tel:${rawPhone}`;
    document.querySelectorAll('[data-phone-link]').forEach((el) => {
      el.setAttribute('href', telHref);
    });

    // Instagram links
    const hasInstagram = Boolean(config.instagramUrl && config.instagramDisplay);
    document.querySelectorAll('[data-instagram-item]').forEach((el) => {
      el.hidden = !hasInstagram;
    });

    if (hasInstagram) {
      document.querySelectorAll('[data-instagram-link]').forEach((el) => {
        el.setAttribute('href', config.instagramUrl);
      });
    }

    // Email links
    const emailSubject = config.emailSubject || 'Custom Order Enquiry';
    const mailtoHref = `mailto:${config.email || ''}?subject=${encodeURIComponent(emailSubject)}`;
    document.querySelectorAll('[data-email-link]').forEach((el) => {
      el.setAttribute('href', mailtoHref);
    });

    // Display contact values (Homepage IDs + shared data-* selectors for More pages)
    const waText = document.getElementById('display-whatsapp');
    const phoneText = document.getElementById('display-phone');
    const igText = document.getElementById('display-instagram');
    const emText = document.getElementById('display-email');
    const directEmailLink = document.getElementById('direct-email-link');

    const resolvedPhoneDisplay = config.phoneDisplay || config.whatsappDisplay || '';
    if (waText && config.whatsappDisplay) {
      waText.textContent = config.whatsappDisplay;
    }
    if (phoneText && resolvedPhoneDisplay) {
      phoneText.textContent = resolvedPhoneDisplay;
    }
    if (igText && hasInstagram) {
      igText.textContent = config.instagramDisplay;
    }
    if (emText && config.emailDisplay) {
      renderEmailText(emText, config.emailDisplay);
    }
    if (directEmailLink && config.email) {
      directEmailLink.textContent = config.emailDisplay || config.email;
      directEmailLink.setAttribute('href', mailtoHref);
    }

    document.querySelectorAll('[data-display-whatsapp]').forEach((el) => {
      if (config.whatsappDisplay) el.textContent = config.whatsappDisplay;
    });
    document.querySelectorAll('[data-display-phone]').forEach((el) => {
      if (resolvedPhoneDisplay) el.textContent = resolvedPhoneDisplay;
    });
    document.querySelectorAll('[data-display-instagram]').forEach((el) => {
      if (hasInstagram) el.textContent = config.instagramDisplay;
    });
    document.querySelectorAll('[data-display-email]').forEach((el) => {
      if (config.emailDisplay || config.email) {
        renderEmailText(el, config.emailDisplay || config.email);
      }
    });

    // Current year in footer
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  TBA.contact = { init: initContacts };
})(window);
