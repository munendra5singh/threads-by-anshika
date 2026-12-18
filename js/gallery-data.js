/* ==========================================================================
   THREADS BY ANSHIKA — Central Photo & Video Gallery Data
   ==========================================================================
   Edit GALLERY_ITEMS to add, remove, or reorder photos in The Keepsake
   Gallery. Link `productId` to any product ID in js/products.js so clicking
   "Request Similar Keepsake" inside the Lightbox pre-fills that exact gift!
   ========================================================================== */

(function (global) {
  'use strict';

  const GALLERY_VIDEO = {
    tag: '✿ Studio Craft Reel',
    title: 'A Closer Look at the Art of Embroidery',
    description: 'Every little detail, every delicate stitch, made with love.',
    poster: 'images/gallery-video-poster.jpg',
    posterAlt:
      'Two personalised handmade birthday embroidery hoops featuring pink and blue 3D dresses, decorative bows, floral embroidery, and pearls',
    videoSrc: 'videos/embroidery-showcase.mp4',
    durationLabel: '0:10 • Reel',
  };

  const GALLERY_ITEMS = [
    {
      src: 'images/photo-hoop.jpeg',
      alt: 'Couple wedding photograph framed inside a pearl-bordered floral embroidery hoop',
      tag: 'Photo Memory Hoop',
      captionTitle: 'Soni & Ayush Portrait Keepsake',
      lightboxTitle: 'Custom Couple Photo Memory Hoop',
      lightboxDesc:
        'Original creation: printed wedding portrait framed with woven pink & burgundy roses, pearl-lined hoop, magenta organza bow, and stitched names.',
      layoutClass: 'tile-featured',
      productId: 'photo-memory-hoop',
      width: 1228,
      height: 1281,
    },
    {
      src: 'images/birthday-hoop.jpeg',
      alt: 'Personalised Happy Birthday Khushi embroidery hoop with 3D blue gown and floral wreath',
      tag: 'Birthday Keepsake',
      captionTitle: '3D Dress & Birthday Calendar',
      lightboxTitle: 'Personalised Birthday Keepsake Hoop',
      lightboxDesc:
        'Original creation: Happy Birthday Khushi hoop featuring 3D blue beaded dress, braided hair, November calendar date, and stitched birthday note.',
      layoutClass: 'tile-tall',
      productId: 'birthday-keepsake-hoop',
      width: 965,
      height: 1280,
    },
    {
      src: 'images/couple-hoop.jpeg',
      alt: 'Wedding couple embroidery hoop with bride and groom in traditional attire and April calendar',
      tag: 'Wedding Keepsake',
      captionTitle: 'A Lifetime of Love & Togetherness',
      lightboxTitle: 'Couple & Wedding Keepsake Hoop',
      lightboxDesc:
        'Original creation: A lifetime of love & togetherness hoop with 3D bridal lehenga, groom turban, wedding month calendar, and roses.',
      layoutClass: 'tile-tall',
      productId: 'couple-wedding-keepsake',
      width: 1207,
      height: 1600,
    },
    {
      src: 'images/anniversary-hoop.jpeg',
      alt: 'Happy Anniversary floral embroidery hoop with champagne bow and burgundy roses',
      tag: 'Anniversary',
      captionTitle: 'Burgundy Rose Wreath',
      lightboxTitle: 'Anniversary Floral Wreath Hoop',
      lightboxDesc:
        'Complementary design inspiration: blush linen anniversary hoop with burgundy roses, gold seed beads, and champagne organza bow.',
      layoutClass: '',
      productId: 'anniversary-floral-hoop',
      width: 1024,
      height: 1024,
    },
    {
      src: 'images/personalised-hoop.jpeg',
      alt: 'Personalised Aarav 14.02 name and date embroidery hoop with dusty rose bow',
      tag: 'Personalised',
      captionTitle: 'Calligraphy Name & Date',
      lightboxTitle: 'Name & Date Calligraphy Hoop',
      lightboxDesc:
        'Complementary design inspiration: custom hand-stitched calligraphy name and special date framed by pastel blossoms.',
      layoutClass: '',
      productId: 'personalised-name-date-hoop',
      width: 1024,
      height: 1024,
    },
    {
      src: 'images/custom-hoop.jpeg',
      alt: 'Forever Cherished handmade embroidery hoop with colourful threads and brass scissors',
      tag: 'Custom Studio',
      captionTitle: 'Threads, Pearls & Bespoke Motifs',
      lightboxTitle: 'Bespoke Handmade Studio Flat-Lay',
      lightboxDesc:
        'Complementary studio detail: pearl-trimmed hoop with delicate stitched love-letter motif alongside colourful embroidery floss and brass scissors.',
      layoutClass: 'tile-wide',
      productId: 'bespoke-custom-keepsake',
      width: 1200,
      height: 896,
    },
    {
      src: 'images/photo-hoop-2.jpeg',
      alt: 'Personalised birthday photo memory hoop with floral embroidery and pink organza bow',
      tag: 'Birthday Photo Hoop',
      captionTitle: 'Birthday Portrait & Floral Bow',
      lightboxTitle: 'Birthday Photo Memory Hoop',
      lightboxDesc:
        'Personalised birthday memory hoop featuring a portrait photo framed by colourful roses, pearls, embroidered wishes, and a sequin pink organza bow.',
      layoutClass: '',
      productId: 'birthday-photo-memory-hoop',
      width: 1024,
      height: 1024,
    },
    {
      src: 'images/save-the-date-hoop.jpeg',
      alt: 'Save the Date engagement embroidery hoop with golden thread rings and eucalyptus wreath',
      tag: 'Engagement',
      captionTitle: 'Save the Date & Gold Rings',
      lightboxTitle: 'Save the Date Engagement Hoop',
      lightboxDesc:
        'Engagement announcement hoop featuring eucalyptus leaves, dusty-rose blooms, metallic gold rings, and custom couple calligraphy.',
      layoutClass: '',
      productId: 'save-the-date-engagement-hoop',
      width: 1024,
      height: 1024,
    },
    {
      src: 'images/family-photo-hoop.jpeg',
      alt: 'Family portrait embroidery hoop framed with warm peach, ivory, and burgundy flowers',
      tag: 'Family Keepsake',
      captionTitle: 'Family Portrait Memory Hoop',
      lightboxTitle: 'Family Portrait Memory Hoop',
      lightboxDesc:
        'Heartwarming family photograph framed with warm peach, ivory, and burgundy woven blossoms and custom hand-stitched script.',
      layoutClass: '',
      productId: 'family-photo-memory-hoop',
      width: 1024,
      height: 1024,
    },
    {
      src: 'images/birthday-floral-hoop.jpeg',
      alt: 'Floral bouquet and birthday cake embroidery hoop on blush linen with golden sparkles',
      tag: 'Birthday Florals',
      captionTitle: 'Floral Bouquet & Mini Cake',
      lightboxTitle: 'Floral Bouquet Birthday Hoop',
      lightboxDesc:
        'Blush linen birthday keepsake with a hand-tied pastel bouquet, miniature stitched birthday cake with candle, and golden sparkles.',
      layoutClass: '',
      productId: 'floral-cake-birthday-hoop',
      width: 1024,
      height: 1024,
    },
    {
      src: 'images/made-with-love-hoop.jpeg',
      alt: 'Lavender wreath embroidery hoop with blush roses and Made With Love calligraphy',
      tag: 'Botanical Gift',
      captionTitle: 'Lavender Wreath Keepsake',
      lightboxTitle: 'Lavender Wreath Keepsake Hoop',
      lightboxDesc:
        'Textured purple lavender stems and soft pink woven roses cradling raised calligraphy on raw cream linen.',
      layoutClass: '',
      productId: 'lavender-made-with-love-hoop',
      width: 1024,
      height: 1024,
    },
  ];

  const BASE_GALLERY_SEED_TS = 1700000000000;
  const NORMALIZED_GALLERY_ITEMS = GALLERY_ITEMS.map((item, idx) => ({
    id: `gal-seed-${idx + 1}`,
    type: item.type || 'image',
    order: idx + 1,
    visible: item.visible !== false,
    featured: Boolean(item.featured),
    createdAt: BASE_GALLERY_SEED_TS - idx * 1000,
    uploadedAt: BASE_GALLERY_SEED_TS - idx * 1000,
    ...item,
  }));

  global.GALLERY_VIDEO = GALLERY_VIDEO;
  global.GALLERY_ITEMS = NORMALIZED_GALLERY_ITEMS;
})(window);
