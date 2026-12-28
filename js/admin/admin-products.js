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

    // Dynamic Custom Product Fields DOM
    const addCfBtn = document.getElementById('prod-add-custom-field-btn');
    const cfBuilder = document.getElementById('custom-field-builder');
    const cfEditIdInput = document.getElementById('cf-edit-id');
    const cfLabelInput = document.getElementById('cf-label');
    const cfTypeSelect = document.getElementById('cf-type');
    const cfOrderInput = document.getElementById('cf-order');
    const cfOptionsWrap = document.getElementById('cf-options-wrap');
    const cfOptionsInput = document.getElementById('cf-options');
    const cfValueContainer = document.getElementById('cf-value-container');
    const cfRequiredCheck = document.getElementById('cf-required');
    const cfShowPublicCheck = document.getElementById('cf-show-public');
    const cfCancelBtn = document.getElementById('cf-cancel-btn');
    const cfSaveBtn = document.getElementById('cf-save-btn');
    const cfListEl = document.getElementById('prod-custom-fields-list');

    const escape = global.TBA.utils.escapeHtml;

    const CF_OPTION_TYPES = new Set(['dropdown', 'radio', 'multiselect']);
    const CF_TYPE_LABELS = {
      text: 'Text',
      textarea: 'Textarea',
      number: 'Number',
      dropdown: 'Dropdown',
      checkbox: 'Checkbox',
      radio: 'Radio',
      multiselect: 'Multi-select',
    };
    let activeCustomFields = [];

    const parseCfOptions = (raw) =>
      String(raw || '')
        .split(/[\n,]+/)
        .map((s) => s.trim())
        .filter((s, idx, arr) => s && arr.indexOf(s) === idx);

    const normalizeCustomField = (field, idx = 0) => {
      const type = CF_TYPE_LABELS[field?.type] ? field.type : 'text';
      const options = CF_OPTION_TYPES.has(type) && Array.isArray(field?.options)
        ? field.options.map((o) => String(o).trim()).filter(Boolean)
        : [];
      let value = field?.value;
      if (type === 'checkbox') {
        value = Boolean(value);
      } else if (type === 'multiselect') {
        value = Array.isArray(value) ? value.map((v) => String(v).trim()).filter(Boolean) : [];
      } else {
        value = value === undefined || value === null ? '' : String(value);
      }
      return {
        id: String(field?.id || `cf_${Date.now()}_${idx}`),
        label: String(field?.label || '').trim(),
        type,
        value,
        options,
        required: Boolean(field?.required),
        showOnPublic: field?.showOnPublic !== false,
        displayOrder: Number(field?.displayOrder) || idx + 1,
      };
    };

    const isCfValueEmpty = (field) => {
      if (!field) return true;
      if (field.type === 'checkbox') return !field.value;
      if (field.type === 'multiselect') return !Array.isArray(field.value) || field.value.length === 0;
      return String(field.value ?? '').trim() === '';
    };

    const formatCfPreview = (field) => {
      if (field.type === 'checkbox') return field.value ? 'Yes' : 'No';
      if (field.type === 'multiselect') {
        return Array.isArray(field.value) && field.value.length ? field.value.join(', ') : '(empty)';
      }
      const str = String(field.value ?? '').trim();
      return str || '(empty)';
    };

    const readCfValueInput = (type) => {
      if (!cfValueContainer) return '';
      if (type === 'checkbox') {
        return Boolean(cfValueContainer.querySelector('#cf-value-input')?.checked);
      }
      if (type === 'radio') {
        return cfValueContainer.querySelector('input[name="cf-radio-val"]:checked')?.value || '';
      }
      if (type === 'multiselect') {
        return Array.from(cfValueContainer.querySelectorAll('input[name="cf-multi-val"]:checked')).map(
          (el) => el.value
        );
      }
      return cfValueContainer.querySelector('#cf-value-input')?.value ?? '';
    };

    const renderCfValueInput = (type, options = [], currentValue = '') => {
      if (!cfValueContainer) return;
      cfValueContainer.innerHTML = '';

      if (type === 'textarea') {
        const ta = document.createElement('textarea');
        ta.id = 'cf-value-input';
        ta.rows = 2;
        ta.placeholder = 'Enter field value...';
        ta.value = String(currentValue ?? '');
        cfValueContainer.appendChild(ta);
        return;
      }

      if (type === 'number') {
        const inp = document.createElement('input');
        inp.id = 'cf-value-input';
        inp.type = 'number';
        inp.step = 'any';
        inp.placeholder = 'e.g., 10';
        inp.value = String(currentValue ?? '');
        cfValueContainer.appendChild(inp);
        return;
      }

      if (type === 'checkbox') {
        const lbl = document.createElement('label');
        lbl.className = 'check-pill';
        const chk = document.createElement('input');
        chk.id = 'cf-value-input';
        chk.type = 'checkbox';
        chk.checked = Boolean(currentValue);
        lbl.appendChild(chk);
        lbl.appendChild(document.createTextNode(' Checked / Yes'));
        cfValueContainer.appendChild(lbl);
        return;
      }

      if (type === 'dropdown') {
        const sel = document.createElement('select');
        sel.id = 'cf-value-input';
        const emptyOpt = document.createElement('option');
        emptyOpt.value = '';
        emptyOpt.textContent = options.length ? '-- Select value --' : 'Add options above first';
        sel.appendChild(emptyOpt);
        options.forEach((optVal) => {
          const opt = document.createElement('option');
          opt.value = optVal;
          opt.textContent = optVal;
          if (String(currentValue) === optVal) opt.selected = true;
          sel.appendChild(opt);
        });
        cfValueContainer.appendChild(sel);
        return;
      }

      if (type === 'radio' || type === 'multiselect') {
        if (!options.length) {
          const hint = document.createElement('p');
          hint.className = 'field-hint';
          hint.textContent = 'Add options above to select a value.';
          cfValueContainer.appendChild(hint);
          return;
        }
        const group = document.createElement('div');
        group.className = 'cf-choice-group';
        const selectedSet = new Set(Array.isArray(currentValue) ? currentValue : [String(currentValue || '')]);
        options.forEach((optVal) => {
          const lbl = document.createElement('label');
          lbl.className = 'check-pill';
          const inp = document.createElement('input');
          inp.type = type === 'radio' ? 'radio' : 'checkbox';
          inp.name = type === 'radio' ? 'cf-radio-val' : 'cf-multi-val';
          inp.value = optVal;
          inp.checked = selectedSet.has(optVal);
          lbl.appendChild(inp);
          lbl.appendChild(document.createTextNode(` ${optVal}`));
          group.appendChild(lbl);
        });
        cfValueContainer.appendChild(group);
        return;
      }

      const inp = document.createElement('input');
      inp.id = 'cf-value-input';
      inp.type = 'text';
      inp.placeholder = 'e.g., 10 Inches, Cotton Fabric, Blue';
      inp.value = String(currentValue ?? '');
      cfValueContainer.appendChild(inp);
    };

    const syncCfBuilderType = (preservedVal = null) => {
      const type = cfTypeSelect?.value || 'text';
      const needsOptions = CF_OPTION_TYPES.has(type);
      if (cfOptionsWrap) cfOptionsWrap.hidden = !needsOptions;
      const options = needsOptions ? parseCfOptions(cfOptionsInput?.value) : [];
      const val = preservedVal !== null ? preservedVal : readCfValueInput(type);
      renderCfValueInput(type, options, val);
    };

    const closeCfBuilder = () => {
      if (!cfBuilder) return;
      cfBuilder.hidden = true;
      if (cfEditIdInput) cfEditIdInput.value = '';
      if (cfLabelInput) cfLabelInput.value = '';
      if (cfTypeSelect) cfTypeSelect.value = 'text';
      if (cfOptionsInput) cfOptionsInput.value = '';
      if (cfRequiredCheck) cfRequiredCheck.checked = false;
      if (cfShowPublicCheck) cfShowPublicCheck.checked = true;
      syncCfBuilderType('');
    };

    const openCfBuilder = (field = null) => {
      if (!cfBuilder) return;
      const norm = field ? normalizeCustomField(field, activeCustomFields.length) : null;
      if (cfEditIdInput) cfEditIdInput.value = norm ? norm.id : '';
      if (cfLabelInput) cfLabelInput.value = norm ? norm.label : '';
      if (cfTypeSelect) cfTypeSelect.value = norm ? norm.type : 'text';
      if (cfOrderInput) {
        cfOrderInput.value = String(norm ? norm.displayOrder : activeCustomFields.length + 1);
      }
      if (cfOptionsInput) {
        cfOptionsInput.value = norm && norm.options.length ? norm.options.join(', ') : '';
      }
      if (cfRequiredCheck) cfRequiredCheck.checked = Boolean(norm?.required);
      if (cfShowPublicCheck) cfShowPublicCheck.checked = norm ? norm.showOnPublic !== false : true;
      syncCfBuilderType(norm ? norm.value : '');
      cfBuilder.hidden = false;
      cfLabelInput?.focus();
    };

    const saveCfFromBuilder = () => {
      const label = (cfLabelInput?.value || '').trim();
      if (!label) {
        ADMIN.ui?.toast('Please enter a Custom Field Label.', true);
        cfLabelInput?.focus();
        return false;
      }
      const type = cfTypeSelect?.value || 'text';
      const options = CF_OPTION_TYPES.has(type) ? parseCfOptions(cfOptionsInput?.value) : [];
      if (CF_OPTION_TYPES.has(type) && !options.length) {
        ADMIN.ui?.toast(`Please add at least one option for ${CF_TYPE_LABELS[type]}.`, true);
        cfOptionsInput?.focus();
        return false;
      }

      const editId = (cfEditIdInput?.value || '').trim();
      const entry = normalizeCustomField(
        {
          id: editId || `cf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          label,
          type,
          options,
          value: readCfValueInput(type),
          required: Boolean(cfRequiredCheck?.checked),
          showOnPublic: cfShowPublicCheck ? cfShowPublicCheck.checked : true,
          displayOrder: Number(cfOrderInput?.value) || activeCustomFields.length + 1,
        },
        activeCustomFields.length
      );

      if (entry.required && isCfValueEmpty(entry)) {
        ADMIN.ui?.toast(`"${entry.label}" is marked required. Please provide a value.`, true);
        return false;
      }

      const existingIdx = activeCustomFields.findIndex((f) => f.id === entry.id);
      if (existingIdx >= 0) {
        activeCustomFields[existingIdx] = entry;
      } else {
        activeCustomFields.push(entry);
      }
      activeCustomFields.sort((a, b) => (a.displayOrder || 999) - (b.displayOrder || 999));
      renderCustomFieldsList();
      closeCfBuilder();
      return true;
    };

    const renderCustomFieldsList = () => {
      if (!cfListEl) return;
      cfListEl.innerHTML = '';
      if (!activeCustomFields.length) {
        cfListEl.innerHTML = '<p class="field-hint">No custom fields added yet. Click "+ Add Custom Field" to add specifications.</p>';
        return;
      }

      activeCustomFields
        .sort((a, b) => (a.displayOrder || 999) - (b.displayOrder || 999))
        .forEach((field, idx) => {
          const row = document.createElement('div');
          row.className = 'custom-field-row';
          row.innerHTML = `
            <div class="custom-field-meta">
              <div class="custom-field-title-row">
                <span class="badge-pill">#${escape(field.displayOrder || idx + 1)}</span>
                <strong>${escape(field.label)}</strong>
                <span class="badge-pill">${escape(CF_TYPE_LABELS[field.type] || field.type)}</span>
                ${field.required ? '<span class="badge-pill is-featured">Required</span>' : ''}
                <span class="badge-pill ${field.showOnPublic ? 'is-published' : 'is-hidden'}">${field.showOnPublic ? 'Public' : 'Admin Only'}</span>
              </div>
              <p class="custom-field-val">${escape(formatCfPreview(field))}</p>
            </div>
            <div class="custom-field-actions">
              <button class="btn btn-outline btn-xs" type="button" data-cf-action="edit">Edit</button>
              <button class="btn btn-outline btn-xs" type="button" data-cf-action="up" title="Move Up">&uarr;</button>
              <button class="btn btn-outline btn-xs" type="button" data-cf-action="down" title="Move Down">&darr;</button>
              <button class="btn btn-danger-soft btn-xs" type="button" data-cf-action="delete">Delete</button>
            </div>
          `;

          row.querySelector('[data-cf-action="edit"]').addEventListener('click', () => openCfBuilder(field));
          row.querySelector('[data-cf-action="up"]').addEventListener('click', () => {
            if (idx === 0) return;
            const prev = activeCustomFields[idx - 1];
            const tmp = prev.displayOrder;
            prev.displayOrder = field.displayOrder;
            field.displayOrder = tmp;
            renderCustomFieldsList();
          });
          row.querySelector('[data-cf-action="down"]').addEventListener('click', () => {
            if (idx === activeCustomFields.length - 1) return;
            const next = activeCustomFields[idx + 1];
            const tmp = next.displayOrder;
            next.displayOrder = field.displayOrder;
            field.displayOrder = tmp;
            renderCustomFieldsList();
          });
          row.querySelector('[data-cf-action="delete"]').addEventListener('click', () => {
            activeCustomFields = activeCustomFields.filter((f) => f.id !== field.id);
            renderCustomFieldsList();
          });

          cfListEl.appendChild(row);
        });
    };

    addCfBtn?.addEventListener('click', () => openCfBuilder(null));
    cfCancelBtn?.addEventListener('click', closeCfBuilder);
    cfSaveBtn?.addEventListener('click', saveCfFromBuilder);
    cfTypeSelect?.addEventListener('change', () => syncCfBuilderType(''));
    cfOptionsInput?.addEventListener('input', () => syncCfBuilderType());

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

      activeCustomFields = Array.isArray(source?.customFields)
        ? source.customFields.map((f, idx) => normalizeCustomField(f, idx))
        : [];
      closeCfBuilder();
      renderCustomFieldsList();

      renderPreviews();
      setCategoryLoadingState();
      ADMIN.ui.openModal('product-modal');
      await fetchActiveCategories(targetCategory);

      if (source?.id) {
        try {
          const db = global.TBA?.firebase?.get()?.db;
          if (db) {
            const adminCfSnap = await db
              .collection('products')
              .doc(source.id)
              .collection('adminData')
              .doc('customFields')
              .get();
            const exists = typeof adminCfSnap.exists === 'function' ? adminCfSnap.exists() : Boolean(adminCfSnap.exists);
            if (exists && Array.isArray(adminCfSnap.data()?.fields)) {
              activeCustomFields = adminCfSnap.data().fields.map((f, idx) =>
                normalizeCustomField(
                  duplicateSource ? { ...f, id: `cf_${Date.now()}_${idx}` } : f,
                  idx
                )
              );
              renderCustomFieldsList();
            }
          }
        } catch (err) {
          console.warn('[Admin] Could not load adminData customFields:', err);
        }
      }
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
        await db.collection('products').doc(product.id).collection('adminData').doc('customFields').delete().catch(() => {});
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

      if (cfBuilder && !cfBuilder.hidden && (cfLabelInput?.value || '').trim()) {
        if (!saveCfFromBuilder()) return;
      }

      const sortedCustomFields = [...activeCustomFields]
        .sort((a, b) => (a.displayOrder || 999) - (b.displayOrder || 999))
        .map((f, idx) => normalizeCustomField(f, idx));

      const missingReq = sortedCustomFields.find((f) => f.required && isCfValueEmpty(f));
      if (missingReq) {
        ADMIN.ui.toast(`Please fill required custom field: "${missingReq.label}".`, true);
        openCfBuilder(missingReq);
        return;
      }

      const publicCustomFields = sortedCustomFields.filter((f) => f.showOnPublic !== false);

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
        customFields: publicCustomFields,
        updatedAt: global.TBA.firebase.serverTimestamp(),
      };

      if (!originalId) {
        payload.createdAt = global.TBA.firebase.serverTimestamp();
      }

      if (saveBtn) saveBtn.disabled = true;
      try {
        const targetDocId = originalId || docId;
        await ensureBaselineProductsInFirestore(db);
        await db.collection('products').doc(targetDocId).set(payload, { merge: true });
        await db
          .collection('products')
          .doc(targetDocId)
          .collection('adminData')
          .doc('customFields')
          .set(
            {
              fields: sortedCustomFields,
              updatedAt: global.TBA.firebase.serverTimestamp(),
            },
            { merge: true }
          );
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
