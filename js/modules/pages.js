/* ==========================================================================
   THREADS BY ANSHIKA — Dedicated More Pages Controller
   ==========================================================================
   Powers Customer Feedback (Firestore pending submission + spam guard),
   Customer Testimonials (approved-only Firestore view), FAQs, Shipping &
   Delivery Information, and About Custom Orders dynamic highlights.
   ========================================================================== */

(function (global) {
  'use strict';

  const TBA = (global.TBA = global.TBA || {});
  const FEEDBACK_COOLDOWN_KEY = 'tba-feedback-last-submit';
  const FEEDBACK_COOLDOWN_MS = 45 * 1000;
  let testimonialsFetchSeq = 0;
  let showcaseFetchSeq = 0;

  const RATING_CAPTIONS = {
    1: '1 Star — Needs Improvement',
    2: '2 Stars — Fair',
    3: '3 Stars — Good',
    4: '4 Stars — Really Liked It',
    5: '5 Stars — Absolutely Loved It',
  };

  function renderStarString(rating) {
    const clamped = Math.max(1, Math.min(5, Math.round(Number(rating) || 5)));
    return '★'.repeat(clamped) + '☆'.repeat(5 - clamped);
  }

  function formatTestimonialDate(val) {
    const ms = TBA.utils?.parseTimestampMs ? TBA.utils.parseTimestampMs(val) : 0;
    if (!ms) return '';
    try {
      return new Intl.DateTimeFormat('en-IN', {
        month: 'short',
        year: 'numeric',
      }).format(new Date(ms));
    } catch {
      return '';
    }
  }

  function initFeedbackPage() {
    const form = document.getElementById('customer-feedback-form');
    if (!form) return;

    const nameInput = document.getElementById('feedback-name');
    const messageInput = document.getElementById('feedback-message');
    const honeypotInput = document.getElementById('feedback-website');
    const ratingInput = document.getElementById('feedback-rating');
    const starButtons = Array.from(document.querySelectorAll('#feedback-star-picker .star-btn'));
    const ratingCaption = document.getElementById('feedback-rating-caption');
    const charCount = document.getElementById('feedback-char-count');
    const feedbackAlert = document.getElementById('feedback-form-status');
    const submitBtn = document.getElementById('feedback-submit-btn');

    const loadedAt = Date.now();
    let selectedRating = Number(ratingInput?.value) || 5;

    const showAlert = (msg, isError = false) => {
      if (!feedbackAlert) return;
      feedbackAlert.textContent = msg;
      feedbackAlert.className = `feedback-alert ${isError ? 'is-error' : 'is-success'}`;
      feedbackAlert.hidden = false;
    };

    const hideAlert = () => {
      if (feedbackAlert) {
        feedbackAlert.hidden = true;
        feedbackAlert.textContent = '';
      }
    };

    const setRating = (val) => {
      const clamped = Math.max(1, Math.min(5, Number(val) || 5));
      selectedRating = clamped;
      if (ratingInput) ratingInput.value = String(clamped);

      starButtons.forEach((btn) => {
        const starVal = Number(btn.dataset.starValue || 0);
        const active = starVal <= clamped;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(starVal === clamped));
      });

      if (ratingCaption) {
        ratingCaption.textContent = RATING_CAPTIONS[clamped] || `${clamped} / 5 Stars`;
      }
    };

    starButtons.forEach((btn, idx) => {
      btn.addEventListener('click', () => setRating(Number(btn.dataset.starValue)));
      btn.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
          event.preventDefault();
          const next = Math.min(5, selectedRating + 1);
          setRating(next);
          starButtons[next - 1]?.focus();
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
          event.preventDefault();
          const prev = Math.max(1, selectedRating - 1);
          setRating(prev);
          starButtons[prev - 1]?.focus();
        }
      });
    });

    setRating(selectedRating);

    const updateCharCount = () => {
      if (charCount && messageInput) {
        charCount.textContent = `${messageInput.value.length} / 1200`;
      }
    };

    messageInput?.addEventListener('input', () => {
      hideAlert();
      updateCharCount();
    });
    updateCharCount();

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      hideAlert();

      // Basic silent honeypot spam protection
      if (honeypotInput && honeypotInput.value.trim() !== '') {
        showAlert('Thank you! Your feedback has been submitted for studio review.', false);
        form.reset();
        setRating(5);
        updateCharCount();
        return;
      }

      if (Date.now() - loadedAt < 1800) {
        showAlert('Please take a moment before submitting your feedback.', true);
        return;
      }

      try {
        const lastSubmit = Number(localStorage.getItem(FEEDBACK_COOLDOWN_KEY) || 0);
        if (lastSubmit && Date.now() - lastSubmit < FEEDBACK_COOLDOWN_MS) {
          const waitSec = Math.ceil((FEEDBACK_COOLDOWN_MS - (Date.now() - lastSubmit)) / 1000);
          showAlert(`Please wait ${waitSec} seconds before submitting another feedback note.`, true);
          return;
        }
      } catch {
        // Ignore storage restrictions
      }

      const customerName = (nameInput?.value || '').trim().slice(0, 80);
      const message = (messageInput?.value || '').trim();
      const rating = Math.round(Number(ratingInput?.value || selectedRating));

      if (!(rating >= 1 && rating <= 5)) {
        showAlert('Please choose a star rating from 1 to 5.', true);
        return;
      }

      if (message.length < 5) {
        showAlert('Please write a feedback message of at least 5 characters.', true);
        messageInput?.focus();
        return;
      }

      if (message.length > 1200) {
        showAlert('Feedback message must be 1200 characters or fewer.', true);
        messageInput?.focus();
        return;
      }

      const urlMatches = message.match(/https?:\/\/|www\./gi);
      if (urlMatches && urlMatches.length > 1) {
        showAlert('Please remove external website links from your feedback message.', true);
        messageInput?.focus();
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting Feedback...';
      }

      try {
        const fb = TBA.firebase && (await TBA.firebase.init({ auth: false }));
        if (!fb || !fb.db) {
          throw new Error(
            'Unable to connect to the studio feedback service right now. Please check your internet connection and try again.'
          );
        }

        const payload = {
          customerName,
          rating,
          message,
          status: 'pending',
          featured: false,
          source: 'website-feedback',
          createdAt: TBA.firebase.serverTimestamp(),
        };

        await fb.db.collection('feedback').add(payload);

        try {
          localStorage.setItem(FEEDBACK_COOLDOWN_KEY, String(Date.now()));
        } catch {
          // Ignore storage restrictions
        }

        form.reset();
        setRating(5);
        updateCharCount();
        showAlert(
          'Thank you from the heart! Your feedback has been received and will appear on Customer Testimonials once reviewed by Anshika.',
          false
        );
      } catch (err) {
        showAlert(
          err?.message || 'Could not submit feedback right now. Please try again shortly.',
          true
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Submit Feedback';
        }
      }
    });
  }

  async function initTestimonialsPage() {
    const grid = document.getElementById('testimonials-grid');
    if (!grid) return;

    const statusNote = document.getElementById('testimonials-status-note');
    const escape = TBA.utils?.escapeHtml || ((v) => String(v ?? ''));
    const seq = ++testimonialsFetchSeq;

    const renderEmpty = (message) => {
      grid.innerHTML = `<div class="subpage-empty-box" style="grid-column: 1 / -1;"><p>${escape(
        message
      )}</p></div>`;
    };

    try {
      const fb = TBA.firebase && (await TBA.firebase.init({ auth: false }));
      if (!fb || !fb.db) {
        renderEmpty(
          'Customer testimonials require an active connection to load approved studio reviews. Please reconnect and refresh.'
        );
        if (statusNote) statusNote.hidden = true;
        return;
      }

      const snap = await fb.db.collection('feedback').where('status', '==', 'approved').get();
      if (seq !== testimonialsFetchSeq) return;
      const approvedItems = snap.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .filter((item) => item && item.status === 'approved')
        .sort((a, b) => {
          if (Boolean(a.featured) !== Boolean(b.featured)) {
            return a.featured ? -1 : 1;
          }
          const tsA = TBA.utils.parseTimestampMs(a.createdAt);
          const tsB = TBA.utils.parseTimestampMs(b.createdAt);
          return tsB - tsA;
        });

      if (statusNote) statusNote.hidden = true;
      grid.innerHTML = '';

      if (!approvedItems.length) {
        renderEmpty(
          'Approved customer stories will appear here soon. Have you received a Threads by Anshika keepsake? Share your experience via Customer Feedback!'
        );
        return;
      }

      approvedItems.forEach((item) => {
        const rating = Math.max(1, Math.min(5, Math.round(Number(item.rating) || 5)));
        const authorName = (item.customerName || '').trim() || 'Handmade Keepsake Customer';
        const dateLabel = formatTestimonialDate(item.createdAt);

        const card = document.createElement('article');
        card.className = 'testimonial-card';
        card.innerHTML = `
          <div class="testimonial-top">
            <span class="testimonial-stars" aria-label="Rated ${rating} out of 5 stars">
              <span aria-hidden="true">${renderStarString(rating)}</span>
              <span class="testimonial-rating-num">${rating}/5</span>
            </span>
            ${item.featured ? '<span class="testimonial-featured-pill">Featured</span>' : ''}
          </div>
          <p class="testimonial-quote">&ldquo;${escape(item.message || '')}&rdquo;</p>
          <div class="testimonial-meta">
            <strong class="testimonial-author">${escape(authorName)}</strong>
            ${dateLabel ? `<span>${escape(dateLabel)}</span>` : ''}
          </div>
        `;
        grid.appendChild(card);
      });
    } catch {
      if (statusNote) statusNote.hidden = true;
      renderEmpty('Unable to load testimonials right now. Please try again shortly.');
    }
  }

  function renderFaqsPage() {
    const listEl = document.getElementById('faq-list');
    if (!listEl) return;

    const faqs = Array.isArray(global.SITE_CONFIG?.faqItems) ? global.SITE_CONFIG.faqItems : [];
    const escape = TBA.utils?.escapeHtml || ((v) => String(v ?? ''));
    listEl.innerHTML = '';

    if (!faqs.length) {
      listEl.innerHTML =
        '<div class="subpage-empty-box"><p>No FAQs configured yet.</p></div>';
      return;
    }

    faqs.forEach((item, index) => {
      if (!item || !item.question || !item.answer) return;
      const details = document.createElement('details');
      details.className = 'faq-item';
      if (index === 0) details.open = true;
      details.innerHTML = `
        <summary class="faq-question">
          <span>${escape(item.question)}</span>
          <span class="faq-chevron" aria-hidden="true">+</span>
        </summary>
        <div class="faq-answer">${escape(item.answer)}</div>
      `;
      listEl.appendChild(details);
    });
  }

  function renderShippingPage() {
    const shipping = global.SITE_CONFIG?.shippingInfo;
    if (!shipping) return;

    const map = [
      ['shipping-processing-note', shipping.processingNote],
      ['shipping-preparation-note', shipping.preparationNote],
      ['shipping-packaging-note', shipping.packagingNote],
      ['shipping-delivery-note', shipping.deliveryNote],
    ];

    map.forEach(([id, value]) => {
      const el = document.getElementById(id);
      if (el && typeof value === 'string' && value.trim()) {
        el.textContent = value.trim();
      }
    });
  }

  function renderAboutCustomOrdersPage() {
    const occasionsEl = document.getElementById('about-occasions-pills');
    const palettesEl = document.getElementById('about-palettes-pills');
    const config = global.SITE_CONFIG || {};

    if (occasionsEl && Array.isArray(config.occasions)) {
      occasionsEl.innerHTML = '';
      config.occasions.forEach((occ) => {
        const li = document.createElement('li');
        li.textContent = occ;
        occasionsEl.appendChild(li);
      });
    }

    if (palettesEl && Array.isArray(config.colorPalettes)) {
      palettesEl.innerHTML = '';
      config.colorPalettes.forEach((pal) => {
        const li = document.createElement('li');
        li.textContent = pal;
        palettesEl.appendChild(li);
      });
    }
  }

  function refreshDynamicPageSections() {
    renderFaqsPage();
    renderShippingPage();
    renderAboutCustomOrdersPage();
  }

  async function initHomepageFeedbackShowcase() {
    const grid = document.getElementById('feedback-showcase-grid');
    if (!grid) return;

    const escape = TBA.utils?.escapeHtml || ((v) => String(v ?? ''));
    const seq = ++showcaseFetchSeq;

    const renderFallback = (message) => {
      grid.innerHTML = `<div class="subpage-empty-box" style="grid-column: 1 / -1;"><p>${escape(
        message
      )}</p></div>`;
    };

    try {
      const fb = TBA.firebase && (await TBA.firebase.init({ auth: false }));
      if (!fb || !fb.db) {
        renderFallback('Customer reviews will appear here once connected.');
        return;
      }

      const snap = await fb.db.collection('feedback').where('status', '==', 'approved').get();
      if (seq !== showcaseFetchSeq) return;
      const approved = snap.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .filter((item) => item && item.status === 'approved')
        .sort((a, b) => {
          if (Boolean(a.featured) !== Boolean(b.featured)) {
            return a.featured ? -1 : 1;
          }
          const tsA = TBA.utils?.parseTimestampMs ? TBA.utils.parseTimestampMs(a.createdAt) : 0;
          const tsB = TBA.utils?.parseTimestampMs ? TBA.utils.parseTimestampMs(b.createdAt) : 0;
          return tsB - tsA;
        });

      if (!approved.length) {
        renderFallback('Be the first to share your story with Threads by Anshika.');
        return;
      }

      const selectedIds = Array.isArray(global.SITE_CONFIG?.featuredFeedbackIds)
        ? global.SITE_CONFIG.featuredFeedbackIds
        : [];
      const byId = new Map(approved.map((item) => [item.id, item]));
      const chosen = [];

      selectedIds.forEach((id) => {
        const match = byId.get(id);
        if (match && !chosen.some((c) => c.id === match.id) && chosen.length < 2) {
          chosen.push(match);
        }
      });

      approved.forEach((item) => {
        if (chosen.length < 2 && !chosen.some((c) => c.id === item.id)) {
          chosen.push(item);
        }
      });

      grid.innerHTML = '';
      chosen.slice(0, 2).forEach((item, idx) => {
        const rating = Math.max(1, Math.min(5, Math.round(Number(item.rating) || 5)));
        const authorName = (item.customerName || '').trim() || 'Handmade Keepsake Customer';
        const dateLabel = formatTestimonialDate(item.createdAt);

        const card = document.createElement('article');
        card.className = `testimonial-card feedback-showcase-card${
          idx === 1 ? ' is-secondary-card' : ''
        }`;
        card.innerHTML = `
          <div class="testimonial-top">
            <span class="testimonial-stars" aria-label="Rated ${rating} out of 5 stars">
              <span aria-hidden="true">${renderStarString(rating)}</span>
              <span class="testimonial-rating-num">${rating}/5</span>
            </span>
          </div>
          <p class="testimonial-quote">&ldquo;${escape(item.message || '')}&rdquo;</p>
          <div class="testimonial-meta">
            <strong class="testimonial-author">${escape(authorName)}</strong>
            ${dateLabel ? `<span>${escape(dateLabel)}</span>` : ''}
          </div>
        `;
        grid.appendChild(card);
      });
    } catch {
      renderFallback('Unable to load featured reviews right now.');
    }
  }

  function initFeedbackModal() {
    const modal = document.getElementById('feedback-submit-modal');
    const openBtn = document.getElementById('open-feedback-modal-btn');
    if (!modal || !openBtn) return;

    const closeBtn = document.getElementById('feedback-modal-close');
    const backBtn = document.getElementById('feedback-modal-back');
    const backdrop = document.getElementById('feedback-modal-backdrop');
    const nameInput = document.getElementById('feedback-name');

    const openModal = () => {
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      TBA.utils?.lockScroll?.('feedback-modal');
      nameInput?.focus();
    };

    const closeModal = () => {
      if (!modal.classList.contains('is-open')) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      TBA.utils?.unlockScroll?.('feedback-modal');
      openBtn.focus();
    };

    openBtn.addEventListener('click', openModal);
    closeBtn?.addEventListener('click', closeModal);
    backBtn?.addEventListener('click', closeModal);
    backdrop?.addEventListener('click', closeModal);
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && modal.classList.contains('is-open')) {
        closeModal();
      }
    });
  }

  function initAllFeedbackModal() {
    const modal = document.getElementById('all-feedback-modal');
    const openBtn = document.getElementById('open-all-feedback-modal-btn');
    if (!modal || !openBtn) return;

    const closeBtn = document.getElementById('all-feedback-modal-close');
    const backdrop = document.getElementById('all-feedback-modal-backdrop');
    const bodyEl = modal.querySelector('.all-feedback-modal-body');

    const openModal = () => {
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      TBA.utils?.lockScroll?.('all-feedback-modal');
      if (bodyEl) bodyEl.scrollTop = 0;
      initTestimonialsPage();
      closeBtn?.focus();
    };

    const closeModal = () => {
      if (!modal.classList.contains('is-open')) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      TBA.utils?.unlockScroll?.('all-feedback-modal');
      openBtn.focus();
    };

    openBtn.addEventListener('click', openModal);
    closeBtn?.addEventListener('click', closeModal);
    backdrop?.addEventListener('click', closeModal);
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && modal.classList.contains('is-open')) {
        closeModal();
      }
    });
  }

  function initPages() {
    initFeedbackPage();
    initTestimonialsPage();
    initHomepageFeedbackShowcase();
    initFeedbackModal();
    initAllFeedbackModal();
    refreshDynamicPageSections();
  }

  TBA.pages = {
    init: initPages,
    refresh: refreshDynamicPageSections,
    refreshFeaturedFeedback: initHomepageFeedbackShowcase,
  };
})(window);
