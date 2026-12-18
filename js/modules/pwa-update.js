/* ==========================================================================
   THREADS BY ANSHIKA — Service Worker, Offline Status & Safe Update Manager
   ==========================================================================
   Registers ./service-worker.js, tracks online/offline status with a live
   connection banner + retry action, detects new app versions, and ensures
   an active customer order form is never interrupted by an unexpected reload.
   ========================================================================== */

(function (global) {
  'use strict';

  const TBA = (global.TBA = global.TBA || {});

  function isCustomerOrderFormActive() {
    const form = document.getElementById('enquiry-form');
    if (!form) return false;

    const activeStep = form.querySelector('.wizard-step.is-active');
    const stepNum = activeStep ? Number(activeStep.dataset.step) : 1;
    if (stepNum > 1) return true;

    const fieldsToCheck = [
      'recipient-names',
      'special-date',
      'custom-message',
      'additional-custom-details',
      'customer-name',
      'customer-whatsapp',
      'customer-email',
      'additional-instructions',
    ];

    return fieldsToCheck.some((id) => {
      const el = document.getElementById(id);
      return Boolean(el && el.value && el.value.trim().length > 0);
    });
  }

  function initConnectionStatus() {
    const banner = document.getElementById('pwa-connection-banner');
    const textEl = document.getElementById('pwa-connection-text');
    const retryBtn = document.getElementById('pwa-connection-retry');
    if (!banner || !textEl) return;

    let hideOnlineTimer = null;

    const showOfflineState = () => {
      if (hideOnlineTimer) {
        clearTimeout(hideOnlineTimer);
        hideOnlineTimer = null;
      }
      banner.classList.remove('is-online');
      banner.classList.add('is-offline');
      textEl.textContent = 'You are offline — showing cached keepsakes.';
      if (retryBtn) retryBtn.hidden = false;
      banner.hidden = false;
    };

    const showOnlineRecoveredState = () => {
      banner.classList.remove('is-offline');
      banner.classList.add('is-online');
      textEl.textContent = 'Back online! Connection restored.';
      if (retryBtn) retryBtn.hidden = true;
      banner.hidden = false;

      if (hideOnlineTimer) clearTimeout(hideOnlineTimer);
      hideOnlineTimer = setTimeout(() => {
        banner.hidden = true;
        banner.classList.remove('is-online');
      }, 3200);
    };

    if (retryBtn) {
      retryBtn.addEventListener('click', async () => {
        textEl.textContent = 'Checking internet connection...';
        try {
          const res = await fetch(`./manifest.webmanifest?_=${Date.now()}`, {
            cache: 'no-store',
          });
          if (res && res.ok) {
            showOnlineRecoveredState();
            return;
          }
        } catch {
          // Still offline
        }
        showOfflineState();
      });
    }

    global.addEventListener('offline', showOfflineState);
    global.addEventListener('online', () => {
      if (!banner.hidden && banner.classList.contains('is-offline')) {
        showOnlineRecoveredState();
      }
    });

    if (global.navigator && global.navigator.onLine === false) {
      showOfflineState();
    }
  }

  function initServiceWorkerAndUpdates() {
    const updateBanner = document.getElementById('pwa-update-banner');
    const updateText = document.getElementById('pwa-update-text');
    const updateNowBtn = document.getElementById('pwa-update-now-btn');
    const updateLaterBtn = document.getElementById('pwa-update-later-btn');

    if (!('serviceWorker' in global.navigator)) return;

    // Only register on http/https (avoids console error when opening file:// locally)
    const protocol = global.location && global.location.protocol;
    if (protocol !== 'http:' && protocol !== 'https:') return;

    let waitingWorker = null;
    let userRequestedUpdate = false;
    let refreshing = false;

    const showUpdatePrompt = (worker) => {
      if (!worker || !updateBanner) return;
      waitingWorker = worker;

      if (updateText) {
        updateText.textContent = isCustomerOrderFormActive()
          ? 'A new update is ready. Finish your custom order anytime, or update now.'
          : 'A fresh update of Threads by Anshika is ready.';
      }
      updateBanner.hidden = false;
    };

    const hideUpdatePrompt = () => {
      if (updateBanner) updateBanner.hidden = true;
    };

    updateNowBtn?.addEventListener('click', () => {
      if (!waitingWorker) return;
      userRequestedUpdate = true;
      updateNowBtn.disabled = true;
      updateNowBtn.textContent = 'Updating...';
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    });

    updateLaterBtn?.addEventListener('click', hideUpdatePrompt);

    global.navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!userRequestedUpdate || refreshing) return;
      refreshing = true;
      global.location.reload();
    });

    const registerSw = async () => {
      try {
        const registration = await global.navigator.serviceWorker.register(
          './service-worker.js',
          { scope: './' }
        );

        if (registration.waiting && global.navigator.serviceWorker.controller) {
          showUpdatePrompt(registration.waiting);
        }

        registration.addEventListener('updatefound', () => {
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (
              installing.state === 'installed' &&
              global.navigator.serviceWorker.controller
            ) {
              showUpdatePrompt(installing);
            }
          });
        });

        TBA.pwaUpdate.registration = registration;
      } catch (err) {
        console.warn('[PWA] Service worker registration skipped:', err);
      }
    };

    if (document.readyState === 'complete') {
      registerSw();
    } else {
      global.addEventListener('load', registerSw, { once: true });
    }
  }

  function initPwaUpdate() {
    initConnectionStatus();
    initServiceWorkerAndUpdates();
  }

  TBA.pwaUpdate = {
    init: initPwaUpdate,
    isCustomerFormActive: isCustomerOrderFormActive,
    registration: null,
  };
})(window);
