/* ==========================================================================
   THREADS BY ANSHIKA — Admin Product Management (CRUD + Storage Uploads)
   ========================================================================== */

(function (global) {
  'use strict';

  const ADMIN = (global.TBA_ADMIN = global.TBA_ADMIN || {});

  function slugify(text) {
    return String(text || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function initProducts() {
    const listEl = document.getElementById('admin-products-list');
    const searchInput = document.getElementById('product-search');
    const catFilter = document.getElementById('product-filter-category');
    const statusFilter = document.getElementById('product-filter-status');
    const addBtn = document.getElementById('add-product-btn');

    const form = document.getElementById('product-editor-form');
    const modalTitle = document.getElementById('product-modal-title');
    const origIdInput = document.getElementById('prod-original-id');
    const nameInput = document.getElementById('prod-name');
    const idInput = document.getElementById('prod-id');
    const catSelect = document.getElementById('prod-category');
    const catFeedbackEl = document.getElementById('prod-category-feedback');
    const priceInput = document.getElementById('prod-price');
    const orderInput = document.getElementById('prod-order');
    const statusSelect = document.getElementById('prod-status');
    const occasionInput = document.getElementById('prod-occasion');
    const visibleCheck = document.getElementById('prod-visible');
    const featuredCheck = document.getElementById('prod-featured');
    const bestsellerCheck = document.getElementById('prod-bestseller');
    const availableCheck = document.getElementById('prod-available');
    const tagsInput = document.getElementById('prod-tags');
    const shortDescInput = document.getElementById('prod-short-desc');
    const fullDescInput = document.getElementById('prod-full-desc');
    const mainImageInput = document.getElementById('prod-main-image');
    const extraImagesInput = document.getElementById('prod-extra-images');
    const imageFilesInput = document.getElementById('prod-image-files');
    const progressWrap = document.getElementById('prod-upload-progress');
    const progressStatus = document.getElementById('prod-upload-status');
    const progressFill = document.getElementById('prod-upload-fill');
    const previewsEl = document.getElementById('prod-image-previews');

    const persNameInput = document.getElementById('prod-pers-name');
    const persDatesInput = document.getElementById('prod-pers-dates');
    const persMsgInput = document.getElementById('prod-pers-msg');
    const persPhotoInput = document.getElementById('prod-pers-photo');
    const persDesignInput = document.getElementById('prod-pers-design');
    const craftDetailsInput = document.getElementById('prod-craft-details');
    const saveBtn = document.getElementById('prod-save-btn');

    const escape = global.TBA.utils.escapeHtml;

    const getState = () => ADMIN.state || { products: [], categories: [] };
    const getCatLabel = (cat) => String(cat?.label || cat?.name || cat?.title || cat?.id || '').trim();
    const isCatActive = (cat) => cat && cat.id !== 'all' && cat.visible !== false && cat.active !== false;

    const setCategoryFeedback = (message, isError = false) => {
      if (!catFeedbackEl) return;
      catFeedbackEl.textContent = message || '';
      catFeedbackEl.classList.toggle('is-error', Boolean(isError));
      catFeedbackEl.hidden = !message;
    };

    const setCategoryLoadingState = () => {
      if (catSelect) {
        catSelect.innerHTML = '<option value="">Loading categories...</option>';
        catSelect.disabled = true;
      }
      if (saveBtn) saveBtn.disabled = true;
      setCategoryFeedback('Fetching active categories from Firestore...', false);
    };

    const populateCategoryDropdowns = (selectedCategory = null) => {
      const allCats = (getState().categories || []).filter((c) => c && c.id && c.id !== 'all');
      const activeCats = allCats.filter(isCatActive);

      if (catFilter) {
        const prev = catFilter.value;
        catFilter.innerHTML = '<option value="all">All Categories</option>';
        allCats.forEach((c) => {
          const opt = document.createElement('option');
          opt.value = c.id;
          opt.textContent = getCatLabel(c);
          catFilter.appendChild(opt);
        });
        if (prev && (prev === 'all' || allCats.some((c) => c.id === prev))) {
          catFilter.value = prev;
        }
      }

      if (catSelect) {
        const targetVal = selectedCategory !== null ? selectedCategory : catSelect.value;
        catSelect.innerHTML = '';
        catSelect.disabled = false;

        if (!activeCats.length && !(targetVal && allCats.some((c) => c.id === targetVal))) {
          const emptyOpt = document.createElement('option');
          emptyOpt.value = '';
          emptyOpt.textContent = 'Please add a category first.';
          catSelect.appendChild(emptyOpt);
          catSelect.disabled = true;
          if (saveBtn) saveBtn.disabled = true;
          setCategoryFeedback('Please add a category first.', true);
          return;
        }

        const placeholderOpt = document.createElement('option');
        placeholderOpt.value = '';
        placeholderOpt.textContent = '-- Select a category --';
        catSelect.appendChild(placeholderOpt);

        activeCats.forEach((c) => {
          const opt = document.createElement('option');
          opt.value = c.id;
          opt.textContent = getCatLabel(c);
          catSelect.appendChild(opt);
        });

        // If editing a product whose existing category is hidden, include it so Edit preserves selection
        if (targetVal && !activeCats.some((c) => c.id === targetVal)) {
          const existingHidden = allCats.find((c) => c.id === targetVal);
          const opt = document.createElement('option');
          opt.value = targetVal;
          opt.textContent = existingHidden
            ? `${getCatLabel(existingHidden)} (Hidden)`
            : targetVal;
          catSelect.appendChild(opt);
        }

        if (targetVal && Array.from(catSelect.options).some((o) => o.value === targetVal)) {
          catSelect.value = targetVal;
        } else {
          catSelect.value = '';
        }

        if (saveBtn) saveBtn.disabled = false;
        setCategoryFeedback('', false);
      }
    };

    const ensureBaselineProductsInFirestore = async (db) => {
      const settings = ADMIN.state?.settings || null;
      const currentProducts = getState().products || [];
      if (settings?.productsBaselineSeeded || currentProducts.some((p) => p.id === 'birthday-keepsake-hoop')) {
        return;
      }

      const staticProducts = Array.isArray(global.PRODUCTS_CATALOG) ? global.PRODUCTS_CATALOG : [];
      if (!staticProducts.length) return;

      const existingIds = new Set(currentProducts.map((p) => p.id));
      const now = Date.now();
      const batch = db.batch();
      staticProducts.forEach((prod, idx) => {
        if (!prod || !prod.id || existingIds.has(prod.id)) return;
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
      });
      batch.set(
        db.collection('websiteSettings').doc('main'),
        { productsBaselineSeeded: true, updatedAt: now },
        { merge: true }
      );
      await batch.commit();
      if (ADMIN.state) {
        ADMIN.state.settings = { ...(ADMIN.state.settings || {}), productsBaselineSeeded: true };
      }
    };

    const fetchActiveCategories = async (selectedCategory = null) => {
      const db = global.TBA?.firebase?.get()?.db;
      if (!db) {
        populateCategoryDropdowns(selectedCategory);
        return false;
      }

      try {
        const snap = await db.collection('categories').get();
        let fetchedCats = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

        if (ADMIN.ensureBaselineCategories) {
          fetchedCats = await ADMIN.ensureBaselineCategories(db, fetchedCats, ADMIN.state?.settings);
        }

        if (!ADMIN.state) ADMIN.state = { products: [], categories: [], gallery: [], settings: null };
        ADMIN.state.categories = fetchedCats;
        populateCategoryDropdowns(selectedCategory);
        return true;
      } catch (err) {
        if (catSelect) {
          catSelect.innerHTML = '<option value="">Unable to load categories</option>';
          catSelect.disabled = true;
        }
        if (saveBtn) saveBtn.disabled = true;
        const msg = err?.message || 'Unknown Firestore error';
        setCategoryFeedback(`Failed to load categories from Firestore: ${msg}`, true);
        ADMIN.ui?.toast(`Failed to load categories: ${msg}`, true);
        return false;
      }
    };

    const renderPreviews = () => {
      if (!previewsEl) return;
      const urls = [
        mainImageInput?.value.trim(),
        ...(extraImagesInput?.value || '')
          .split('\n')
          .map((s) => s.trim()),
      ].filter(Boolean);

      previewsEl.innerHTML = '';
      urls.forEach((src) => {
        const img = document.createElement('img');
        img.src = src;
        img.alt = 'Preview';
        previewsEl.appendChild(img);
      });
    };

    const openEditor = async (product = null, duplicateSource = null) => {
      const source = product || duplicateSource;
      const isEdit = Boolean(product);
      const targetCategory = source?.category || '';

      if (modalTitle) {
        modalTitle.textContent = isEdit
          ? 'Edit Product'
          : duplicateSource
          ? 'Duplicate Product'
          : 'Add Product';
      }

      origIdInput.value = isEdit ? product.id : '';
      nameInput.value = duplicateSource ? `${source.name} (Copy)` : source?.name || '';
      idInput.value = isEdit
        ? product.id
        : duplicateSource
        ? `${source.id}-copy-${Date.now().toString().slice(-4)}`
        : '';
      idInput.readOnly = isEdit;
      if (idInput.dataset) delete idInput.dataset.touched;

      priceInput.value = source?.price || '';
      orderInput.value = String(source?.order || getState().products.length + 1);
      statusSelect.value = source?.status || 'published';
      occasionInput.value = source?.defaultOccasion || '';
      visibleCheck.checked = source ? source.visible !== false : true;
      featuredCheck.checked = Boolean(source?.featured);
      bestsellerCheck.checked = Boolean(source?.bestSeller);
      availableCheck.checked = source ? source.available !== false : true;
      tagsInput.value = Array.isArray(source?.tags) ? source.tags.join(', ') : '';
      shortDescInput.value = source?.shortDescription || '';
      fullDescInput.value = source?.fullDescription || '';
      mainImageInput.value = source?.image || '';
      extraImagesInput.value = Array.isArray(source?.additionalImages)
        ? source.additionalImages.join('\n')
        : '';

      const cust = source?.customisation || {};
      persNameInput.value = cust.nameCustomisation || '';
      persDatesInput.value = cust.specialDates || '';
      persMsgInput.value = cust.personalMessages || '';
      persPhotoInput.value = cust.photographRequirements || '';
      persDesignInput.value = cust.designPreferences || '';
      craftDetailsInput.value = Array.isArray(cust.craftDetails)
        ? cust.craftDetails.join('\n')
        : '';

      renderPreviews();
      setCategoryLoadingState();
      ADMIN.ui.openModal('product-modal');
      await fetchActiveCategories(targetCategory);
    };

    const renderList = () => {
      populateCategoryDropdowns();
      if (!listEl) return;

      const query = (searchInput?.value || '').trim().toLowerCase();
      const catVal = catFilter?.value || 'all';
      const statusVal = statusFilter?.value || 'all';

      const filtered = getState().products.filter((p) => {
        if (catVal !== 'all' && p.category !== catVal) return false;
        if (statusVal === 'published' && p.status !== 'published') return false;
        if (statusVal === 'draft' && p.status !== 'draft') return false;
        if (statusVal === 'hidden' && p.visible !== false) return false;
        if (statusVal === 'featured' && !p.featured) return false;
        if (statusVal === 'bestseller' && !p.bestSeller) return false;

        if (query) {
          const hay = [
            p.name,
            p.shortDescription,
            p.categoryLabel,
            ...(Array.isArray(p.tags) ? p.tags : []),
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(query)) return false;
        }
        return true;
      });

      listEl.innerHTML = '';

      if (!filtered.length) {
        listEl.innerHTML = '<p class="toolbar-note">No matching products found.</p>';
        return;
      }

      filtered.forEach((product) => {
        const row = document.createElement('article');
        row.className = 'admin-product-row';
        const isPublished = product.status !== 'draft';
        const isVisible = product.visible !== false;

        row.innerHTML = `
          <img class="admin-product-thumb" src="${escape(product.image)}" alt="${escape(product.name)}">
          <div class="admin-product-info">
            <div class="admin-product-title-row">
              <strong>${escape(product.name)}</strong>
              <span class="badge-pill ${isPublished ? 'is-published' : 'is-draft'}">${isPublished ? 'Published' : 'Draft'}</span>
              ${!isVisible ? '<span class="badge-pill is-hidden">Hidden</span>' : ''}
              ${product.featured ? '<span class="badge-pill is-featured">Featured</span>' : ''}
              ${product.bestSeller ? '<span class="badge-pill is-featured">Best Seller</span>' : ''}
              ${product.price ? `<span class="badge-pill">${escape(product.price)}</span>` : ''}
            </div>
            <p class="admin-product-sub">
              #${escape(product.order || 999)} &bull; ${escape(product.categoryLabel || product.category)} &bull; ${escape(product.shortDescription || '')}
            </p>
            <div class="row-actions">
              <button class="btn btn-outline btn-xs" type="button" data-action="edit">Edit</button>
              <button class="btn btn-outline btn-xs" type="button" data-action="duplicate">Duplicate</button>
              <button class="btn btn-outline btn-xs" type="button" data-action="toggle-visible">${isVisible ? 'Hide' : 'Show'}</button>
              <button class="btn btn-outline btn-xs" type="button" data-action="toggle-status">${isPublished ? 'Move to Draft' : 'Publish'}</button>
              <button class="btn btn-outline btn-xs" type="button" data-action="toggle-featured">${product.featured ? 'Unfeature' : 'Feature'}</button>
              <button class="btn btn-outline btn-xs" type="button" data-action="move-up" title="Move Up">&uarr;</button>
              <button class="btn btn-outline btn-xs" type="button" data-action="move-down" title="Move Down">&darr;</button>
              <button class="btn btn-danger-soft btn-xs" type="button" data-action="delete">Delete</button>
            </div>
          </div>
        `;

        row.querySelector('[data-action="edit"]').addEventListener('click', () => openEditor(product, null));
        row.querySelector('[data-action="duplicate"]').addEventListener('click', () => openEditor(null, product));
        row.querySelector('[data-action="toggle-visible"]').addEventListener('click', () =>
          patchProduct(product.id, { visible: !isVisible })
        );
        row.querySelector('[data-action="toggle-status"]').addEventListener('click', () =>
          patchProduct(product.id, { status: isPublished ? 'draft' : 'published' })
        );
        row.querySelector('[data-action="toggle-featured"]').addEventListener('click', () =>
          patchProduct(product.id, { featured: !product.featured })
        );
        row.querySelector('[data-action="move-up"]').addEventListener('click', () =>
          patchProduct(product.id, { order: Math.max(1, (Number(product.order) || 1) - 1) })
        );
        row.querySelector('[data-action="move-down"]').addEventListener('click', () =>
          patchProduct(product.id, { order: (Number(product.order) || 1) + 1 })
        );
        row.querySelector('[data-action="delete"]').addEventListener('click', () =>
          deleteProduct(product)
        );

        listEl.appendChild(row);
      });
    };

    const patchProduct = async (id, patch) => {
      const db = global.TBA.firebase.get()?.db;
      if (!db) return;
      try {
        await db.collection('products').doc(id).update({
          ...patch,
          updatedAt: global.TBA.firebase.serverTimestamp(),
        });
        await ADMIN.reloadAll();
        ADMIN.ui.toast('Product updated.');
      } catch (err) {
        ADMIN.ui.toast(`Update failed: ${err.message}`, true);
      }
    };

    const deleteProduct = async (product) => {
      if (!global.confirm(`Delete "${product.name}" permanently?`)) return;
      const db = global.TBA.firebase.get()?.db;
      if (!db) return;
      try {
        await db.collection('products').doc(product.id).delete();
        await ADMIN.storage.deleteByUrlIfStorage(product.image);
        await ADMIN.reloadAll();
        ADMIN.ui.toast('Product deleted.');
      } catch (err) {
        ADMIN.ui.toast(`Delete failed: ${err.message}`, true);
      }
    };

    nameInput?.addEventListener('input', () => {
      if (!origIdInput.value && !idInput.dataset.touched) {
        idInput.value = slugify(nameInput.value);
      }
    });

    idInput?.addEventListener('input', () => {
      idInput.dataset.touched = '1';
    });

    mainImageInput?.addEventListener('input', renderPreviews);
    extraImagesInput?.addEventListener('input', renderPreviews);

    imageFilesInput?.addEventListener('change', async (event) => {
      const files = Array.from(event.target.files || []);
      if (!files.length) return;

      if (progressWrap) progressWrap.hidden = false;
      try {
        const uploadedUrls = [];
        for (let i = 0; i < files.length; i++) {
          if (progressStatus) {
            progressStatus.textContent = `Uploading image ${i + 1} of ${files.length}...`;
          }
          const url = await ADMIN.storage.uploadFile(files[i], 'products', (pct) => {
            if (progressFill) progressFill.style.width = `${pct}%`;
          });
          uploadedUrls.push(url);
        }

        if (!mainImageInput.value.trim() && uploadedUrls.length) {
          mainImageInput.value = uploadedUrls.shift();
        }
        if (uploadedUrls.length) {
          const existing = extraImagesInput.value.trim();
          extraImagesInput.value = [existing, ...uploadedUrls].filter(Boolean).join('\n');
        }
        renderPreviews();
        ADMIN.ui.toast('Product images uploaded!');
      } catch (err) {
        ADMIN.ui.toast(err.message || 'Image upload failed.', true);
      } finally {
        if (progressWrap) progressWrap.hidden = true;
        if (progressFill) progressFill.style.width = '0%';
        event.target.value = '';
      }
    });

    form?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const db = global.TBA.firebase.get()?.db;
      if (!db) return;

      const originalId = origIdInput.value.trim();
      const docId = slugify(idInput.value || nameInput.value);
      if (!docId) {
        ADMIN.ui.toast('Please provide a valid Product ID.', true);
        return;
      }

      const selectedCatId = catSelect.value;
      if (!selectedCatId) {
        const hasCats = getState().categories.some(isCatActive);
        const msg = hasCats ? 'Please select a category.' : 'Please add a category first.';
        setCategoryFeedback(msg, true);
        ADMIN.ui.toast(msg, true);
        catSelect.focus();
        return;
      }

      const selectedCat = getState().categories.find((c) => c.id === selectedCatId);
      const payload = {
        id: docId,
        name: nameInput.value.trim(),
        category: selectedCatId,
        categoryLabel: selectedCat ? getCatLabel(selectedCat) : selectedCatId,
        price: priceInput.value.trim(),
        order: Number(orderInput.value) || 1,
        status: statusSelect.value || 'published',
        defaultOccasion: occasionInput.value.trim(),
        visible: visibleCheck.checked,
        featured: featuredCheck.checked,
        bestSeller: bestsellerCheck.checked,
        available: availableCheck.checked,
        availabilityLabel: availableCheck.checked ? 'Made to Order' : 'Currently Unavailable',
        tags: tagsInput.value
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        shortDescription: shortDescInput.value.trim(),
        fullDescription: fullDescInput.value.trim(),
        image: mainImageInput.value.trim(),
        additionalImages: extraImagesInput.value
          .split('\n')
          .map((u) => u.trim())
          .filter(Boolean),
        customisation: {
          nameCustomisation: persNameInput.value.trim(),
          specialDates: persDatesInput.value.trim(),
          personalMessages: persMsgInput.value.trim(),
          photographRequirements: persPhotoInput.value.trim(),
          designPreferences: persDesignInput.value.trim(),
          craftDetails: craftDetailsInput.value
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean),
        },
        updatedAt: global.TBA.firebase.serverTimestamp(),
      };

      if (!originalId) {
        payload.createdAt = global.TBA.firebase.serverTimestamp();
      }

      if (saveBtn) saveBtn.disabled = true;
      try {
        await ensureBaselineProductsInFirestore(db);
        await db.collection('products').doc(originalId || docId).set(payload, { merge: true });
        ADMIN.ui.closeModal('product-modal');
        await ADMIN.reloadAll();
        ADMIN.ui.toast(originalId ? 'Product saved!' : 'Product added!');
      } catch (err) {
        ADMIN.ui.toast(`Save failed: ${err.message}`, true);
      } finally {
        if (saveBtn) saveBtn.disabled = false;
      }
    });

    addBtn?.addEventListener('click', () => openEditor(null, null));
    searchInput?.addEventListener('input', renderList);
    catFilter?.addEventListener('change', renderList);
    statusFilter?.addEventListener('change', renderList);

    const ctrl = {
      render: renderList,
      openNew: () => openEditor(null, null),
      refreshCategories: () => fetchActiveCategories(),
    };
    ADMIN.products.refreshCategories = ctrl.refreshCategories;
    return ctrl;
  }

  ADMIN.products = { init: initProducts };
})(window);
