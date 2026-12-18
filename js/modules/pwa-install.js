/* ==========================================================================
   THREADS BY ANSHIKA — PWA Custom Installation Experience
   ==========================================================================
   Handles beforeinstallprompt, custom Install App buttons, sleek install
   banner with dismissal cooldown, install benefits modal, installed-state
   detection, and iOS Safari manual Add-to-Home-Screen guidance.
   ========================================================================== */

(function (global) {
  'use strict';

  const TBA = (global.TBA = global.TBA || {});
  const DISMISS_KEY = 'tba-pwa-install-dismissed';
  const INSTALLED_KEY = 'tba-pwa-installed';
  const DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

  function isStandaloneMode() {
    const mqStandalone =
      global.matchMedia &&
      (global.matchMedia('(display-mode: standalone)').matches ||
        global.matchMedia('(display-mode: window-controls-overlay)').matches);
    const iosStandalone = Boolean(global.navigator && global.navigator.standalone === true);
    return Boolean(mqStandalone || iosStandalone);
  }

  function isIosSafariBrowser() {
    const ua = (global.navigator && global.navigator.userAgent) || '';
    const isIos = /ipad|iphone|ipod/i.test(ua);
    const isWebKit = /webkit/i.test(ua);
    const isOtherBrowser = /crios|fxios|edgios|opios/i.test(ua);
    return isIos && isWebKit && !isOtherBrowser;
  }

  function wasDismissedRecently() {
    try {
      const ts = Number(localStorage.getItem(DISMISS_KEY) || 0);
      return ts > 0 && Date.now() - ts < DISMISS_COOLDOWN_MS;
    } catch {
      return false;
    }
  }

  function markDismissed() {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // Ignore storage errors
    }
  }

  function wasMarkedInstalled() {
    try {
      return localStorage.getItem(INSTALLED_KEY) === 'true';
    } catch {
      return false;
    }
  }

  function markInstalled(flag) {
    try {
      if (flag) {
        localStorage.setItem(INSTALLED_KEY, 'true');
      } else {
        localStorage.removeItem(INSTALLED_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }

  function initPwaInstall() {
    const utils = TBA.utils;
    const navInstallBtn = document.getElementById('pwa-install-nav-btn');
    const drawerInstallBtn = document.getElementById('pwa-install-drawer-btn');
    const banner = document.getElementById('pwa-install-banner');
    const bannerInstallBtn = document.getElementById('pwa-banner-install-btn');
    const bannerInfoBtn = document.getElementById('pwa-banner-info-btn');
    const bannerCloseBtn = document.getElementById('pwa-banner-close');

    const modal = document.getElementById('pwa-install-modal');
    const modalBackdrop = document.getElementById('pwa-install-backdrop');
    const modalCloseBtn = document.getElementById('pwa-install-close');
    const modalPrimaryBtn = document.getElementById('pwa-modal-install-btn');
    const modalIosGuide = document.getElementById('pwa-ios-guide');
    const modalStatusEl = document.getElementById('pwa-install-status');

    let deferredPrompt = null;
    let bannerTimer = null;
    let lastFocused = null;
    const isIosSafari = isIosSafariBrowser();

    const setInstallVisibility = (canOfferInstall) => {
      const hidden = !canOfferInstall;
      if (navInstallBtn) navInstallBtn.hidden = hidden;
      if (drawerInstallBtn) drawerInstallBtn.hidden = hidden;
    };

    const hideBanner = (persistDismissal = false) => {
      if (bannerTimer) {
        clearTimeout(bannerTimer);
        bannerTimer = null;
      }
      if (banner) {
        banner.hidden = true;
        banner.classList.remove('is-visible');
      }
      if (persistDismissal) {
        markDismissed();
      }
    };

    const showBannerIfAllowed = () => {
      if (!banner || isStandaloneMode() || wasDismissedRecently()) return;
      if (!deferredPrompt && !isIosSafari) return;

      if (bannerTimer) clearTimeout(bannerTimer);
      bannerTimer = setTimeout(() => {
        if (isStandaloneMode() || wasDismissedRecently()) return;
        banner.hidden = false;
        requestAnimationFrame(() => banner.classList.add('is-visible'));
      }, 2800);
    };

    const updateModalMode = () => {
      if (!modalPrimaryBtn || !modalIosGuide) return;
      if (deferredPrompt) {
        modalPrimaryBtn.hidden = false;
        modalIosGuide.hidden = true;
        if (modalStatusEl) {
          modalStatusEl.textContent = '';
          modalStatusEl.hidden = true;
        }
      } else if (isIosSafari) {
        modalPrimaryBtn.hidden = true;
        modalIosGuide.hidden = false;
      } else {
        modalPrimaryBtn.hidden = true;
        modalIosGuide.hidden = true;
        if (modalStatusEl) {
          modalStatusEl.textContent =
            'To install, tap the Install icon in your browser address bar or choose "Install app" / "Add to Home Screen" from your browser menu.';
          modalStatusEl.hidden = false;
        }
      }
    };

    const openInstallModal = (triggerEl = null) => {
      if (!modal) return;
      lastFocused = triggerEl || document.activeElement;
      if (modalStatusEl) {
        modalStatusEl.textContent = '';
        modalStatusEl.hidden = true;
      }
      updateModalMode();
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      utils?.lockScroll('pwa-install');
      modalCloseBtn?.focus();
    };

    const closeInstallModal = () => {
      if (!modal || !modal.classList.contains('is-open')) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      utils?.unlockScroll('pwa-install');
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    };

    const triggerNativePrompt = async () => {
      if (!deferredPrompt) {
        openInstallModal();
        return;
      }

      try {
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          markInstalled(true);
          hideBanner(false);
          setInstallVisibility(false);
          closeInstallModal();
        } else if (modalStatusEl) {
          modalStatusEl.textContent =
            'No worries! You can install Threads by Anshika anytime from the menu.';
          modalStatusEl.hidden = false;
        }
      } catch {
        // Ignore prompt failure
      } finally {
        deferredPrompt = null;
        updateModalMode();
      }
    };

    // Already running as installed app -> keep install UI hidden
    if (isStandaloneMode()) {
      markInstalled(true);
      setInstallVisibility(false);
      hideBanner(false);
      return;
    }

    // If browser previously recorded installation, clear stale flag when user is back in tab
    if (wasMarkedInstalled()) {
      markInstalled(false);
    }

    // Keep Install App option accessible in the More menu whenever not in standalone mode
    setInstallVisibility(true);
    if (isIosSafari) {
      showBannerIfAllowed();
    }

    global.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      deferredPrompt = event;
      setInstallVisibility(true);
      updateModalMode();
      showBannerIfAllowed();
    });

    global.addEventListener('appinstalled', () => {
      deferredPrompt = null;
      markInstalled(true);
      setInstallVisibility(false);
      hideBanner(false);
      closeInstallModal();
    });

    navInstallBtn?.addEventListener('click', () => {
      const morePanel = document.getElementById('desktop-more-panel');
      const moreTrigger = document.getElementById('desktop-more-trigger');
      if (morePanel && !morePanel.hidden) {
        morePanel.hidden = true;
        moreTrigger?.setAttribute('aria-expanded', 'false');
      }
      openInstallModal(navInstallBtn);
    });
    drawerInstallBtn?.addEventListener('click', () => {
      // Close mobile drawer cleanly before opening modal
      const drawer = document.getElementById('mobile-drawer');
      const menuToggle = document.getElementById('menu-toggle');
      if (drawer && drawer.classList.contains('is-open')) {
        drawer.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
        menuToggle?.setAttribute('aria-expanded', 'false');
        utils?.unlockScroll('mobile-drawer');
      }
      openInstallModal(drawerInstallBtn);
    });

    bannerInstallBtn?.addEventListener('click', () => {
      if (deferredPrompt) {
        triggerNativePrompt();
      } else {
        openInstallModal(bannerInstallBtn);
      }
    });

    bannerInfoBtn?.addEventListener('click', () => openInstallModal(bannerInfoBtn));
    bannerCloseBtn?.addEventListener('click', () => hideBanner(true));

    modalPrimaryBtn?.addEventListener('click', triggerNativePrompt);
    modalCloseBtn?.addEventListener('click', closeInstallModal);
    modalBackdrop?.addEventListener('click', closeInstallModal);

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && modal?.classList.contains('is-open')) {
        closeInstallModal();
      }
    });

    TBA.pwaInstall = {
      init: initPwaInstall,
      openModal: openInstallModal,
      closeModal: closeInstallModal,
      isStandalone: isStandaloneMode,
      isIosSafari: () => isIosSafari,
      hasPrompt: () => Boolean(deferredPrompt),
    };
  }

  TBA.pwaInstall = { init: initPwaInstall };
})(window);
