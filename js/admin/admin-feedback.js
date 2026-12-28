/* ==========================================================================
   THREADS BY ANSHIKA — Admin Panel Feedback & Testimonials Manager
   ========================================================================== */

(function (global) {
  'use strict';

  const ADMIN = (global.TBA_ADMIN = global.TBA_ADMIN || {});

  function formatDate(ts) {
    const ms = global.TBA?.utils?.parseTimestampMs ? global.TBA.utils.parseTimestampMs(ts) : 0;
    if (!ms) return 'Recent';
    try {
      return new Intl.DateTimeFormat('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(ms));
    } catch {
      return 'Recent';
    }
  }

  function starsText(rating) {
    const n = Math.max(1, Math.min(5, Math.round(Number(rating) || 5)));
    return '★'.repeat(n) + '☆'.repeat(5 - n);
  }

  function initFeedbackManager() {
    const listEl = document.getElementById('admin-feedback-list');
    const searchInput = document.getElementById('feedback-search');
    const statusFilter = document.getElementById('feedback-status-filter');
    const ratingFilter = document.getElementById('feedback-rating-filter');
    const slot1Select = document.getElementById('featured-feedback-slot-1');
    const slot2Select = document.getElementById('featured-feedback-slot-2');
    const saveFeaturedBtn = document.getElementById('save-featured-feedback-btn');
    const escape = global.TBA.utils.escapeHtml;

    const getFeedbackList = () => ADMIN.state?.feedback || [];

    const populateFeaturedSlots = () => {
      if (!slot1Select || !slot2Select) return;
      const approved = getFeedbackList().filter((item) => item && item.status === 'approved');
      const savedIds = Array.isArray(ADMIN.state?.settings?.featuredFeedbackIds)
        ? ADMIN.state.settings.featuredFeedbackIds
        : [];

      const defaultSlot1 =
        savedIds[0] && approved.some((i) => i.id === savedIds[0])
          ? savedIds[0]
          : approved.find((i) => i.featured)?.id || approved[0]?.id || '';
      const defaultSlot2 =
        savedIds[1] && approved.some((i) => i.id === savedIds[1])
          ? savedIds[1]
          : approved.find((i) => i.featured && i.id !== defaultSlot1)?.id ||
            approved.find((i) => i.id !== defaultSlot1)?.id ||
            '';

      const buildOptions = (selectEl, selectedId) => {
        selectEl.innerHTML = '';
        if (!approved.length) {
          const opt = document.createElement('option');
          opt.value = '';
          opt.textContent = 'No approved feedback available yet';
          selectEl.appendChild(opt);
          selectEl.disabled = true;
          return;
        }
        selectEl.disabled = false;
        const placeholder = document.createElement('option');
        placeholder.value = '';
        placeholder.textContent = '-- Auto / Select approved feedback --';
        selectEl.appendChild(placeholder);

        approved.forEach((item) => {
          const opt = document.createElement('option');
          opt.value = item.id;
          const author = (item.customerName || '').trim() || 'Anonymous Visitor';
          const snippet = String(item.message || '').trim().slice(0, 48);
          opt.textContent = `${item.rating || 5}★ • ${author} — "${snippet}${
            (item.message || '').length > 48 ? '...' : ''
          }"`;
          if (item.id === selectedId) opt.selected = true;
          selectEl.appendChild(opt);
        });
      };

      buildOptions(slot1Select, defaultSlot1);
      buildOptions(slot2Select, defaultSlot2);
      if (saveFeaturedBtn) saveFeaturedBtn.disabled = approved.length === 0;
    };

    const renderList = () => {
      populateFeaturedSlots();
      if (!listEl) return;

      const query = (searchInput?.value || '').trim().toLowerCase();
      const status = statusFilter?.value || 'all';
      const ratingVal = ratingFilter?.value || 'all';

      const filtered = getFeedbackList().filter((item) => {
        if (!item) return false;
        if (status === 'featured') {
          if (item.status !== 'approved' || !item.featured) return false;
        } else if (status !== 'all') {
          if ((item.status || 'pending') !== status) return false;
        }

        const r = Math.round(Number(item.rating) || 0);
        if (ratingVal === '5' && r !== 5) return false;
        if (ratingVal === '4' && r !== 4) return false;
        if (ratingVal === '3' && r > 3) return false;

        if (query) {
          const hay = `${item.customerName || ''} ${item.message || ''}`.toLowerCase();
          if (!hay.includes(query)) return false;
        }
        return true;
      });

      listEl.innerHTML = '';
      if (!filtered.length) {
        listEl.innerHTML =
          '<p class="toolbar-note" style="padding:18px;">No customer feedback matches the current filter.</p>';
        return;
      }

      filtered.forEach((item) => {
        const rating = Math.max(1, Math.min(5, Math.round(Number(item.rating) || 5)));
        const itemStatus = item.status || 'pending';
        const author = (item.customerName || '').trim() || 'Anonymous Visitor';
        const dateStr = formatDate(item.createdAt || item.updatedAt);

        const badgeClass =
          itemStatus === 'approved'
            ? 'is-published'
            : itemStatus === 'rejected'
            ? 'is-hidden'
            : 'is-draft';
        const badgeLabel =
          itemStatus === 'approved'
            ? 'Approved'
            : itemStatus === 'rejected'
            ? 'Rejected'
            : 'Pending';

        const row = document.createElement('article');
        row.className = 'admin-product-row admin-entity-card';
        row.dataset.id = item.id;

        row.innerHTML = `
          <div class="admin-product-thumb admin-feedback-thumb" aria-label="Rated ${rating} out of 5">
            <strong>${rating}.0 ★</strong>
            <span>of 5</span>
          </div>
          <div class="admin-product-info">
            <div class="admin-product-title-row">
              <strong>${escape(author)}</strong>
              <span class="badge-pill ${badgeClass}">${badgeLabel}</span>
              ${item.featured && itemStatus === 'approved' ? '<span class="badge-pill is-featured">Featured</span>' : ''}
            </div>
            <div class="admin-feedback-stars" aria-hidden="true">${starsText(rating)}</div>
            <p class="admin-product-sub admin-feedback-message">${escape(item.message || '')}</p>
            <div class="admin-feedback-date">Submitted: ${escape(dateStr)}</div>
          </div>
          <div class="row-actions">
            ${
              itemStatus !== 'approved'
                ? '<button class="btn btn-primary btn-xs" type="button" data-action="approve">Approve</button>'
                : ''
            }
            ${
              itemStatus !== 'rejected'
                ? '<button class="btn btn-outline btn-xs" type="button" data-action="reject">Reject</button>'
                : ''
            }
            ${
              itemStatus === 'approved'
                ? `<button class="btn btn-outline btn-xs" type="button" data-action="feature">${
                    item.featured ? 'Unfeature' : 'Feature'
                  }</button>`
                : ''
            }
            <button class="btn btn-danger-soft btn-xs" type="button" data-action="delete">Delete</button>
          </div>
        `;
        listEl.appendChild(row);
      });
    };

    const patchFeedback = async (id, patchData, toastMsg) => {
      const db = global.TBA.firebase.get()?.db;
      if (!db || !id) return;
      try {
        await db.collection('feedback').doc(id).update({
          ...patchData,
          updatedAt: Date.now(),
        });
        ADMIN.ui.toast(toastMsg);
        await ADMIN.reloadAll();
      } catch (err) {
        ADMIN.ui.toast(err.message || 'Could not update feedback.', true);
      }
    };

    listEl?.addEventListener('click', async (event) => {
      const btn = event.target.closest('button[data-action]');
      const row = event.target.closest('.admin-product-row');
      if (!btn || !row) return;

      const id = row.dataset.id;
      const item = getFeedbackList().find((f) => f.id === id);
      if (!item) return;

      const action = btn.dataset.action;
      if (action === 'approve') {
        await patchFeedback(id, { status: 'approved' }, 'Feedback approved and published to Testimonials.');
      } else if (action === 'reject') {
        await patchFeedback(
          id,
          { status: 'rejected', featured: false },
          'Feedback marked as rejected and hidden from public view.'
        );
      } else if (action === 'feature') {
        const nextFeatured = !item.featured;
        await patchFeedback(
          id,
          { featured: nextFeatured },
          nextFeatured ? 'Testimonial marked as Featured.' : 'Removed Featured mark.'
        );
      } else if (action === 'delete') {
        if (!global.confirm('Permanently delete this customer feedback?')) return;
        const db = global.TBA.firebase.get()?.db;
        if (!db) return;
        try {
          await db.collection('feedback').doc(id).delete();
          ADMIN.ui.toast('Feedback deleted permanently.');
          await ADMIN.reloadAll();
        } catch (err) {
          ADMIN.ui.toast(err.message || 'Delete failed.', true);
        }
      }
    });

    searchInput?.addEventListener('input', renderList);
    statusFilter?.addEventListener('change', renderList);
    ratingFilter?.addEventListener('change', renderList);

    saveFeaturedBtn?.addEventListener('click', async () => {
      const db = global.TBA.firebase.get()?.db;
      if (!db || !slot1Select || !slot2Select) return;

      const id1 = slot1Select.value.trim();
      const id2 = slot2Select.value.trim();
      if (id1 && id2 && id1 === id2) {
        ADMIN.ui.toast('Please select two different feedback entries for Card 1 and Card 2.', true);
        return;
      }

      const featuredFeedbackIds = [id1, id2].filter(Boolean);
      saveFeaturedBtn.disabled = true;
      try {
        await db.collection('websiteSettings').doc('main').set(
          {
            featuredFeedbackIds,
            updatedAt: global.TBA.firebase.serverTimestamp(),
          },
          { merge: true }
        );
        if (ADMIN.state) {
          ADMIN.state.settings = {
            ...(ADMIN.state.settings || {}),
            featuredFeedbackIds,
          };
        }
        ADMIN.ui.toast('Homepage featured feedback selection saved!');
      } catch (err) {
        ADMIN.ui.toast(err.message || 'Could not save featured feedback.', true);
      } finally {
        saveFeaturedBtn.disabled = false;
      }
    });

    return { render: renderList };
  }

  ADMIN.feedback = { init: initFeedbackManager };
})(window);
