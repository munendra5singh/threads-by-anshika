/* ==========================================================================
   THREADS BY ANSHIKA — Admin Homepage Manager & Website Settings
   ========================================================================== */

(function (global) {
  'use strict';

  const ADMIN = (global.TBA_ADMIN = global.TBA_ADMIN || {});

  function initContent() {
    const homepageForm = document.getElementById('homepage-manager-form');
    const settingsForm = document.getElementById('website-settings-form');

    const logoPathInput = document.getElementById('ws-logo-path');
    const logoPreview = document.getElementById('ws-logo-preview');
    const logoFile = document.getElementById('ws-logo-file');
    const brandNameInput = document.getElementById('ws-brand-name');
    const brandSubtitleInput = document.getElementById('ws-brand-subtitle');
    const drawerSubtitleInput = document.getElementById('ws-drawer-subtitle');
    const footerTaglineInput = document.getElementById('ws-footer-tagline');

    const heroEyebrowInput = document.getElementById('ws-hero-eyebrow');
    const heroLine1Input = document.getElementById('ws-hero-line1');
    const heroEmInput = document.getElementById('ws-hero-em');
    const heroDescInput = document.getElementById('ws-hero-desc');
    const heroMainImgInput = document.getElementById('ws-hero-main-img');
    const heroMainPreview = document.getElementById('ws-hero-main-preview');
    const heroMainFile = document.getElementById('ws-hero-main-file');
    const heroSecImgInput = document.getElementById('ws-hero-sec-img');
    const heroSecPreview = document.getElementById('ws-hero-sec-preview');
    const heroSecFile = document.getElementById('ws-hero-sec-file');
    const announcementsInput = document.getElementById('ws-announcements');

    const storyKickerInput = document.getElementById('ws-story-kicker');
    const storyTitle1Input = document.getElementById('ws-story-title-1');
    const storyTitle2Input = document.getElementById('ws-story-title-2');
    const storyIntroInput = document.getElementById('ws-story-intro');
    const storyQuoteInput = document.getElementById('ws-story-quote');

    const waNumberInput = document.getElementById('ws-wa-number');
    const waDisplayInput = document.getElementById('ws-wa-display');
    const waMessageInput = document.getElementById('ws-wa-message');
    const igUrlInput = document.getElementById('ws-ig-url');
    const igDisplayInput = document.getElementById('ws-ig-display');
    const emailInput = document.getElementById('ws-email');

    const shipProcInput = document.getElementById('ws-ship-processing');
    const shipPrepInput = document.getElementById('ws-ship-preparation');
    const shipPackInput = document.getElementById('ws-ship-packaging');
    const shipDelivInput = document.getElementById('ws-ship-delivery');
    const faqsTextInput = document.getElementById('ws-faqs-text');

    const featuredPickerEl = document.getElementById('ws-featured-picker');
    const homepageSaveBtn = document.getElementById('homepage-save-btn');
    const settingsSaveBtn = document.getElementById('settings-save-btn');

    const escape = global.TBA.utils.escapeHtml;

    const getDefaultSettings = () => {
      const cfg = global.SITE_CONFIG || {};
      return {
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
        shippingInfo: cfg.shippingInfo || {},
        faqItems: Array.isArray(cfg.faqItems) ? cfg.faqItems : [],
        featuredProductIds: [],
      };
    };

    const syncPreviews = () => {
      if (heroMainPreview && heroMainImgInput) {
        heroMainPreview.src = heroMainImgInput.value.trim() || 'images/photo-hoop.jpeg';
      }
      if (heroSecPreview && heroSecImgInput) {
        heroSecPreview.src = heroSecImgInput.value.trim() || 'images/birthday-hoop.jpeg';
      }
      if (logoPreview && logoPathInput) {
        logoPreview.src = logoPathInput.value.trim() || 'images/logo.jpeg';
      }
    };

    const renderFeaturedPicker = (selectedIds) => {
      if (!featuredPickerEl) return;
      const products = ADMIN.state?.products || [];
      const selectedSet = new Set(selectedIds || []);
      featuredPickerEl.innerHTML = '';

      if (!products.length) {
        featuredPickerEl.innerHTML = '<p class="toolbar-note">No products available yet.</p>';
        return;
      }

      products.forEach((product) => {
        const isChecked = Boolean(product.featured || selectedSet.has(product.id));
        const label = document.createElement('label');
        label.className = 'featured-pick-item';
        label.innerHTML = `
          <input type="checkbox" value="${escape(product.id)}" ${isChecked ? 'checked' : ''}>
          <span>${escape(product.name || product.title || product.id)}</span>
        `;
        featuredPickerEl.appendChild(label);
      });
    };

    const render = () => {
      const defaults = getDefaultSettings();
      const s = { ...defaults, ...(ADMIN.state?.settings || {}) };

      if (logoPathInput) logoPathInput.value = s.logoPath || '';
      if (brandNameInput) brandNameInput.value = s.brandName || '';
      if (brandSubtitleInput) brandSubtitleInput.value = s.brandSubtitle || '';
      if (drawerSubtitleInput) drawerSubtitleInput.value = s.drawerSubtitle || '';
      if (footerTaglineInput) footerTaglineInput.value = s.footerTagline || '';

      if (heroEyebrowInput) heroEyebrowInput.value = s.heroEyebrow || '';
      if (heroLine1Input) heroLine1Input.value = s.heroTitleLine1 || '';
      if (heroEmInput) heroEmInput.value = s.heroTitleEm || '';
      if (heroDescInput) heroDescInput.value = s.heroDescription || '';
      if (heroMainImgInput) heroMainImgInput.value = s.heroMainImage || '';
      if (heroSecImgInput) heroSecImgInput.value = s.heroSecondaryImage || '';
      if (announcementsInput) {
        announcementsInput.value = Array.isArray(s.announcementItems)
          ? s.announcementItems.join('\n')
          : '';
      }

      if (storyKickerInput) storyKickerInput.value = s.storyKicker || '';
      if (storyTitle1Input) storyTitle1Input.value = s.storyTitleLine1 || '';
      if (storyTitle2Input) storyTitle2Input.value = s.storyTitleLine2 || '';
      if (storyIntroInput) storyIntroInput.value = s.storyIntro || '';
      if (storyQuoteInput) storyQuoteInput.value = s.storyQuote || '';

      if (waNumberInput) waNumberInput.value = s.whatsappNumber || '';
      if (waDisplayInput) waDisplayInput.value = s.whatsappDisplay || '';
      if (waMessageInput) waMessageInput.value = s.whatsappDefaultMessage || '';
      if (igUrlInput) igUrlInput.value = s.instagramUrl || '';
      if (igDisplayInput) igDisplayInput.value = s.instagramDisplay || '';
      if (emailInput) emailInput.value = s.email || '';

      const ship = { ...(defaults.shippingInfo || {}), ...(s.shippingInfo || {}) };
      if (shipProcInput) shipProcInput.value = ship.processingNote || '';
      if (shipPrepInput) shipPrepInput.value = ship.preparationNote || '';
      if (shipPackInput) shipPackInput.value = ship.packagingNote || '';
      if (shipDelivInput) shipDelivInput.value = ship.deliveryNote || '';

      if (faqsTextInput) {
        const faqs = Array.isArray(s.faqItems) && s.faqItems.length ? s.faqItems : defaults.faqItems;
        faqsTextInput.value = (faqs || [])
          .filter((f) => f && f.question && f.answer)
          .map((f) => `${f.question} :: ${f.answer}`)
          .join('\n');
      }

      syncPreviews();
      renderFeaturedPicker(s.featuredProductIds);
    };

    const bindImageUpload = (fileEl, targetInput, toastMsg) => {
      fileEl?.addEventListener('change', async () => {
        const file = fileEl.files?.[0];
        if (!file) return;
        try {
          ADMIN.ui.toast(`Uploading ${file.name}...`);
          const url = await ADMIN.storage.uploadFile(file, 'website');
          targetInput.value = url;
          syncPreviews();
          ADMIN.ui.toast(toastMsg);
        } catch (err) {
          ADMIN.ui.toast(err.message || 'Upload failed.', true);
        } finally {
          fileEl.value = '';
        }
      });
    };

    heroMainImgInput?.addEventListener('input', syncPreviews);
    heroSecImgInput?.addEventListener('input', syncPreviews);
    logoPathInput?.addEventListener('input', syncPreviews);
    bindImageUpload(heroMainFile, heroMainImgInput, 'Hero image ready. Click Save Homepage Changes.');
    bindImageUpload(heroSecFile, heroSecImgInput, 'Secondary image ready. Click Save Homepage Changes.');
    bindImageUpload(logoFile, logoPathInput, 'Logo ready. Click Save Website Settings.');

    homepageForm?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const db = global.TBA.firebase.get()?.db;
      if (!db) return;

      const selectedFeatured = Array.from(
        featuredPickerEl?.querySelectorAll('input[type="checkbox"]:checked') || []
      ).map((cb) => cb.value);

      const announcements = (announcementsInput?.value || '')
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      const payload = {
        heroEyebrow: heroEyebrowInput?.value.trim() || 'Stitched from the heart',
        heroTitleLine1: heroLine1Input?.value.trim() || 'Little Threads,',
        heroTitleEm: heroEmInput?.value.trim() || 'Beautiful Memories.',
        heroDescription: heroDescInput?.value.trim() || '',
        heroMainImage: heroMainImgInput?.value.trim() || 'images/photo-hoop.jpeg',
        heroSecondaryImage: heroSecImgInput?.value.trim() || 'images/birthday-hoop.jpeg',
        announcementItems: announcements,
        storyKicker: storyKickerInput?.value.trim() || 'THE HEART BEHIND EVERY STITCH',
        storyTitleLine1: storyTitle1Input?.value.trim() || 'Made by Hand.',
        storyTitleLine2: storyTitle2Input?.value.trim() || 'Made From the Heart.',
        storyIntro: storyIntroInput?.value.trim() || '',
        storyQuote: storyQuoteInput?.value.trim() || 'The finest gifts are the ones that hold a memory.',
        featuredProductIds: selectedFeatured,
        updatedAt: Date.now(),
      };

      if (homepageSaveBtn) {
        homepageSaveBtn.disabled = true;
        homepageSaveBtn.textContent = 'Saving...';
      }

      try {
        const batch = db.batch();
        batch.set(db.collection('websiteSettings').doc('main'), payload, { merge: true });

        const selectedSet = new Set(selectedFeatured);
        (ADMIN.state?.products || []).forEach((prod) => {
          const shouldFeature = selectedSet.has(prod.id);
          if (Boolean(prod.featured) !== shouldFeature) {
            batch.update(db.collection('products').doc(prod.id), {
              featured: shouldFeature,
              updatedAt: Date.now(),
            });
          }
        });

        await batch.commit();
        ADMIN.ui.toast('Homepage content & featured spotlight saved.');
        await ADMIN.reloadAll();
      } catch (err) {
        ADMIN.ui.toast(err.message || 'Failed to save homepage settings.', true);
      } finally {
        if (homepageSaveBtn) {
          homepageSaveBtn.disabled = false;
          homepageSaveBtn.textContent = 'Save Homepage Changes';
        }
      }
    });

    settingsForm?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const db = global.TBA.firebase.get()?.db;
      if (!db) return;

      const parsedFaqs = (faqsTextInput?.value || '')
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const sepIndex = line.indexOf('::');
          if (sepIndex <= 0) return null;
          const question = line.slice(0, sepIndex).trim();
          const answer = line.slice(sepIndex + 2).trim();
          return question && answer ? { question, answer } : null;
        })
        .filter(Boolean);

      const emailVal = emailInput?.value.trim() || '';
      const payload = {
        logoPath: logoPathInput?.value.trim() || 'images/logo.jpeg',
        brandName: brandNameInput?.value.trim() || 'Threads by Anshika',
        brandSubtitle: brandSubtitleInput?.value.trim() || 'Handmade Embroidery Studio',
        drawerSubtitle: drawerSubtitleInput?.value.trim() || 'MADE WITH LOVE',
        footerTagline: footerTaglineInput?.value.trim() || 'Handmade with love, stitched for memories. ♡',
        whatsappNumber: (waNumberInput?.value || '').replace(/\D/g, ''),
        whatsappDisplay: waDisplayInput?.value.trim() || '',
        whatsappDefaultMessage: waMessageInput?.value.trim() || '',
        instagramUrl: igUrlInput?.value.trim() || '',
        instagramDisplay: igDisplayInput?.value.trim() || '',
        email: emailVal,
        emailDisplay: emailVal,
        shippingInfo: {
          processingNote: shipProcInput?.value.trim() || '',
          preparationNote: shipPrepInput?.value.trim() || '',
          packagingNote: shipPackInput?.value.trim() || '',
          deliveryNote: shipDelivInput?.value.trim() || '',
        },
        faqItems: parsedFaqs,
        updatedAt: Date.now(),
      };

      if (settingsSaveBtn) {
        settingsSaveBtn.disabled = true;
        settingsSaveBtn.textContent = 'Saving...';
      }

      try {
        await db.collection('websiteSettings').doc('main').set(payload, { merge: true });
        ADMIN.ui.toast('Website logo, branding & contacts saved.');
        await ADMIN.reloadAll();
      } catch (err) {
        ADMIN.ui.toast(err.message || 'Failed to save website settings.', true);
      } finally {
        if (settingsSaveBtn) {
          settingsSaveBtn.disabled = false;
          settingsSaveBtn.textContent = 'Save Website Settings';
        }
      }
    });

    return { render };
  }

  ADMIN.content = { init: initContent };
})(window);
