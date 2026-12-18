/* ==========================================================================
   THREADS BY ANSHIKA — Central Website Configuration
   ==========================================================================
   Edit this file whenever you want to update your brand details, WhatsApp
   number, Instagram link, Email address, logo, favicon, or site settings.
   After saving, refresh your browser — the whole website updates automatically.
   ========================================================================== */

(function (global) {
  'use strict';

  const SITE_CONFIG = {
    /* ----------------------------------------------------------------------
       1. Brand Identity & Visual Assets
       ---------------------------------------------------------------------- */
    brandName: 'Threads by Anshika',
    brandSubtitle: 'Handmade Embroidery Studio',
    drawerSubtitle: 'MADE WITH LOVE',
    footerTagline: 'Handmade with love, stitched for memories. ♡',
    logoPath: 'images/logo.jpeg',
    logoAlt: 'Threads by Anshika logo',
    faviconPath: 'images/favicon.png',
    appleTouchIconPath: 'images/icons/apple-touch-icon.png',

    /* ----------------------------------------------------------------------
       2. Contact & Social Media Details
       ----------------------------------------------------------------------
       - whatsappNumber: Digits only with country code (no +, spaces, or dashes)
       - whatsappDisplay: How the number appears on screen
       - instagramUrl: Full Instagram profile URL (leave '' to hide Instagram)
       - instagramDisplay: Your @handle shown on screen
       - email: Your email address for enquiries
       ---------------------------------------------------------------------- */
    whatsappNumber: '917536808483',
    whatsappDisplay: '+91 7536808483',
    phoneNumber: '+917536808483',
    phoneDisplay: '+91 7536808483',
    whatsappDefaultMessage:
      'Hi Anshika! I visited Threads by Anshika and would love to enquire about a personalised handmade embroidery gift.',

    instagramUrl:
      'https://www.instagram.com/glam_s_craft_by_anshika_?gwpx=MTNwejdlNW5lZWljcg==',
    instagramDisplay: '@glam_s_craft_by_anshika_',

    email: 'anshikakothal07@gmail.com',
    emailDisplay: 'anshikakothal07@gmail.com',
    emailSubject: 'Custom Order Enquiry — Threads by Anshika',
    customOrderEmailSubject: 'Custom Keepsake Enquiry – Threads by Anshika',

    /* ----------------------------------------------------------------------
       3. Showcase, Gallery & Theme Settings
       ---------------------------------------------------------------------- */
    showcasePageSize: 4, // Number of product cards shown per "Show More" step
    showUnavailableProducts: true, // If false, products with available: false are hidden
    galleryDesktopInitialCount: 6, // Tiles shown initially in gallery on desktop
    galleryMobileInitialCount: 4, // Tiles shown initially in gallery on mobile
    themeStorageKey: 'tba-theme',
    themeColors: {
      light: '#FCECEF',
      dark: '#190F17',
    },

    /* ----------------------------------------------------------------------
       3b. Colourful Embroidery Thread Shower & Menu Controls
       ---------------------------------------------------------------------- */
    threadEffects: {
      enabled: true, // Default ON for first-time visitors (unless reduced motion)
      storageKey: 'tba-thread-prefs', // Remembers customer ON/OFF & quantity level
      defaultLevel: 3, // 1=Low, 2=Medium, 3=High, 4=Very High, 5=Extreme
      threadRatio: 0.76, // ~76% colourful flowing threads, ~24% needles/flowers/hoops/etc.
      levels: {
        1: { label: 'Low', desktopInitial: 16, desktopSteady: 8, mobileInitial: 8, mobileSteady: 4 },
        2: { label: 'Medium', desktopInitial: 28, desktopSteady: 14, mobileInitial: 14, mobileSteady: 7 },
        3: { label: 'High', desktopInitial: 46, desktopSteady: 22, mobileInitial: 24, mobileSteady: 11 },
        4: { label: 'Very High', desktopInitial: 64, desktopSteady: 34, mobileInitial: 32, mobileSteady: 16 },
        5: { label: 'Extreme', desktopInitial: 86, desktopSteady: 48, mobileInitial: 42, mobileSteady: 22 },
      },
    },

    /* ----------------------------------------------------------------------
       4. Custom Order Form Options (Occasions & Colour Palettes)
       ---------------------------------------------------------------------- */
    occasions: [
      'Birthday',
      'Wedding',
      'Anniversary',
      'Engagement',
      'Baby Shower',
      'Other',
    ],
    colorPalettes: [
      'Blush Pink & Deep Rose',
      'Soft Ivory & Burgundy',
      'Powder Blue & Magenta',
      'Champagne Gold & Ivory',
      'Lavender & Sage Green',
      "Custom Colours (Let's Discuss)",
    ],

    /* ----------------------------------------------------------------------
       5. Editable Information for More Pages (FAQs & Shipping Details)
       ---------------------------------------------------------------------- */
    shippingInfo: {
      processingNote:
        'Each keepsake is embroidered by hand to order. Estimated crafting and processing time depends on hoop size, 3D detailing, and portrait complexity, and is confirmed with you directly before you place your custom request.',
      preparationNote:
        'Every piece is stitched carefully on linen, finished with neat backing, ribbon bows, or pearl rims where requested, and photographed for your preview prior to dispatch.',
      packagingNote:
        'Finished hoops are wrapped thoughtfully in protective cushioning and sturdy outer packaging to help keep delicate threads, beads, and 3D floral work safe during transit.',
      deliveryNote:
        'Dispatch and delivery arrangements across India are coordinated directly with you via WhatsApp or Email once your keepsake is ready. Please share any celebration date early when enquiring so we can advise availability.',
    },
    faqItems: [
      {
        question: 'What is Threads by Anshika?',
        answer:
          'Threads by Anshika is a handmade embroidery studio dedicated to personalised hoop art and thoughtful keepsake gifts for birthdays, weddings, anniversaries, photo memories, and special milestones.',
      },
      {
        question: 'Are all products handmade?',
        answer:
          'Yes. Every hoop is hand-embroidered stitch by stitch with delicate threads, fabrics, French-knot florals, and hand-finished detailing. Subtle natural variations make each piece truly one of a kind.',
      },
      {
        question: 'Can I request personalised embroidery?',
        answer:
          'Absolutely. You can personalise hoops with recipient names, important dates or birth-month calendars, heartfelt messages, portrait outlines, dress styles, and custom colour palettes.',
      },
      {
        question: 'How can I enquire about a product?',
        answer:
          'You can select any creation to view details and tap "Enquire on WhatsApp", or use the 4-step Custom Order Studio on the homepage to prepare your complete personalised gift request for WhatsApp or Email.',
      },
      {
        question: 'How long does a custom creation take?',
        answer:
          'Preparation time depends on the design style, portrait or 3D work involved, and current studio schedule. Reach out with your occasion and target date and we will share an honest timeline.',
      },
      {
        question: 'How can I contact the studio?',
        answer:
          'You can reach the studio directly via WhatsApp, Email, or Instagram using the links in our Contact & Support page or the homepage Contact section.',
      },
    ],
  };

  global.SITE_CONFIG = SITE_CONFIG;
})(window);
