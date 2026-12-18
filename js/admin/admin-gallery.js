/* ==========================================================================
   THREADS BY ANSHIKA — Admin Gallery & Video Media Management
   ==========================================================================
   Guarantees one unified Gallery collection:
   - Newly uploaded photos are appended with a fresh `createdAt` / `uploadedAt`
     timestamp so they appear at the TOP (newest first).
   - Existing / previously uploaded photos are NEVER overwritten or cleared.
   - Items are only removed when the admin explicitly clicks Delete.
   ========================================================================== */

(function (global) {
  'use strict';

  const ADMIN = (global.TBA_ADMIN = global.TBA_ADMIN || {});

  function initGallery() {
    const gridEl = document.getElementById('admin-gallery-grid');
    const filterSelect = document.getElementById('gallery-filter-visibility');
    const bulkInput = document.getElementById('gallery-bulk-upload');
    const addBtn = document.getElementById('add-gallery-btn');
    const progressWrap = document.getElementById('gallery-upload-progress');
    const progressStatus = document.getElementById('gallery-upload-status');
    const progressFill = document.getElementById('gallery-upload-fill');

    const form = document.getElementById('gallery-editor-form');
    const modalTitle = document.getElementById('gallery-modal-title');
    const idInput = document.getElementById('gal-id');
    const typeSelect = document.getElementById('gal-type');
    const orderInput = document.getElementById('gal-order');
    const fileInput = document.getElementById('gal-file');
    const srcInput = document.getElementById('gal-src');
    const posterGroup = document.getElementById('gal-poster-group');
    const posterInput = document.getElementById('gal-poster');
    const titleInput = document.getElementById('gal-title');
    const tagInput = document.getElementById('gal-tag');
    const categoryInput = document.getElementById('gal-category');
    const productSelect = document.getElementById('gal-product-id');
    const descInput = document.getElementById('gal-desc');
    const visibleCheck = document.getElementById('gal-visible');
    const featuredCheck = document.getElementById('gal-featured');

    const escape = global.TBA.utils.escapeHtml;
    const sortNewestFirst = global.TBA.utils.sortGalleryNewestFirst;
    const getGallery = () => sortNewestFirst(ADMIN.state?.gallery || []);

    let editingCreatedAt = null;
    let editingUploadedAt = null;
    let editingLayoutClass = '';

    const syncPosterVisibility = () => {
      if (posterGroup) {
        posterGroup.hidden = typeSelect?.value !== 'video';
      }
    };

    const populateProductLinks = () => {
      if (!productSelect) return;
      const prev = productSelect.value;
      const products = ADMIN.state?.products || [];
      productSelect.innerHTML = '<option value="">None</option>';
      products.forEach((p) => {
        const opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = p.name || p.title || p.id;
        productSelect.appendChild(opt);
      });
      if (prev && products.some((p) => p.id === prev)) {
        productSelect.value = prev;
      }
    };

    // Preserve existing baseline gallery photos in Firestore before adding new uploads
    // so previous items always remain visible below newly uploaded photos.
    const ensureBaselineGalleryInFirestore = async (db) => {
      const current = getGallery();
      const alreadySeeded =
        Boolean(ADMIN.state?.settings?.galleryBaselineSeeded) ||
        current.some((g) => String(g.id).startsWith('gal-seed-'));
      if (alreadySeeded) return;

      const staticItems = Array.isArray(global.GALLERY_ITEMS) ? global.GALLERY_ITEMS : [];
      if (!staticItems.length) return;

      const existingSrcs = new Set(current.map((g) => g.src).filter(Boolean));
      const batch = db.batch();
      const now = Date.now();
      let writes = 0;

      staticItems.forEach((item, idx) => {
        if (!item || !item.src || existingSrcs.has(item.src)) return;
        const docId = item.id || `gal-seed-${idx + 1}`;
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
        writes += 1;
      });

      batch.set(
        db.collection('websiteSettings').doc('main'),
        { galleryBaselineSeeded: true, updatedAt: now },
        { merge: true }
      );
      writes += 1;

      if (writes > 0) {
        await batch.commit();
      }
    };

    const openEditor = (item = null) => {
      const isEdit = Boolean(item);
      populateProductLinks();
      if (modalTitle) modalTitle.textContent = isEdit ? 'Edit Gallery Item' : 'Add Gallery Media';

      editingCreatedAt = isEdit ? item.createdAt || item.uploadedAt || null : null;
      editingUploadedAt = isEdit ? item.uploadedAt || item.createdAt || null : null;
      editingLayoutClass = isEdit ? item.layoutClass || '' : '';

      idInput.value = isEdit ? item.id : '';
      typeSelect.value = item?.type === 'video' ? 'video' : 'image';
      orderInput.value = String(item?.order ?? 1);
      srcInput.value = item?.src || '';
      posterInput.value = item?.poster || '';
      titleInput.value = item?.captionTitle || item?.lightboxTitle || '';
      tagInput.value = item?.tag || '';
      categoryInput.value = item?.category || '';
      productSelect.value = item?.productId || '';
      descInput.value = item?.lightboxDesc || '';
      visibleCheck.checked = item ? item.visible !== false : true;
      featuredCheck.checked = Boolean(item?.featured);
      if (fileInput) fileInput.value = '';

      syncPosterVisibility();
      ADMIN.ui.openModal('gallery-modal');
    };

    const renderGrid = () => {
      if (!gridEl) return;
      const filter = filterSelect?.value || 'all';
      const items = getGallery().filter((item) => {
        if (filter === 'visible') return item.visible !== false;
        if (filter === 'hidden') return item.visible === false;
        if (filter === 'featured') return Boolean(item.featured);
        if (filter === 'video') return item.type === 'video';
        return true;
      });

      gridEl.innerHTML = '';
      if (!items.length) {
        gridEl.innerHTML =
          '<p class="toolbar-note">No gallery items match this filter. Upload photos or click Seed Initial Data from Dashboard.</p>';
        return;
      }

      items.forEach((item) => {
        const card = document.createElement('article');
        card.className = 'admin-product-row admin-entity-card';
        const isVisible = item.visible !== false;
        const isVideo = item.type === 'video';
        const title = item.captionTitle || item.lightboxTitle || 'Untitled Creation';

        const mediaHtml = isVideo
          ? `<video class="admin-product-thumb" src="${escape(item.src)}" poster="${escape(item.poster || 'images/gallery-video-poster.jpg')}" muted playsinline preload="metadata"></video>`
          : `<img class="admin-product-thumb" src="${escape(item.src || 'images/logo.jpeg')}" alt="${escape(item.alt || title)}" loading="lazy">`;

        card.innerHTML = `
          ${mediaHtml}
          <div class="admin-product-info">
            <div class="admin-product-title-row">
              <strong>${escape(title)}</strong>
              ${isVideo ? '<span class="badge-pill is-bestseller">Video</span>' : ''}
              ${item.featured ? '<span class="badge-pill is-featured">Featured</span>' : ''}
              <span class="badge-pill ${isVisible ? 'is-published' : 'is-hidden'}">${isVisible ? 'Visible' : 'Hidden'}</span>
            </div>
            <p class="admin-product-sub">
              #${escape(item.order ?? 1)} &bull; ${escape(item.tag || 'Gallery')}${item.category ? ` &bull; ${escape(item.category)}` : ''}${item.lightboxDesc ? ` &bull; ${escape(item.lightboxDesc)}` : ''}
            </p>
            <div class="row-actions">
              <button class="btn btn-outline btn-xs" type="button" data-action="edit">Edit</button>
              <button class="btn btn-outline btn-xs" type="button" data-action="toggle">${isVisible ? 'Hide' : 'Show'}</button>
              <button class="btn btn-outline btn-xs" type="button" data-action="feature">${item.featured ? 'Unfeature' : 'Feature'}</button>
              <button class="btn btn-danger-soft btn-xs" type="button" data-action="delete">Delete</button>
            </div>
          </div>
        `;

        card.querySelector('[data-action="edit"]').addEventListener('click', () => openEditor(item));
        card.querySelector('[data-action="toggle"]').addEventListener('click', async () => {
          const db = global.TBA.firebase.get()?.db;
          if (!db) return;
          await db.collection('gallery').doc(item.id).update({
            visible: !isVisible,
            updatedAt: Date.now(),
          });
          ADMIN.ui.toast(isVisible ? 'Gallery item hidden.' : 'Gallery item visible.');
          await ADMIN.reloadAll();
        });
        card.querySelector('[data-action="feature"]').addEventListener('click', async () => {
          const db = global.TBA.firebase.get()?.db;
          if (!db) return;
          await db.collection('gallery').doc(item.id).update({
            featured: !item.featured,
            updatedAt: Date.now(),
          });
          ADMIN.ui.toast(!item.featured ? 'Marked as featured.' : 'Removed from featured.');
          await ADMIN.reloadAll();
        });
        card.querySelector('[data-action="delete"]').addEventListener('click', async () => {
          if (!global.confirm(`Delete "${title}" from the gallery?`)) return;
          const db = global.TBA.firebase.get()?.db;
          if (!db) return;
          await db.collection('gallery').doc(item.id).delete();
          await ADMIN.storage.deleteByUrlIfStorage(item.src);
          ADMIN.ui.toast('Gallery item deleted.');
          await ADMIN.reloadAll();
        });

        gridEl.appendChild(card);
      });
    };

    // Single modal media upload / replace
    fileInput?.addEventListener('change', async () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      const isVideoFile = file.type.startsWith('video/');
      if (isVideoFile && typeSelect) {
        typeSelect.value = 'video';
        syncPosterVisibility();
      }
      try {
        if (progressWrap) progressWrap.hidden = false;
        if (progressStatus) progressStatus.textContent = `Uploading ${file.name}...`;
        const url = await ADMIN.storage.uploadFile(
          file,
          'gallery',
          (pct) => {
            if (progressFill) progressFill.style.width = `${pct}%`;
          },
          true
        );
        srcInput.value = url;
        if (!titleInput.value.trim()) {
          titleInput.value = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
        }
        ADMIN.ui.toast('Media ready. Click Save Gallery Item to add it to the top of Gallery.');
      } catch (err) {
        ADMIN.ui.toast(err.message || 'Upload failed.', true);
      } finally {
        if (progressWrap) progressWrap.hidden = true;
        fileInput.value = '';
      }
    });

    // Bulk photo upload (appends new photos at top without replacing existing ones)
    bulkInput?.addEventListener('change', async () => {
      const files = Array.from(bulkInput.files || []);
      if (!files.length) return;
      const db = global.TBA.firebase.get()?.db;
      if (!db) return;

      try {
        if (progressWrap) progressWrap.hidden = false;
        await ensureBaselineGalleryInFirestore(db);
        const batchBaseTs = Date.now();

        for (let i = 0; i < files.length; i += 1) {
          const file = files[i];
          if (progressStatus) {
            progressStatus.textContent = `Uploading ${i + 1} of ${files.length}: ${file.name}`;
          }
          const url = await ADMIN.storage.uploadFile(
            file,
            'gallery',
            (pct) => {
              if (progressFill) progressFill.style.width = `${pct}%`;
            },
            false
          );
          const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
          const uploadTs = batchBaseTs + (files.length - i) * 10;
          const docId = `gal-${batchBaseTs}-${i}`;
          await db.collection('gallery').doc(docId).set(
            {
              id: docId,
              type: 'image',
              src: url,
              alt: cleanName || 'Handmade embroidery keepsake',
              tag: 'Handmade Keepsake',
              captionTitle: cleanName || 'Studio Creation',
              lightboxTitle: cleanName || 'Studio Creation',
              lightboxDesc: '',
              category: 'studio',
              layoutClass: '',
              order: 1,
              visible: true,
              featured: false,
              createdAt: uploadTs,
              uploadedAt: uploadTs,
              updatedAt: uploadTs,
            },
            { merge: true }
          );
        }

        ADMIN.ui.toast(`Added ${files.length} photo(s) to the top of Gallery.`);
        await ADMIN.reloadAll();
      } catch (err) {
        ADMIN.ui.toast(err.message || 'Bulk upload failed.', true);
      } finally {
        if (progressWrap) progressWrap.hidden = true;
        bulkInput.value = '';
      }
    });

    form?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const db = global.TBA.firebase.get()?.db;
      if (!db) return;

      const existingId = idInput.value.trim();
      const docId = existingId || `gal-${Date.now()}`;
      const title = titleInput.value.trim();
      const src = srcInput.value.trim();
      const mediaType = typeSelect.value === 'video' ? 'video' : 'image';

      if (!title || !src) {
        ADMIN.ui.toast('Media URL and Title are required.', true);
        return;
      }

      const now = Date.now();
      const createdAt = existingId ? editingCreatedAt || now : now;
      const uploadedAt = existingId ? editingUploadedAt || createdAt : now;

      const payload = {
        id: docId,
        type: mediaType,
        src,
        poster: mediaType === 'video' ? posterInput.value.trim() || 'images/gallery-video-poster.jpg' : '',
        alt: descInput.value.trim() || title,
        tag: tagInput.value.trim() || (mediaType === 'video' ? 'Studio Craft Reel' : 'Keepsake'),
        captionTitle: title,
        lightboxTitle: title,
        lightboxDesc: descInput.value.trim(),
        category: categoryInput.value.trim(),
        productId: productSelect.value || '',
        layoutClass: editingLayoutClass,
        order: Number.parseInt(orderInput.value, 10) || 1,
        visible: visibleCheck.checked,
        featured: featuredCheck.checked,
        createdAt,
        uploadedAt,
        updatedAt: now,
      };

      try {
        await ensureBaselineGalleryInFirestore(db);
        await db.collection('gallery').doc(docId).set(payload, { merge: true });
        ADMIN.ui.closeModal('gallery-modal');
        ADMIN.ui.toast(existingId ? 'Gallery item updated.' : 'Gallery item added to top of Gallery.');
        await ADMIN.reloadAll();
      } catch (err) {
        ADMIN.ui.toast(err.message || 'Failed to save gallery item.', true);
      }
    });

    typeSelect?.addEventListener('change', syncPosterVisibility);
    filterSelect?.addEventListener('change', renderGrid);
    addBtn?.addEventListener('click', () => openEditor(null));

    return {
      render: renderGrid,
      openNew: () => openEditor(null),
    };
  }

  ADMIN.gallery = { init: initGallery };
})(window);
