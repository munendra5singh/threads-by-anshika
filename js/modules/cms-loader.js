/* ==========================================================================
   THREADS BY ANSHIKA — Live Cloud Firestore CMS Loader
   ==========================================================================
   Loads live published products, categories, gallery items, and website
   settings from Firebase Cloud Firestore when FIREBASE_CONFIG is configured.
   Falls back seamlessly to static js/products.js, js/gallery-data.js, and
   js/config.js when offline or when Firebase is not yet configured.
   ========================================================================== */

(function (global) {
  'use strict';

  const TBA = (global.TBA = global.TBA || {});

  function applyWebsiteSettings(settings) {
    if (!settings || typeof settings !== 'object') return;
    const config = (global.SITE_CONFIG = global.SITE_CONFIG || {});

    const configKeys = [
      'brandName',
      'brandSubtitle',
      'drawerSubtitle',
      'footerTagline',
      'logoPath',
      'whatsappNumber',
      'whatsappDisplay',
      'phoneNumber',
      'phoneDisplay',
      'whatsappDefaultMessage',
      'instagramUrl',
      'instagramDisplay',
      'email',
      'emailDisplay',
    ];

    configKeys.forEach((key) => {
      if (typeof settings[key] === 'string' && settings[key].trim()) {
        const val = settings[key].trim();
        if (
          (key === 'email' || key === 'emailDisplay') &&
          val.toLowerCase() === 'singh2005munendra@gmail.com'
        ) {
          return;
        }
        config[key] = val;
      }
    });

    if (settings.shippingInfo && typeof settings.shippingInfo === 'object') {
      config.shippingInfo = {
        ...(config.shippingInfo || {}),
        ...Object.fromEntries(
          Object.entries(settings.shippingInfo).filter(
            ([, v]) => typeof v === 'string' && v.trim()
          )
        ),
      };
    }

    if (Array.isArray(settings.faqItems) && settings.faqItems.length) {
      const validFaqs = settings.faqItems.filter(
        (f) => f && typeof f.question === 'string' && f.question.trim() && typeof f.answer === 'string' && f.answer.trim()
      );
      if (validFaqs.length) {
        config.faqItems = validFaqs;
      }
    }

    if (Array.isArray(settings.featuredFeedbackIds)) {
      config.featuredFeedbackIds = settings.featuredFeedbackIds.filter(
        (id) => typeof id === 'string' && id.trim()
      );
    }

    TBA.pages?.refresh?.();
    TBA.pages?.refreshFeaturedFeedback?.();

    // Update Hero text & banner images if customized in Admin Panel
    const eyebrowEl = document.querySelector('.hero-eyebrow');
    if (eyebrowEl && settings.heroEyebrow) {
      eyebrowEl.textContent = settings.heroEyebrow;
    }

    const heroTitleEl = document.querySelector('.hero-title');
    if (heroTitleEl && (settings.heroTitleLine1 || settings.heroTitleEm)) {
      const line1 = settings.heroTitleLine1 || 'Little Threads,';
      const lineEm = settings.heroTitleEm || 'Beautiful Memories.';
      heroTitleEl.innerHTML = `${TBA.utils.escapeHtml(line1)}<br><em>${TBA.utils.escapeHtml(lineEm)}</em>`;
    }

    const heroDescEl = document.querySelector('.hero-description');
    if (heroDescEl && settings.heroDescription) {
      heroDescEl.textContent = settings.heroDescription;
    }

    const heroMainImg = document.querySelector('.hero-main-img');
    if (heroMainImg && settings.heroMainImage) {
      heroMainImg.src = settings.heroMainImage;
    }

    const heroSecondaryImg = document.querySelector('.hero-secondary-card img');
    if (heroSecondaryImg && settings.heroSecondaryImage) {
      heroSecondaryImg.src = settings.heroSecondaryImage;
    }

    // Update Brand Story Promotional section text cleanly (no HTML/CSS layout edits)
    const storyKicker = document.querySelector('#story .story-kicker');
    if (storyKicker && settings.storyKicker) {
      storyKicker.textContent = settings.storyKicker;
    }

    const storyTitle = document.querySelector('#story .story-title');
    if (storyTitle && (settings.storyTitleLine1 || settings.storyTitleLine2)) {
      const sLine1 = settings.storyTitleLine1 || 'Made by Hand.';
      const sLine2 = settings.storyTitleLine2 || 'Made From the Heart.';
      storyTitle.innerHTML = `${TBA.utils.escapeHtml(sLine1)}<br>${TBA.utils.escapeHtml(sLine2)}`;
    }

    const storyIntro = document.querySelector('#story .story-intro');
    if (storyIntro && settings.storyIntro) {
      storyIntro.textContent = settings.storyIntro;
    }

    const storyQuoteP = document.querySelector('#story .story-quote p');
    if (storyQuoteP && settings.storyQuote) {
      storyQuoteP.innerHTML = `<span class="quote-mark" aria-hidden="true">&#9825;</span> &ldquo;${TBA.utils.escapeHtml(settings.storyQuote)}&rdquo;`;
    }

    // Update Homepage Announcement Ribbon if managed in Admin Panel
    const announcementTrack = document.querySelector('.announcement-track');
    if (
      announcementTrack &&
      Array.isArray(settings.announcementItems) &&
      settings.announcementItems.length
    ) {
      announcementTrack.innerHTML = '';
      settings.announcementItems
        .filter((item) => typeof item === 'string' && item.trim())
        .forEach((text, index) => {
          if (index > 0) {
            const dot = document.createElement('span');
            dot.className = index >= 2 ? 'dot desktop-only' : 'dot';
            dot.setAttribute('aria-hidden', 'true');
            dot.textContent = '✿';
            announcementTrack.appendChild(dot);
          }
          const span = document.createElement('span');
          if (index >= 2) span.className = 'desktop-only';
          span.textContent = text.trim();
          announcementTrack.appendChild(span);
        });
    }

    TBA.contact?.init();
  }

  function snapExists(snap) {
    if (!snap) return false;
    return typeof snap.exists === 'function' ? snap.exists() : Boolean(snap.exists);
  }

  async function loadCmsFromFirestore() {
    const fb = TBA.firebase && (await TBA.firebase.init({ auth: false }));
    if (!fb || !fb.db) return;

    const db = fb.db;

    try {
      const [settingsSnap, categoriesSnap, productsSnap, gallerySnap] = await Promise.allSettled([
        db.collection('websiteSettings').doc('main').get(),
        db.collection('categories').where('visible', '==', true).get(),
        db
          .collection('products')
          .where('status', '==', 'published')
          .where('visible', '==', true)
          .get(),
        db.collection('gallery').where('visible', '==', true).get(),
      ]);

      let settingsData = null;
      if (settingsSnap.status === 'fulfilled' && snapExists(settingsSnap.value)) {
        settingsData = settingsSnap.value.data();
        applyWebsiteSettings(settingsData);
      }

      if (categoriesSnap.status === 'fulfilled' && !categoriesSnap.value.empty) {
        const fetchedCats = categoriesSnap.value.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        let combinedCats = fetchedCats;
        if (!settingsData?.categoriesBaselineSeeded && Array.isArray(global.PRODUCT_CATEGORIES)) {
          const byId = new Map(
            global.PRODUCT_CATEGORIES.filter((c) => c && c.id !== 'all').map((c, idx) => [
              c.id,
              { order: idx + 1, visible: true, ...c },
            ])
          );
          fetchedCats.forEach((c) => byId.set(c.id, c));
          combinedCats = Array.from(byId.values());
        }

        combinedCats.sort((a, b) => (a.order || 999) - (b.order || 999));

        const hasAll = combinedCats.some((c) => c.id === 'all');
        global.PRODUCT_CATEGORIES = hasAll
          ? combinedCats
          : [{ id: 'all', label: 'All Creations', order: 0, visible: true }, ...combinedCats];
      }

      if (productsSnap.status === 'fulfilled' && !productsSnap.value.empty) {
        const featuredIds = new Set(
          Array.isArray(settingsData?.featuredProductIds) ? settingsData.featuredProductIds : []
        );

        const fetchedProducts = productsSnap.value.docs.map((doc) => {
          const data = doc.data();
          const isFeatured = Boolean(data.featured || featuredIds.has(doc.id));
          return {
            id: doc.id,
            ...data,
            featured: isFeatured,
          };
        });

        let combinedProducts = fetchedProducts;
        if (!settingsData?.productsBaselineSeeded && Array.isArray(global.PRODUCTS_CATALOG)) {
          const byId = new Map(global.PRODUCTS_CATALOG.map((p) => [p.id, p]));
          fetchedProducts.forEach((p) => byId.set(p.id, p));
          combinedProducts = Array.from(byId.values());
        }

        combinedProducts.sort((a, b) => (a.order || 999) - (b.order || 999));
        global.PRODUCTS_CATALOG = combinedProducts;
      }

      if (gallerySnap.status === 'fulfilled' && !gallerySnap.value.empty) {
        const fetchedGallery = gallerySnap.value.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        const hasBaseline =
          Boolean(settingsData?.galleryBaselineSeeded) ||
          fetchedGallery.some((g) => String(g.id).startsWith('gal-seed-'));

        let combinedGallery = fetchedGallery;
        if (!hasBaseline && Array.isArray(global.GALLERY_ITEMS) && global.GALLERY_ITEMS.length) {
          const existingSrcs = new Set(fetchedGallery.map((g) => g.src).filter(Boolean));
          const fallbackItems = global.GALLERY_ITEMS.filter(
            (item) => item && item.visible !== false && !existingSrcs.has(item.src)
          );
          combinedGallery = [...fetchedGallery, ...fallbackItems];
        }

        const sortedGallery = TBA.utils.sortGalleryNewestFirst(combinedGallery);
        global.GALLERY_ITEMS = sortedGallery;

        const featuredVideo = sortedGallery.find((g) => g.type === 'video' && g.featured);
        if (featuredVideo) {
          global.GALLERY_VIDEO = {
            tag: featuredVideo.tag || '✿ Studio Craft Reel',
            title: featuredVideo.captionTitle || 'A Closer Look at the Art of Embroidery',
            description: featuredVideo.lightboxDesc || 'Every little detail, every delicate stitch, made with love.',
            poster: featuredVideo.poster || 'images/gallery-video-poster.jpg',
            posterAlt: featuredVideo.alt || 'Embroidery craft reel',
            videoSrc: featuredVideo.src,
            durationLabel: featuredVideo.durationLabel || 'Reel',
          };
        }
      }

      TBA.showcase?.refresh?.();
      TBA.productDetails?.refreshActive?.();
      TBA.customOrder?.refreshStyles?.();
      TBA.gallery?.refresh?.();
      TBA.lightbox?.refresh?.();

      // If visitor opened a deep link #product/<id>, refresh detail modal if needed
      if (global.location.hash.startsWith('#product/')) {
        const targetId = decodeURIComponent(global.location.hash.replace('#product/', ''));
        const detailView = document.getElementById('product-detail-view');
        if (detailView && !detailView.classList.contains('is-open')) {
          TBA.productDetails?.open?.(targetId, null, false);
        }
      }
    } catch (err) {
      console.warn('[CMS] Using local fallback data:', err);
    }
  }

  TBA.cmsLoader = {
    init: loadCmsFromFirestore,
    applyWebsiteSettings,
  };
})(window);
