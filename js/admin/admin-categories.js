/* ==========================================================================
   THREADS BY ANSHIKA — Admin Category Management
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

  function initCategories() {
    const gridEl = document.getElementById('admin-categories-grid');
    const addBtn = document.getElementById('add-category-btn');

    const form = document.getElementById('category-editor-form');
    const modalTitle = document.getElementById('category-modal-title');
    const origIdInput = document.getElementById('cat-original-id');
    const labelInput = document.getElementById('cat-label');
    const idInput = document.getElementById('cat-id');
    const orderInput = document.getElementById('cat-order');
    const visibleCheck = document.getElementById('cat-visible');
    const descInput = document.getElementById('cat-desc');
    const imageInput = document.getElementById('cat-image');
    const imageFileInput = document.getElementById('cat-image-file');

    const escape = global.TBA.utils.escapeHtml;
    const getCategories = () => (ADMIN.state?.categories || []).filter((c) => c.id !== 'all');

    const openEditor = (cat = null) => {
      const isEdit = Boolean(cat);
      if (modalTitle) modalTitle.textContent = isEdit ? 'Edit Category' : 'Add Category';
      origIdInput.value = isEdit ? cat.id : '';
      labelInput.value = cat?.label || '';
      idInput.value = cat?.id || '';
      idInput.readOnly = isEdit;
      orderInput.value = String(cat?.order ?? getCategories().length + 1);
      visibleCheck.checked = cat ? cat.visible !== false : true;
      descInput.value = cat?.description || '';
      imageInput.value = cat?.image || '';
      ADMIN.ui.openModal('category-modal');
    };

    const renderGrid = () => {
      if (!gridEl) return;
      const cats = getCategories();
      gridEl.innerHTML = '';

      if (!cats.length) {
        gridEl.innerHTML = '<p class="toolbar-note">No categories yet. Add one or seed initial data from Dashboard.</p>';
        return;
      }

      cats.forEach((cat) => {
        const card = document.createElement('article');
        card.className = 'admin-product-row admin-entity-card';
        const isVisible = cat.visible !== false;
        const thumb = cat.image || 'images/logo.jpeg';

        card.innerHTML = `
          <img class="admin-product-thumb" src="${escape(thumb)}" alt="${escape(cat.label)}" loading="lazy">
          <div class="admin-product-info">
            <div class="admin-product-title-row">
              <strong>${escape(cat.label)}</strong>
              <span class="badge-pill ${isVisible ? 'is-published' : 'is-hidden'}">${isVisible ? 'Visible' : 'Hidden'}</span>
            </div>
            <p class="admin-product-sub">
              #${escape(cat.order ?? 1)} &bull; ID: <code>${escape(cat.id)}</code>${cat.description ? ` &bull; ${escape(cat.description)}` : ''}
            </p>
            <div class="row-actions">
              <button class="btn btn-outline btn-xs" type="button" data-action="edit">Edit</button>
              <button class="btn btn-outline btn-xs" type="button" data-action="toggle">${isVisible ? 'Hide' : 'Show'}</button>
              <button class="btn btn-danger-soft btn-xs" type="button" data-action="delete">Delete</button>
            </div>
          </div>
        `;

        card.querySelector('[data-action="edit"]').addEventListener('click', () => openEditor(cat));
        card.querySelector('[data-action="toggle"]').addEventListener('click', async () => {
          const db = global.TBA.firebase.get()?.db;
          if (!db) return;
          await db.collection('categories').doc(cat.id).update({
            visible: !isVisible,
            updatedAt: global.TBA.firebase.serverTimestamp(),
          });
          await ADMIN.reloadAll();
          ADMIN.ui.toast('Category visibility updated.');
        });
        card.querySelector('[data-action="delete"]').addEventListener('click', async () => {
          if (!global.confirm(`Delete category "${cat.label}"?`)) return;
          const db = global.TBA.firebase.get()?.db;
          if (!db) return;
          await db.collection('categories').doc(cat.id).delete();
          await ADMIN.storage.deleteByUrlIfStorage(cat.image);
          await ADMIN.reloadAll();
          ADMIN.ui.toast('Category deleted.');
        });

        gridEl.appendChild(card);
      });
    };

    labelInput?.addEventListener('input', () => {
      if (!origIdInput.value) {
        idInput.value = slugify(labelInput.value);
      }
    });

    imageFileInput?.addEventListener('change', async (event) => {
      const file = event.target.files?.[0];
      if (!file) return;
      try {
        ADMIN.ui.toast('Uploading category image...');
        const url = await ADMIN.storage.uploadFile(file, 'categories');
        imageInput.value = url;
        ADMIN.ui.toast('Category image uploaded!');
      } catch (err) {
        ADMIN.ui.toast(err.message || 'Upload failed.', true);
      } finally {
        event.target.value = '';
      }
    });

    form?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const db = global.TBA.firebase.get()?.db;
      if (!db) return;

      const originalId = origIdInput.value.trim();
      const docId = originalId || slugify(idInput.value || labelInput.value);
      if (!docId) {
        ADMIN.ui.toast('Please enter a valid category ID.', true);
        return;
      }

      const payload = {
        id: docId,
        label: labelInput.value.trim(),
        order: Number(orderInput.value) || 1,
        visible: visibleCheck.checked,
        description: descInput.value.trim(),
        image: imageInput.value.trim(),
        updatedAt: global.TBA.firebase.serverTimestamp(),
      };

      try {
        await db.collection('categories').doc(docId).set(payload, { merge: true });
        ADMIN.ui.closeModal('category-modal');
        await ADMIN.reloadAll();
        await ADMIN.products?.refreshCategories?.();
        ADMIN.ui.toast('Category saved!');
      } catch (err) {
        ADMIN.ui.toast(`Save failed: ${err.message}`, true);
      }
    });

    addBtn?.addEventListener('click', () => openEditor(null));

    return {
      render: renderGrid,
      openNew: () => openEditor(null),
    };
  }

  ADMIN.categories = { init: initCategories };
})(window);
