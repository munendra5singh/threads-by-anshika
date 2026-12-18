/* ==========================================================================
   THREADS BY ANSHIKA — 4-Step Custom Order Studio, Validation & Enquiry
   ========================================================================== */

(function (global) {
  'use strict';

  const TBA = (global.TBA = global.TBA || {});

  function initCustomOrder() {
    const config = global.SITE_CONFIG || {};
    const utils = TBA.utils;
    const whatsapp = TBA.whatsapp;
    const catalog = utils.getSortedProducts();

    const form = document.getElementById('enquiry-form');
    const giftStyleInput = document.getElementById('gift-style');
    const occasionInput = document.getElementById('occasion');
    const namesInput = document.getElementById('recipient-names');
    const dateInput = document.getElementById('special-date');
    const messageInput = document.getElementById('custom-message');
    const paletteInput = document.getElementById('palette-choice');
    const extraDetailsInput = document.getElementById('additional-custom-details');
    const customerNameInput = document.getElementById('customer-name');
    const customerWaInput = document.getElementById('customer-whatsapp');
    const customerEmailInput = document.getElementById('customer-email');
    const instructionsInput = document.getElementById('additional-instructions');

    const steps = Array.from(document.querySelectorAll('.wizard-step'));
    const progressBtns = Array.from(
      document.querySelectorAll('#wizard-progress .progress-step')
    );
    const feedbackEl = document.getElementById('enquiry-feedback');
    const whatsappBtn = document.getElementById('send-whatsapp-btn');
    const emailBtn = document.getElementById('send-email-btn');

    // Step 4 Review Summary Elements
    const summaryStyle = document.getElementById('summary-gift-style');
    const summaryOccasion = document.getElementById('summary-occasion');
    const summaryNames = document.getElementById('summary-names');
    const summaryDate = document.getElementById('summary-date');
    const summaryMessage = document.getElementById('summary-message');
    const summaryColours = document.getElementById('summary-colours');
    const summaryCustomDetails = document.getElementById('summary-custom-details');
    const summaryCustomerName = document.getElementById('summary-customer-name');
    const summaryCustomerWhatsapp = document.getElementById('summary-customer-whatsapp');
    const summaryCustomerEmail = document.getElementById('summary-customer-email');
    const summaryInstructions = document.getElementById('summary-instructions');

    if (!form || !giftStyleInput || !steps.length) return;

    // Populate Gift Style dropdown cleanly from PRODUCTS_CATALOG
    const populateGiftStyleDropdown = () => {
      const currentCatalog = utils.getSortedProducts();
      const previousValue = giftStyleInput.value;
      giftStyleInput.innerHTML = '';

      const placeholderOpt = document.createElement('option');
      placeholderOpt.value = '';
      placeholderOpt.textContent = 'Select a handmade gift style...';
      giftStyleInput.appendChild(placeholderOpt);

      const seenNames = new Set();
      currentCatalog.forEach((product) => {
        if (!product.name || seenNames.has(product.name)) return;
        seenNames.add(product.name);
        const opt = document.createElement('option');
        opt.value = product.name;
        opt.textContent =
          product.available === false
            ? `${product.name} (Currently Unavailable)`
            : product.name;
        giftStyleInput.appendChild(opt);
      });

      ['Custom Handmade Gift', 'Other'].forEach((fallbackName) => {
        if (!seenNames.has(fallbackName)) {
          const opt = document.createElement('option');
          opt.value = fallbackName;
          opt.textContent = fallbackName;
          giftStyleInput.appendChild(opt);
        }
      });

      if (previousValue && Array.from(giftStyleInput.options).some((o) => o.value === previousValue)) {
        giftStyleInput.value = previousValue;
      } else if (currentCatalog[0]?.name) {
        giftStyleInput.value = currentCatalog[0].name;
      }
    };

    // Sync Occasions & Color Palettes from SITE_CONFIG if provided
    const populateSelectFromConfig = (selectEl, items, placeholderText) => {
      if (!selectEl || !Array.isArray(items) || !items.length) return;
      const previousValue = selectEl.value;
      selectEl.innerHTML = '';

      if (placeholderText) {
        const placeholder = document.createElement('option');
        placeholder.value = '';
        placeholder.textContent = placeholderText;
        selectEl.appendChild(placeholder);
      }

      items.forEach((label) => {
        const opt = document.createElement('option');
        opt.value = label;
        opt.textContent = label;
        selectEl.appendChild(opt);
      });

      if (previousValue && Array.from(selectEl.options).some((o) => o.value === previousValue)) {
        selectEl.value = previousValue;
      }
    };

    populateGiftStyleDropdown();
    populateSelectFromConfig(occasionInput, config.occasions, 'Choose an occasion...');
    populateSelectFromConfig(paletteInput, config.colorPalettes, null);

    let currentStep = 1;
    let isSubmitting = false;

    const setFieldError = (inputEl, errorId, message) => {
      const fieldWrap = inputEl ? inputEl.closest('.form-field') : null;
      const errorEl = document.getElementById(errorId);
      if (fieldWrap) fieldWrap.classList.toggle('has-error', Boolean(message));
      if (errorEl) errorEl.textContent = message || '';
    };

    const clearFieldError = (inputEl) => {
      const fieldWrap = inputEl ? inputEl.closest('.form-field') : null;
      if (!fieldWrap) return;
      fieldWrap.classList.remove('has-error');
      const err = fieldWrap.querySelector('.field-error');
      if (err) err.textContent = '';
    };

    const validateStep = (stepNumber) => {
      let valid = true;

      if (stepNumber === 1) {
        if (!giftStyleInput.value.trim()) {
          setFieldError(
            giftStyleInput,
            'err-gift-style',
            'Please choose your preferred handmade gift style.'
          );
          valid = false;
        } else {
          setFieldError(giftStyleInput, 'err-gift-style', '');
        }

        if (!occasionInput?.value.trim()) {
          setFieldError(
            occasionInput,
            'err-occasion',
            'Please select the occasion for this keepsake.'
          );
          valid = false;
        } else {
          setFieldError(occasionInput, 'err-occasion', '');
        }
      }

      if (stepNumber === 2) {
        if (!namesInput?.value.trim()) {
          setFieldError(
            namesInput,
            'err-recipient-names',
            'Please enter the name(s) you would like stitched.'
          );
          valid = false;
        } else {
          setFieldError(namesInput, 'err-recipient-names', '');
        }
      }

      if (stepNumber === 3) {
        if (!customerNameInput?.value.trim()) {
          setFieldError(
            customerNameInput,
            'err-customer-name',
            'Please enter your name so Anshika knows who to address.'
          );
          valid = false;
        } else {
          setFieldError(customerNameInput, 'err-customer-name', '');
        }

        const rawPhone = (customerWaInput?.value || '').replace(/\D/g, '');
        if (rawPhone.length < 10 || rawPhone.length > 15) {
          setFieldError(
            customerWaInput,
            'err-customer-whatsapp',
            'Please enter a valid 10 to 15 digit WhatsApp number.'
          );
          valid = false;
        } else {
          setFieldError(customerWaInput, 'err-customer-whatsapp', '');
        }

        const emailVal = customerEmailInput?.value.trim() || '';
        if (emailVal && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
          setFieldError(
            customerEmailInput,
            'err-customer-email',
            'Please enter a valid email address or leave this field blank.'
          );
          valid = false;
        } else {
          setFieldError(customerEmailInput, 'err-customer-email', '');
        }
      }

      return valid;
    };

    const setSummaryText = (el, value, fallbackText) => {
      if (!el) return;
      const clean = (value || '').trim();
      el.textContent = clean || fallbackText;
      el.classList.toggle('is-empty', !clean);
    };

    const updateSummary = () => {
      setSummaryText(summaryStyle, giftStyleInput.value, 'Not selected');
      setSummaryText(summaryOccasion, occasionInput?.value, 'Not selected');
      setSummaryText(summaryNames, namesInput?.value, 'Not provided');
      setSummaryText(summaryDate, dateInput?.value, 'Not specified');
      setSummaryText(summaryMessage, messageInput?.value, 'Not specified');
      setSummaryText(
        summaryColours,
        paletteInput?.value,
        config.colorPalettes?.[0] || 'Blush Pink & Deep Rose'
      );
      setSummaryText(summaryCustomDetails, extraDetailsInput?.value, 'Not specified');
      setSummaryText(summaryCustomerName, customerNameInput?.value, 'Not provided');
      setSummaryText(summaryCustomerWhatsapp, customerWaInput?.value, 'Not provided');
      setSummaryText(summaryCustomerEmail, customerEmailInput?.value, 'Not provided');
      setSummaryText(summaryInstructions, instructionsInput?.value, 'None');
    };

    const goToStep = (targetStep, focusTargetId = null) => {
      currentStep = Math.max(1, Math.min(4, targetStep));

      if (currentStep === 4) {
        updateSummary();
      }

      steps.forEach((stepEl) => {
        const stepNum = Number(stepEl.dataset.step);
        const isCurrent = stepNum === currentStep;
        stepEl.hidden = !isCurrent;
        stepEl.classList.toggle('is-active', isCurrent);
      });

      progressBtns.forEach((btn) => {
        const stepNum = Number(btn.dataset.stepTarget);
        const circle = btn.querySelector('.step-circle');
        const isCurrent = stepNum === currentStep;
        const isCompleted = stepNum < currentStep;

        btn.classList.toggle('is-active', isCurrent);
        btn.classList.toggle('is-completed', isCompleted);
        if (isCurrent) {
          btn.setAttribute('aria-current', 'step');
        } else {
          btn.removeAttribute('aria-current');
        }

        if (circle) {
          circle.textContent = isCompleted ? '✓' : String(stepNum);
        }
      });

      if (typeof focusTargetId === 'string' && focusTargetId) {
        document.getElementById(focusTargetId)?.focus({ preventScroll: true });
      } else if (focusTargetId === true) {
        const activeStepEl = steps.find(
          (s) => Number(s.dataset.step) === currentStep
        );
        const firstInput = activeStepEl?.querySelector('input, select, textarea');
        firstInput?.focus({ preventScroll: true });
      }
    };

    // Prevent accidental page reload when pressing Enter inside inputs
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (currentStep < 4) {
        if (validateStep(currentStep)) {
          goToStep(currentStep + 1, true);
        }
      } else {
        whatsappBtn?.click();
      }
    });

    // Live update & error clearing on every field
    form.querySelectorAll('input, select, textarea').forEach((field) => {
      field.addEventListener('input', () => {
        clearFieldError(field);
        updateSummary();
      });
      field.addEventListener('change', () => {
        clearFieldError(field);
        updateSummary();
      });
    });

    // Next / Back buttons
    form.querySelectorAll('.wizard-next-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!validateStep(currentStep)) return;
        const next = Number(btn.dataset.nextStep || currentStep + 1);
        goToStep(next, true);
      });
    });

    form.querySelectorAll('.wizard-back-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prev = Number(btn.dataset.prevStep || currentStep - 1);
        goToStep(prev, false);
      });
    });

    // Progress indicator click navigation
    progressBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = Number(btn.dataset.stepTarget);
        if (target < currentStep) {
          goToStep(target, false);
        } else if (target > currentStep) {
          for (let s = currentStep; s < target; s++) {
            if (!validateStep(s)) {
              goToStep(s, true);
              return;
            }
          }
          goToStep(target, true);
        }
      });
    });

    // Summary Edit links jump to relevant step & focus the target input
    document.querySelectorAll('.summary-edit-link[data-jump-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = Number(btn.dataset.jumpStep);
        const focusId = btn.dataset.focusId || true;
        goToStep(target, focusId);
        document
          .getElementById('custom-studio')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    const buildEnquiryText = () => {
      const brand = config.brandName || 'Threads by Anshika';
      const customDetails = extraDetailsInput?.value.trim() || 'None';
      const instructions = instructionsInput?.value.trim() || 'None';

      const lines = [
        `Hello ${brand}!`,
        '',
        'I would like to enquire about a customized handmade keepsake.',
        '',
        `Gift Style: ${giftStyleInput.value.trim() || 'Custom Handmade Gift'}`,
        `Occasion: ${occasionInput?.value.trim() || 'Not specified'}`,
        `Name(s) to Stitch: ${namesInput?.value.trim() || 'Not specified'}`,
        `Special Date: ${dateInput?.value.trim() || 'Not specified'}`,
        `Special Message: ${messageInput?.value.trim() || 'Not specified'}`,
        `Preferred Colours: ${paletteInput?.value.trim() || 'Blush Pink & Deep Rose'}`,
        `Customization Details: ${customDetails}`,
        `Additional Instructions: ${instructions}`,
        '',
        `Customer Name: ${customerNameInput?.value.trim() || ''}`,
        `WhatsApp Number: ${customerWaInput?.value.trim() || ''}`,
        `Email: ${customerEmailInput?.value.trim() || 'Not provided'}`,
        '',
        'Please share the details and pricing. Thank you!',
      ];
      return lines.join('\n');
    };

    const showStatusMessage = (text) => {
      if (!feedbackEl) return;
      feedbackEl.textContent = text;
      feedbackEl.hidden = false;
    };

    const validateAllSteps = () => {
      for (let s = 1; s <= 3; s++) {
        if (!validateStep(s)) {
          goToStep(s, true);
          return false;
        }
      }
      return true;
    };

    if (whatsappBtn) {
      whatsappBtn.addEventListener('click', () => {
        if (isSubmitting) return;
        if (!validateAllSteps()) return;

        isSubmitting = true;
        whatsappBtn.disabled = true;

        if (whatsapp) {
          whatsapp.openEnquiry(buildEnquiryText());
        }

        const brand = config.brandName || 'Threads by Anshika';
        showStatusMessage(
          `Your dream keepsake enquiry is ready in WhatsApp! Simply review and tap Send in WhatsApp to share it with ${brand}.`
        );

        setTimeout(() => {
          isSubmitting = false;
          whatsappBtn.disabled = false;
        }, 1500);
      });
    }

    if (emailBtn) {
      emailBtn.addEventListener('click', () => {
        if (isSubmitting) return;
        if (!validateAllSteps()) return;

        isSubmitting = true;
        const subject = encodeURIComponent(
          config.customOrderEmailSubject ||
            'Custom Keepsake Enquiry – Threads by Anshika'
        );
        const body = encodeURIComponent(buildEnquiryText());
        const recipientEmail = config.email || '';
        global.location.href = `mailto:${recipientEmail}?subject=${subject}&body=${body}`;

        showStatusMessage(
          `Your email app has been opened with your keepsake enquiry addressed to ${recipientEmail}.`
        );

        setTimeout(() => {
          isSubmitting = false;
        }, 1500);
      });
    }

    const selectGiftStyle = (style, occasion) => {
      if (style) {
        const matchingOption = Array.from(giftStyleInput.options).find(
          (opt) => opt.value.toLowerCase() === style.toLowerCase()
        );
        giftStyleInput.value = matchingOption
          ? matchingOption.value
          : 'Custom Handmade Gift';
        clearFieldError(giftStyleInput);
      }

      if (occasion && occasionInput) {
        const occMatch = Array.from(occasionInput.options).find(
          (opt) =>
            opt.value !== '' &&
            occasion.toLowerCase().includes(opt.value.toLowerCase())
        );
        if (occMatch) {
          occasionInput.value = occMatch.value;
          clearFieldError(occasionInput);
        }
      }

      updateSummary();
      goToStep(1, false);

      const studio = document.getElementById('custom-studio');
      if (studio) {
        studio.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    updateSummary();
    goToStep(1, false);

    TBA.customOrder = {
      init: initCustomOrder,
      selectGiftStyle,
      refreshStyles: () => {
        populateGiftStyleDropdown();
        updateSummary();
      },
    };
    global.selectCustomGiftStyle = selectGiftStyle;
  }

  TBA.customOrder = { init: initCustomOrder };
})(window);
