/* ==========================================================================
   THREADS BY ANSHIKA — Admin Panel Controller, Hash Router & Firestore Seeder
   ========================================================================== */

(function (global) {
  'use strict';

  const ADMIN = (global.TBA_ADMIN = global.TBA_ADMIN || {});

  const ROUTE_META = {
    dashboard: {
      title: 'Dashboard Overview',
      subtitle: 'Overview of your handmade showcase catalogue',
    },
    products: {
      title: 'Products Manager',
      subtitle: 'Add, edit, price, duplicate, and organize embroidered keepsakes',
    },
    categories: {
      title: 'Categories Manager',
      subtitle: 'Manage storefront tabs, labels, category thumbnails, and ordering',
    },
    gallery: {
      title: 'Gallery Manager',
      subtitle: 'Upload showcase photographs, studio video reels, and captions',
    },
    feedback: {
      title: 'Feedback Manager',
      subtitle: 'Review, approve, reject, feature, or delete customer feedback',
    },
    homepage: {
      title: 'Homepage Manager',
      subtitle: 'Customize hero headlines, spotlight banners, announcements, and featured items',
    },
    settings: {
      title: 'Website Settings',
      subtitle: 'Update brand title, WhatsApp, Instagram, Email, and footer details',
    },
    profile: {
      title: 'Admin Profile',
      subtitle: 'Authorized Firebase Admin session, security status, and sign out',
    },
  };

  function setupUIHelpers() {
    let toastTimer = null;
    const toastEl = document.getElementById('admin-toast');

    const openModal = (id) => {
      const modal = document.getElementById(id);
      if (!modal) return;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
    };

    const closeModal = (id) => {
      const modal = document.getElementById(id);
      if (!modal) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
    };

    const toast = (message, isError = false) => {
      if (!toastEl) return;
      clearTimeout(toastTimer);
      toastEl.textContent = message;
      toastEl.classList.toggle('is-error', Boolean(isError));
      toastEl.hidden = false;
      toastTimer = setTimeout(() => {
        toastEl.hidden = true;
      }, 3600);
    };

    document.addEventListener('click', (event) => {
      const closeTarget = event.target.closest('[data-close-modal]');
      if (closeTarget) {
        closeModal(closeTarget.getAttribute('data-close-modal'));
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        document.querySelectorAll('.admin-modal.is-open').forEach((m) => closeModal(m.id));
      }
    });

    ADMIN.ui = { openModal, closeModal, toast };
  }

  function renderDashboard() {
    const products = ADMIN.state?.products || [];
    const categories = (ADMIN.state?.categories || []).filter((c) => c.id !== 'all');
    const gallery = ADMIN.state?.gallery || [];

    const publishedCount = products.filter((p) => p.status !== 'draft' && p.visible !== false).length;
    const visibleCats = categories.filter((c) => c.visible !== false).length;
    const featuredGallery = gallery.filter((g) => g.featured).length;
    const featuredProducts = products.filter((p) => p.featured).length;
    const bestSellers = products.filter((p) => p.bestSeller).length;
    const feedback = ADMIN.state?.feedback || [];
    const pendingFeedback = feedback.filter((f) => (f.status || 'pending') === 'pending').length;

    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };

    setText('kpi-products', String(products.length));
    setText('kpi-products-meta', `${publishedCount} published`);
    setText('kpi-categories', String(categories.length));
    setText('kpi-categories-meta', `${visibleCats} visible`);
    setText('kpi-gallery', String(gallery.length));
    setText('kpi-gallery-meta', `${featuredGallery} featured`);
    setText('kpi-featured', String(featuredProducts));
    setText('kpi-bestsellers-meta', `${bestSellers} best sellers`);
    setText('kpi-feedback', String(feedback.length));
    setText('kpi-feedback-meta', `${pendingFeedback} pending review`);

    const badgeEl = document.getElementById('sidebar-feedback-badge');
    if (badgeEl) {
      badgeEl.textContent = String(pendingFeedback);
      badgeEl.hidden = pendingFeedback === 0;
    }

    const recentList = document.getElementById('dashboard-recent-products');
    if (!recentList) return;
    recentList.innerHTML = '';

    const toMillis = (ts) => {
      if (!ts) return 0;
      if (typeof ts.toMillis === 'function') return ts.toMillis();
      if (typeof ts.seconds === 'number') return ts.seconds * 1000;
      return Number(ts) || 0;
    };

    const escape = global.TBA.utils.escapeHtml;
    const sorted = [...products]
      .sort((a, b) => {
        const diff = toMillis(b.updatedAt || b.createdAt) - toMillis(a.updatedAt || a.createdAt);
        return diff !== 0 ? diff : (a.order ?? 999) - (b.order ?? 999);
      })
      .slice(0, 6);

    if (!sorted.length) {
      recentList.innerHTML =
        '<li class="recent-item"><span>No products in Firestore yet. Click "Seed Initial Data" to migrate your existing catalogue.</span></li>';
      return;
    }

    sorted.forEach((p) => {
      const li = document.createElement('li');
      li.className = 'recent-item';
      const thumb = p.image || (Array.isArray(p.images) && p.images[0]) || 'images/logo.jpeg';
      const title = p.name || p.title || p.id;
      li.innerHTML = `
        <img src="${escape(thumb)}" alt="${escape(title)}" width="44" height="44">
        <div class="recent-item-meta">
          <strong>${escape(title)}</strong>
          <span>${escape(p.categoryLabel || p.category || '')}${p.price ? ` &bull; ${escape(p.price)}` : ''}</span>
        </div>
        <span class="badge-pill ${p.status === 'draft' ? 'is-draft' : 'is-published'}">${p.status === 'draft' ? 'Draft' : 'Published'}</span>
      `;
      recentList.appendChild(li);
    });
  }

  const DEFAULT_CATEGORY_IMAGES = {
    birthday: 'images/birthday-hoop.jpeg',
    wedding: 'images/couple-hoop.jpeg',
    photo: 'images/photo-hoop.jpeg',
    anniversary: 'images/anniversary-hoop.jpeg',
    name: 'images/personalised-hoop.jpeg',
    custom: 'images/custom-hoop.jpeg',
  };

  function getDefaultCategoryMeta(catId, catalog) {
    const firstMatch = (catalog || []).find((p) => p.category === catId);
    return {
      image: DEFAULT_CATEGORY_IMAGES[catId] || firstMatch?.image || 'images/logo.jpeg',
      description: firstMatch?.shortDescription || '',
    };
  }

  async function migrateMissingWebsiteData(db, snaps, forceVerify = false) {
    const productsSnap = snaps.productsSnap;
    const categoriesSnap = snaps.categoriesSnap;
    const gallerySnap = snaps.gallerySnap;
    const settingsSnap = snaps.settingsSnap;

    const existingProductIds = new Set(productsSnap.docs.map((d) => d.id));
    const existingCategoryIds = new Set(categoriesSnap.docs.map((d) => d.id));
    const existingGalleryIds = new Set(gallerySnap.docs.map((d) => d.id));
    const settingsExists =
      typeof settingsSnap.exists === 'function' ? settingsSnap.exists() : Boolean(settingsSnap.exists);
    const settingsData = settingsExists ? settingsSnap.data() : {};

    const needCategories = forceVerify || !settingsData?.categoriesBaselineSeeded;
    const needProducts = forceVerify || !settingsData?.productsBaselineSeeded;
    const needGallery = forceVerify || !settingsData?.galleryBaselineSeeded;
    const needSettings = forceVerify || !settingsData?.settingsBaselineSeeded;

    if (!needCategories && !needProducts && !needGallery && !needSettings) {
      return { migratedWrites: 0, didMigrate: false };
    }

    const batch = db.batch();
    const now = Date.now();
    const catalog = Array.isArray(global.PRODUCTS_CATALOG) ? global.PRODUCTS_CATALOG : [];
    let writeCount = 0;

    if (needCategories) {
      (global.PRODUCT_CATEGORIES || [])
        .filter((c) => c && c.id && c.id !== 'all')
        .forEach((cat, idx) => {
          if (existingCategoryIds.has(cat.id)) return;
          const meta = getDefaultCategoryMeta(cat.id, catalog);
          batch.set(
            db.collection('categories').doc(cat.id),
            {
              id: cat.id,
              label: cat.label,
              description: cat.description || meta.description,
              image: cat.image || meta.image,
              order: cat.order ?? idx + 1,
              visible: cat.visible !== false,
              updatedAt: now,
            },
            { merge: true }
          );
          writeCount += 1;
        });
    }

    if (needProducts) {
      catalog.forEach((prod, idx) => {
        if (!prod || !prod.id || existingProductIds.has(prod.id)) return;
        batch.set(
          db.collection('products').doc(prod.id),
          {
            ...prod,
            order: prod.order ?? idx + 1,
            status: prod.status || 'published',
            visible: prod.visible !== false,
            featured: Boolean(prod.featured),
            bestSeller: Boolean(prod.bestSeller),
            updatedAt: now,
          },
          { merge: true }
        );
        writeCount += 1;
      });
    }

    if (needGallery) {
      (global.GALLERY_ITEMS || []).forEach((item, idx) => {
        const docId = item.id || `gal-seed-${idx + 1}`;
        if (existingGalleryIds.has(docId)) return;
        const seedTs = item.createdAt || 1700000000000 - idx * 1000;
        batch.set(
          db.collection('gallery').doc(docId),
          {
            ...item,
            id: docId,
            type: item.type || 'image',
            order: item.order ?? idx + 1,
            visible: item.visible !== false,
            featured: Boolean(item.featured),
            createdAt: seedTs,
            uploadedAt: seedTs,
            updatedAt: now,
          },
          { merge: true }
        );
        writeCount += 1;
      });

      if (global.GALLERY_VIDEO && global.GALLERY_VIDEO.videoSrc && !existingGalleryIds.has('gal-studio-video')) {
        const videoSeedTs = 1700000000000 - ((global.GALLERY_ITEMS || []).length + 1) * 1000;
        batch.set(
          db.collection('gallery').doc('gal-studio-video'),
          {
            id: 'gal-studio-video',
            type: 'video',
            src: global.GALLERY_VIDEO.videoSrc,
            poster: global.GALLERY_VIDEO.poster || 'images/gallery-video-poster.jpg',
            alt: global.GALLERY_VIDEO.posterAlt || 'Studio craft reel',
            tag: global.GALLERY_VIDEO.tag || '✿ Studio Craft Reel',
            captionTitle: global.GALLERY_VIDEO.title || 'A Closer Look at the Art of Embroidery',
            lightboxTitle: global.GALLERY_VIDEO.title || 'Studio Craft Reel',
            lightboxDesc: global.GALLERY_VIDEO.description || '',
            category: 'studio',
            order: (global.GALLERY_ITEMS || []).length + 1,
            visible: true,
            featured: true,
            createdAt: videoSeedTs,
            uploadedAt: videoSeedTs,
            updatedAt: now,
          },
          { merge: true }
        );
        writeCount += 1;
      }
    }

    const cfg = global.SITE_CONFIG || {};
    const defaultSettingsPayload = {
      logoPath: cfg.logoPath || 'images/logo.jpeg',
      brandName: cfg.brandName || 'Threads by Anshika',
      brandSubtitle: cfg.brandSubtitle || 'Handmade Embroidery Studio',
      drawerSubtitle: cfg.drawerSubtitle || 'MADE WITH LOVE',
      footerTagline: cfg.footerTagline || 'Handmade with love, stitched for memories. ♡',
      heroEyebrow: 'Stitched from the heart',
      heroTitleLine1: 'Little Threads,',
      heroTitleEm: 'Beautiful Memories.',
      heroDescription:
        'Thoughtful handmade embroidery hoops and personalised keepsakes, crafted stitch by stitch to celebrate birthdays, weddings, anniversaries and the people you hold dear.',
      heroMainImage: 'images/photo-hoop.jpeg',
      heroSecondaryImage: 'images/birthday-hoop.jpeg',
      announcementItems: [
        'HANDMADE WITH LOVE',
        'PERSONALISED EMBROIDERY KEEPSAKES',
        'CUSTOM BIRTHDAY, WEDDING & ANNIVERSARY HOOPS',
        'BESPOKE GIFT ENQUIRIES VIA WHATSAPP',
      ],
      storyKicker: 'THE HEART BEHIND EVERY STITCH',
      storyTitleLine1: 'Made by Hand.',
      storyTitleLine2: 'Made From the Heart.',
      storyIntro:
        'Welcome to Threads by Anshika — where delicate threads, colourful embroidery and heartfelt memories come together to create meaningful handmade keepsakes. Every piece is thoughtfully crafted with love, patience and attention to detail.',
      storyQuote: 'The finest gifts are the ones that hold a memory.',
      whatsappNumber: cfg.whatsappNumber || '',
      whatsappDisplay: cfg.whatsappDisplay || '',
      whatsappDefaultMessage: cfg.whatsappDefaultMessage || '',
      instagramUrl: cfg.instagramUrl || '',
      instagramDisplay: cfg.instagramDisplay || '',
      email: cfg.email || '',
      emailDisplay: cfg.emailDisplay || '',
      featuredProductIds: Array.isArray(settingsData?.featuredProductIds)
        ? settingsData.featuredProductIds
        : [],
    };

    const settingsPatch = {
      categoriesBaselineSeeded: true,
      productsBaselineSeeded: true,
      galleryBaselineSeeded: true,
      settingsBaselineSeeded: true,
      updatedAt: now,
    };

    Object.entries(defaultSettingsPayload).forEach(([k, v]) => {
      if (settingsData[k] === undefined || settingsData[k] === null || settingsData[k] === '') {
        settingsPatch[k] = v;
      }
    });

    batch.set(db.collection('websiteSettings').doc('main'), settingsPatch, { merge: true });
    writeCount += 1;

    await batch.commit();
    return { migratedWrites: writeCount, didMigrate: true };
  }

  async function seedInitialDataToFirestore() {
    const db = global.TBA.firebase.get()?.db;
    if (!db) return;

    const seedBtn = document.getElementById('seed-firestore-btn');
    if (seedBtn) {
      seedBtn.disabled = true;
      seedBtn.textContent = 'Syncing...';
    }

    try {
      const [productsSnap, categoriesSnap, gallerySnap, settingsSnap] = await Promise.all([
        db.collection('products').get(),
        db.collection('categories').get(),
        db.collection('gallery').get(),
        db.collection('websiteSettings').doc('main').get(),
      ]);

      const res = await migrateMissingWebsiteData(
        db,
        { productsSnap, categoriesSnap, gallerySnap, settingsSnap },
        true
      );
      await ADMIN.reloadAll();
      ADMIN.ui.toast(
        res.migratedWrites > 1
          ? `Verified & synced missing existing items (${res.migratedWrites} records).`
          : 'All existing website products, categories, gallery & settings are verified in Firestore.'
      );
    } catch (err) {
      ADMIN.ui.toast(err.message || 'Verification/sync failed.', true);
    } finally {
      if (seedBtn) {
        seedBtn.disabled = false;
        seedBtn.textContent = 'Verify & Sync Content';
      }
    }
  }

  function bootstrapAdminApp() {
    setupUIHelpers();
    ADMIN.state = { products: [], categories: [], gallery: [], feedback: [], settings: null };

    const productsCtrl = ADMIN.products.init();
    const categoriesCtrl = ADMIN.categories.init();
    const galleryCtrl = ADMIN.gallery.init();
    const feedbackCtrl = ADMIN.feedback?.init();
    const contentCtrl = ADMIN.content.init();

    const sidebar = document.getElementById('admin-sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    const mobileBtn = document.getElementById('mobile-sidebar-btn');

    const closeSidebar = () => {
      sidebar?.classList.remove('is-open');
      backdrop?.classList.remove('is-open');
      mobileBtn?.setAttribute('aria-expanded', 'false');
    };

    const openSidebar = () => {
      sidebar?.classList.add('is-open');
      backdrop?.classList.add('is-open');
      mobileBtn?.setAttribute('aria-expanded', 'true');
    };

    mobileBtn?.addEventListener('click', () => {
      if (sidebar?.classList.contains('is-open')) closeSidebar();
      else openSidebar();
    });
    backdrop?.addEventListener('click', closeSidebar);

    const navigateToRoute = (rawHash) => {
      let cleaned = (rawHash || global.location.hash || '#dashboard')
        .replace(/^#/, '')
        .trim()
        .toLowerCase();
      if (cleaned === 'content') cleaned = 'homepage';
      const route = ROUTE_META[cleaned] ? cleaned : 'dashboard';

      document.querySelectorAll('[data-route]').forEach((link) => {
        link.classList.toggle('is-active', link.getAttribute('data-route') === route);
      });
      document.querySelectorAll('[data-view]').forEach((section) => {
        section.hidden = section.getAttribute('data-view') !== route;
      });

      const titleEl = document.getElementById('admin-page-title');
      const subtitleEl = document.getElementById('admin-page-subtitle');
      if (titleEl) titleEl.textContent = ROUTE_META[route].title;
      if (subtitleEl) subtitleEl.textContent = ROUTE_META[route].subtitle;
      closeSidebar();
    };

    global.addEventListener('hashchange', () => navigateToRoute(global.location.hash));

    const ensureBaselineCategoriesInFirestore = async (db, currentCats = [], currentSettings = null) => {
      if (currentSettings?.categoriesBaselineSeeded) return currentCats;

      const staticCats = (global.PRODUCT_CATEGORIES || []).filter((c) => c && c.id && c.id !== 'all');
      if (!staticCats.length) return currentCats;

      const existingIds = new Set(currentCats.map((c) => c.id));
      const now = Date.now();
      const batch = db.batch();
      const merged = [...currentCats];
      let addedCount = 0;

      staticCats.forEach((cat, idx) => {
        if (!existingIds.has(cat.id)) {
          const docData = {
            id: cat.id,
            label: cat.label,
            description: cat.description || '',
            image: cat.image || 'images/logo.jpeg',
            order: cat.order ?? idx + 1,
            visible: cat.visible !== false,
            updatedAt: now,
          };
          batch.set(db.collection('categories').doc(cat.id), docData, { merge: true });
          merged.push(docData);
          addedCount += 1;
        }
      });

      batch.set(
        db.collection('websiteSettings').doc('main'),
        { categoriesBaselineSeeded: true, updatedAt: now },
        { merge: true }
      );

      await batch.commit();
      if (ADMIN.state) {
        ADMIN.state.settings = { ...(ADMIN.state.settings || {}), categoriesBaselineSeeded: true };
      }
      if (addedCount > 0) {
        merged.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
      }
      return merged;
    };

    ADMIN.ensureBaselineCategories = ensureBaselineCategoriesInFirestore;

    ADMIN.reloadAll = async () => {
      const db = global.TBA.firebase.get()?.db;
      if (!db) return;

      try {
        let [productsSnap, categoriesSnap, gallerySnap, settingsSnap, feedbackSnap] = await Promise.all([
          db.collection('products').get(),
          db.collection('categories').get(),
          db.collection('gallery').get(),
          db.collection('websiteSettings').doc('main').get(),
          db.collection('feedback').get().catch(() => ({ docs: [] })),
        ]);

        // Automatically migrate existing static website data into Firestore on first load
        // without duplicating or overwriting existing Firestore records
        const mig = await migrateMissingWebsiteData(
          db,
          { productsSnap, categoriesSnap, gallerySnap, settingsSnap },
          false
        );

        if (mig.didMigrate) {
          [productsSnap, categoriesSnap, gallerySnap, settingsSnap] = await Promise.all([
            db.collection('products').get(),
            db.collection('categories').get(),
            db.collection('gallery').get(),
            db.collection('websiteSettings').doc('main').get(),
          ]);
        }

        ADMIN.state.products = productsSnap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

        const settingsExists =
          typeof settingsSnap.exists === 'function' ? settingsSnap.exists() : Boolean(settingsSnap.exists);
        ADMIN.state.settings = settingsExists ? settingsSnap.data() : null;

        let fetchedCategories = categoriesSnap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

        fetchedCategories = await ensureBaselineCategoriesInFirestore(
          db,
          fetchedCategories,
          ADMIN.state.settings
        );
        ADMIN.state.categories = fetchedCategories;

        ADMIN.state.gallery = global.TBA.utils.sortGalleryNewestFirst(
          gallerySnap.docs.map((d) => ({ id: d.id, ...d.data() }))
        );

        const parseMs = global.TBA.utils.parseTimestampMs;
        ADMIN.state.feedback = (feedbackSnap?.docs || [])
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => parseMs(b.createdAt || b.updatedAt) - parseMs(a.createdAt || a.updatedAt));

        const statusEl = document.getElementById('migration-status-text');
        if (statusEl) {
          statusEl.textContent = `Verified & synced in Firestore: ${ADMIN.state.products.length} products, ${ADMIN.state.categories.filter((c) => c.id !== 'all').length} categories, and ${ADMIN.state.gallery.length} gallery media items.`;
        }

        renderDashboard();
        productsCtrl.render();
        categoriesCtrl.render();
        galleryCtrl.render();
        feedbackCtrl?.render?.();
        contentCtrl.render();
      } catch (err) {
        ADMIN.ui.toast(err.message || 'Failed to load Firestore data.', true);
      }
    };

    document.querySelectorAll('[data-quick-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-quick-action');
        if (action === 'add-product') {
          global.location.hash = '#products';
          productsCtrl.openNew();
        } else if (action === 'add-category') {
          global.location.hash = '#categories';
          categoriesCtrl.openNew();
        } else if (action === 'upload-gallery') {
          global.location.hash = '#gallery';
          galleryCtrl.openNew();
        } else if (action === 'open-feedback') {
          global.location.hash = '#feedback';
        } else if (action === 'edit-homepage' || action === 'edit-content') {
          global.location.hash = '#homepage';
        } else if (action === 'edit-settings') {
          global.location.hash = '#settings';
        } else if (action === 'open-profile') {
          global.location.hash = '#profile';
        }
      });
    });

    document.getElementById('seed-firestore-btn')?.addEventListener('click', seedInitialDataToFirestore);
    document.getElementById('refresh-data-btn')?.addEventListener('click', () => ADMIN.reloadAll());

const ADMIN_DISPLAY_NAMES = {
  'TZ3f7HvwxbdAJzOSKdd7fq808Gy1': 'Munendra (Admin)',
  'mHa0vUDCG2bUYhegvnSYN26YKxl2': 'Anshika (Admin)'
};

const populateProfileView = (adminProfile) => {
  const nameEl = document.getElementById('profile-name');
  const emailEl = document.getElementById('profile-email');
  const uidEl = document.getElementById('profile-uid');
  const projectEl = document.getElementById('profile-project');

  const adminName = ADMIN_DISPLAY_NAMES[adminProfile?.uid]
    || adminProfile?.displayName
    || 'Authorized Admin';

  if (nameEl) nameEl.textContent = adminName;
  if (emailEl) emailEl.textContent = adminProfile?.email || '—';
  if (uidEl) uidEl.textContent = adminProfile?.uid || '—';
  if (projectEl) projectEl.textContent = global.FIREBASE_CONFIG?.projectId || 'threads-by-anshika';
};

    document.getElementById('profile-reset-password-btn')?.addEventListener('click', async () => {
      const fb = global.TBA.firebase.get();
      const email = document.getElementById('profile-email')?.textContent?.trim();
      if (!fb?.auth || !email || email === '—') return;
      try {
        await fb.auth.sendPasswordResetEmail(email);
        ADMIN.ui.toast(`Password reset link sent to ${email}.`);
      } catch (err) {
        ADMIN.ui.toast(err.message || 'Could not send password reset email.', true);
      }
    });
  

    document.getElementById('profile-logout-btn')?.addEventListener('click', async () => {
      const fb = global.TBA.firebase.get();
      if (!fb?.auth) return;
      await fb.auth.signOut();
      ADMIN.ui?.toast('Signed out of Admin Studio.');
    });

    ADMIN.auth.init(
      async (adminProfile) => {
        populateProfileView(adminProfile);
        const currentHash = (global.location.hash || '').replace(/^#/, '').trim().toLowerCase();
        const mappedHash = currentHash === 'content' ? 'homepage' : currentHash;
        if (!ROUTE_META[mappedHash]) {
          global.location.hash = '#dashboard';
        } else if (currentHash === 'content') {
          global.location.hash = '#homepage';
        }
        navigateToRoute(global.location.hash);
        await ADMIN.reloadAll();
      },
      () => {
        ADMIN.state = { products: [], categories: [], gallery: [], feedback: [], settings: null };
      }
    );
  }

  document.addEventListener('DOMContentLoaded', bootstrapAdminApp);
})(window);
