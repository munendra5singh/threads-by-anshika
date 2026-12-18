/* ==========================================================================
   THREADS BY ANSHIKA — Keepsake Gallery Grid, Toggle & Lazy Video Reel
   ========================================================================== */

(function (global) {
  'use strict';

  const TBA = (global.TBA = global.TBA || {});

  function renderGalleryTiles(mosaic) {
    const utils = TBA.utils;
    const rawItems = Array.isArray(global.GALLERY_ITEMS) ? global.GALLERY_ITEMS : [];
    const items = utils.sortGalleryNewestFirst(
      rawItems.filter((item) => item && item.visible !== false)
    );
    if (!mosaic) return;

    mosaic.innerHTML = '';

    items.forEach((item) => {
      const figure = document.createElement('figure');
      figure.className = `gallery-tile${item.layoutClass ? ` ${item.layoutClass}` : ''} reveal`;

      const widthAttr = item.width ? ` width="${item.width}"` : '';
      const heightAttr = item.height ? ` height="${item.height}"` : '';
      const productAttr = item.productId
        ? ` data-product-id="${utils.escapeHtml(item.productId)}"`
        : '';

      const isVideo = item.type === 'video';
      const thumbSrc = isVideo ? (item.poster || 'images/gallery-video-poster.jpg') : item.src;
      const triggerAttr = isVideo
        ? `data-video-src-item="${utils.escapeHtml(item.src)}" data-video-title="${utils.escapeHtml(item.lightboxTitle || item.captionTitle || 'Studio Craft Reel')}" data-video-desc="${utils.escapeHtml(item.lightboxDesc || '')}"`
        : `data-lightbox-src="${utils.escapeHtml(item.src)}" data-lightbox-title="${utils.escapeHtml(item.lightboxTitle || item.captionTitle)}" data-lightbox-desc="${utils.escapeHtml(item.lightboxDesc || '')}"${productAttr}`;

      figure.innerHTML = `
        <button
          class="gallery-btn"
          type="button"
          ${triggerAttr}>
          <img
            src="${utils.escapeHtml(thumbSrc)}"
            alt="${utils.escapeHtml(item.alt || item.captionTitle)}"
            loading="lazy"${widthAttr}${heightAttr}>
          <figcaption class="gallery-overlay">
            <span class="gallery-tag">${utils.escapeHtml(item.tag || (isVideo ? 'Video Reel' : 'Keepsake'))}</span>
            <strong>${utils.escapeHtml(item.captionTitle || '')}</strong>
            <span class="gallery-hint">${isVideo ? 'Tap to play reel &#9654;' : 'Tap to view full size &#8599;'}</span>
          </figcaption>
        </button>
      `;

      mosaic.appendChild(figure);
    });
  }

  let galleryToggleBound = false;
  let isGalleryExpanded = false;

  function updateGalleryTilesVisibility(mosaic, animateNewlyShown = false) {
    const config = global.SITE_CONFIG || {};
    const tiles = Array.from(mosaic.querySelectorAll('.gallery-tile'));
    const toggleWrap = document.getElementById('gallery-toggle-wrap');
    const toggleBtn = document.getElementById('gallery-toggle-btn');
    const toggleLabel = toggleBtn ? toggleBtn.querySelector('.toggle-label') : null;

    if (!tiles.length || !toggleWrap || !toggleBtn || !toggleLabel) {
      if (toggleWrap) toggleWrap.classList.add('is-hidden');
      return;
    }

    const desktopLimit = Number(config.galleryDesktopInitialCount) || 6;
    const mobileLimit = Number(config.galleryMobileInitialCount) || 4;
    const limit = global.innerWidth >= 960 ? desktopLimit : mobileLimit;
    const hasMore = tiles.length > limit;

    tiles.forEach((tile, index) => {
      const shouldCollapse = !isGalleryExpanded && index >= limit;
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
    toggleBtn.setAttribute('aria-expanded', String(isGalleryExpanded));
    toggleLabel.textContent = isGalleryExpanded ? 'Show Less' : 'Show More';
  }

  function initGalleryToggle(mosaic) {
    const toggleBtn = document.getElementById('gallery-toggle-btn');

    if (!galleryToggleBound && toggleBtn) {
      galleryToggleBound = true;
      toggleBtn.addEventListener('click', () => {
        const wasExpanded = isGalleryExpanded;
        isGalleryExpanded = !isGalleryExpanded;
        updateGalleryTilesVisibility(mosaic, !wasExpanded);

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
      global.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => updateGalleryTilesVisibility(mosaic, false), 120);
      });
    }

    updateGalleryTilesVisibility(mosaic, false);
  }

  let videoBound = false;

  function syncGalleryVideoFeature() {
    const videoData = global.GALLERY_VIDEO || null;
    const video = document.getElementById('gallery-video-player');
    if (!videoData) return;

    const posterImg = document.querySelector('#gallery-video-open-btn img');
    const durationPill = document.querySelector('#gallery-video-open-btn .video-duration-pill');
    if (posterImg && videoData.poster) {
      posterImg.src = videoData.poster;
      if (videoData.posterAlt) posterImg.alt = videoData.posterAlt;
    }
    if (durationPill && videoData.durationLabel) {
      durationPill.textContent = videoData.durationLabel;
    }
    if (video && videoData.videoSrc) {
      video.setAttribute('data-video-src', videoData.videoSrc);
      if (videoData.poster) video.setAttribute('poster', videoData.poster);
    }
  }

  function initGalleryVideo() {
    const utils = TBA.utils;
    const modal = document.getElementById('video-lightbox');
    const backdrop = document.getElementById('video-lightbox-backdrop');
    const closeBtn = document.getElementById('video-lightbox-close');
    const video = document.getElementById('gallery-video-player');
    const modalTitle = document.getElementById('video-modal-title');

    syncGalleryVideoFeature();
    if (!modal || !video || videoBound) return;
    videoBound = true;

    let lastFocused = null;
    let currentVideoSrc = '';

    const openVideoModal = (customSrc = null, customTitle = null) => {
      lastFocused = document.activeElement;
      const targetSrc = customSrc || video.getAttribute('data-video-src');
      if (targetSrc && currentVideoSrc !== targetSrc) {
        video.src = targetSrc;
        video.load();
        currentVideoSrc = targetSrc;
      }
      if (modalTitle) {
        modalTitle.textContent = customTitle || 'A Closer Look at the Art of Embroidery';
      }
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      utils.lockScroll('video-lightbox');
      closeBtn?.focus();

      const playAttempt = video.play();
      if (playAttempt && typeof playAttempt.catch === 'function') {
        playAttempt.catch(() => {
          // Native video controls remain available if autoplay is paused
        });
      }
    };

    const closeVideoModal = () => {
      if (!modal.classList.contains('is-open')) return;
      video.pause();
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      utils.unlockScroll('video-lightbox');
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    };

    document.addEventListener('click', (event) => {
      const staticTrigger = event.target.closest('[data-video-trigger]');
      if (staticTrigger) {
        openVideoModal();
        return;
      }
      const galleryVideoTrigger = event.target.closest('[data-video-src-item]');
      if (galleryVideoTrigger) {
        openVideoModal(
          galleryVideoTrigger.getAttribute('data-video-src-item'),
          galleryVideoTrigger.getAttribute('data-video-title')
        );
      }
    });

    closeBtn?.addEventListener('click', closeVideoModal);
    backdrop?.addEventListener('click', closeVideoModal);

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && modal.classList.contains('is-open')) {
        closeVideoModal();
      }
    });
  }

  function initGallery() {
    const mosaic = document.getElementById('gallery-mosaic');
    if (mosaic) {
      renderGalleryTiles(mosaic);
      initGalleryToggle(mosaic);
    }
    initGalleryVideo();
  }

  function refreshGallery() {
    const mosaic = document.getElementById('gallery-mosaic');
    if (mosaic) {
      renderGalleryTiles(mosaic);
      updateGalleryTilesVisibility(mosaic, false);
    }
    syncGalleryVideoFeature();
  }

  TBA.gallery = {
    init: initGallery,
    refresh: refreshGallery,
  };
})(window);
