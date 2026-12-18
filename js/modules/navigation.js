/* ==========================================================================
   THREADS BY ANSHIKA — Sticky Navigation, Mobile Drawer & Quick Top Bar
   ========================================================================== */

(function (global) {
  'use strict';

  const TBA = (global.TBA = global.TBA || {});

  function setDesktopMoreOpen(open) {
    const desktopMorePanel = document.getElementById('desktop-more-panel');
    const desktopMoreTrigger = document.getElementById('desktop-more-trigger');
    const desktopThreadPanel = document.getElementById('desktop-thread-panel');
    const desktopThreadTrigger = document.getElementById('desktop-thread-trigger');
    if (!desktopMorePanel || !desktopMoreTrigger) return;
    desktopMorePanel.hidden = !open;
    desktopMoreTrigger.setAttribute('aria-expanded', String(open));
    if (!open && desktopThreadPanel && !desktopThreadPanel.hidden) {
      desktopThreadPanel.hidden = true;
      desktopThreadTrigger?.setAttribute('aria-expanded', 'false');
    }
  }

  function initHeaderAndNavigation() {
    const header = document.getElementById('site-header');
    const navLinks = Array.from(document.querySelectorAll('.nav-links > li > a'));
    const mobileNavLinks = Array.from(document.querySelectorAll('.mobile-nav-links > a'));
    const sections = navLinks
      .map((link) => {
        const href = link.getAttribute('href');
        return href && href.startsWith('#') ? document.querySelector(href) : null;
      })
      .filter(Boolean);

    const onScroll = () => {
      if (header) {
        header.classList.toggle('is-scrolled', global.scrollY > 18);
      }

      const scrollPos = global.scrollY + 140;
      let activeId = '';

      for (const section of sections) {
        if (
          section.offsetTop <= scrollPos &&
          section.offsetTop + section.offsetHeight > scrollPos
        ) {
          activeId = `#${section.id}`;
          break;
        }
      }

      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link.getAttribute('href') === activeId);
      });

      const mobileActiveId = activeId || '#home';
      mobileNavLinks.forEach((link) => {
        link.classList.toggle(
          'is-active',
          link.getAttribute('href') === mobileActiveId
        );
      });
    };

    global.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initMobileDrawer() {
    const toggleBtn = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    const closeBtn = document.getElementById('drawer-close');
    const backdrop = document.getElementById('drawer-backdrop');
    const drawerLinks = drawer ? drawer.querySelectorAll('a') : [];
    const utils = TBA.utils;

    if (!toggleBtn || !drawer) return;

    const setOpen = (isOpen) => {
      drawer.classList.toggle('is-open', isOpen);
      drawer.setAttribute('aria-hidden', String(!isOpen));
      toggleBtn.setAttribute('aria-expanded', String(isOpen));

      if (isOpen) {
        utils?.lockScroll('mobile-drawer');
        if (closeBtn) closeBtn.focus();
      } else {
        utils?.unlockScroll('mobile-drawer');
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
        utils?.unlockScroll('mobile-drawer');
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
        setOpen(false);
      }
    });
  }

  function initMobileQuickBar() {
    const scrollTopBtn = document.getElementById('scroll-top-btn');
    if (!scrollTopBtn) return;

    const updateScrollState = () => {
      const isScrolled = global.scrollY > 180;
      scrollTopBtn.classList.toggle('is-visible', isScrolled);
      scrollTopBtn.setAttribute('aria-hidden', String(!isScrolled));
      scrollTopBtn.tabIndex = isScrolled ? 0 : -1;
    };

    scrollTopBtn.addEventListener('click', () => {
      global.scrollTo({ top: 0, behavior: 'smooth' });
    });

    global.addEventListener('scroll', updateScrollState, { passive: true });
    updateScrollState();
  }

  function initMoreMenus() {
    const moreWrap = document.getElementById('nav-more-wrap');
    const desktopTrigger = document.getElementById('desktop-more-trigger');
    const desktopPanel = document.getElementById('desktop-more-panel');
    const mobileTrigger = document.getElementById('mobile-more-trigger');
    const mobilePanel = document.getElementById('mobile-more-panel');

    desktopTrigger?.addEventListener('click', (event) => {
      event.stopPropagation();
      const willOpen = desktopPanel ? desktopPanel.hidden : false;
      setDesktopMoreOpen(willOpen);
    });

    desktopPanel?.querySelectorAll('a.more-menu-item').forEach((link) => {
      link.addEventListener('click', () => setDesktopMoreOpen(false));
    });

    document.addEventListener('click', (event) => {
      if (desktopPanel && !desktopPanel.hidden && moreWrap && !moreWrap.contains(event.target)) {
        setDesktopMoreOpen(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      const threadPanel = document.getElementById('desktop-thread-panel');
      if (threadPanel && !threadPanel.hidden) return;
      if (desktopPanel && !desktopPanel.hidden) {
        setDesktopMoreOpen(false);
        desktopTrigger?.focus();
      }
    });

    mobileTrigger?.addEventListener('click', (event) => {
      event.stopPropagation();
      if (!mobilePanel) return;
      const willOpen = mobilePanel.hidden;
      mobilePanel.hidden = !willOpen;
      mobileTrigger.setAttribute('aria-expanded', String(willOpen));
    });

    // Highlight current subpage inside desktop More & mobile More lists
    const currentFile = (global.location.pathname || '').split('/').pop();
    if (currentFile && currentFile !== 'index.html') {
      document
        .querySelectorAll('.more-menu-item[href], .mobile-more-link[href]')
        .forEach((link) => {
          const hrefFile = (link.getAttribute('href') || '').split('/').pop();
          link.classList.toggle('is-active', hrefFile === currentFile);
        });
    }
  }

  function initNavigation() {
    initHeaderAndNavigation();
    initMobileDrawer();
    initMoreMenus();
    initMobileQuickBar();
  }

  TBA.navigation = {
    init: initNavigation,
    closeMore: () => setDesktopMoreOpen(false),
  };
})(window);
