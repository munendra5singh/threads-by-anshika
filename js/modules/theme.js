/* ==========================================================================
   THREADS BY ANSHIKA — Light / Dark Boutique Theme Switcher
   ========================================================================== */

(function (global) {
  'use strict';

  const TBA = (global.TBA = global.TBA || {});

  function initTheme() {
    const config = global.SITE_CONFIG || {};
    const toggleBtn = document.getElementById('theme-toggle');
    const root = document.documentElement;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    const storageKey = config.themeStorageKey || 'tba-theme';
    const themeColors = config.themeColors || {
      light: '#FCECEF',
      dark: '#190F17',
    };
    const mediaQuery = global.matchMedia
      ? global.matchMedia('(prefers-color-scheme: dark)')
      : null;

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
        metaTheme.setAttribute(
          'content',
          normalized === 'dark' ? themeColors.dark : themeColors.light
        );
      }

      if (toggleBtn) {
        const nextLabel =
          normalized === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode';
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

    const initial =
      getSavedTheme() || (mediaQuery && mediaQuery.matches ? 'dark' : 'light');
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

  TBA.theme = { init: initTheme };
})(window);
