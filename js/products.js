/* ==========================================================================
   THREADS BY ANSHIKA — Central Product & Category Management
   ==========================================================================
   HOW TO MANAGE PRODUCTS:
   1. To ADD a product: Copy any object inside PRODUCTS_CATALOG below, paste it
      at the end (inside the [ ] brackets), give it a UNIQUE `id`, and update
      its name, category, image, descriptions, and customisation details.
   2. To EDIT a product: Update its text or image path directly below.
   3. To REMOVE a product: Delete its { ... } block (or set `available: false`
      to temporarily mark it unavailable).
   4. To ADD a category: Add a new `{ id: '...', label: '...' }` entry to
      PRODUCT_CATEGORIES below, then use that `id` in your products.

   Every product listed here automatically appears in:
   - "All Creations" and its matching category tab
   - The Product Showcase grid
   - Its own Individual Product Detail popup (#product/<id>)
   - The Custom Gift Style dropdown in the Custom Order Studio
   ========================================================================== */

(function (global) {
  'use strict';

  const PRODUCT_CATEGORIES = [
    { id: 'all', label: 'All Creations' },
    { id: 'birthday', label: 'Birthday Keepsakes' },
    { id: 'wedding', label: 'Couple & Wedding' },
    { id: 'photo', label: 'Photo Memory Hoops' },
    { id: 'anniversary', label: 'Anniversary Gifts' },
    { id: 'name', label: 'Name Embroidery' },
    { id: 'custom', label: 'Custom Handmade Gifts' },
  ];

  const PRODUCTS_CATALOG = [
    {
      id: 'birthday-keepsake-hoop',
      name: '3D Dress Birthday Keepsake Hoop',
      category: 'birthday',
      categoryLabel: 'Birthday Keepsakes',
      defaultOccasion: 'Birthday',
      image: 'images/birthday-hoop.jpeg',
      additionalImages: [
        'images/birthday-floral-hoop.jpeg',
        'images/personalised-hoop.jpeg',
      ],
      order: 1,
      available: true,
      availabilityLabel: 'Made to Order',
      price: '', // Optional: e.g. '₹1,499' (leave empty for custom quote enquiries)
      shortDescription:
        'Hand-stitched birthday hoop with 3D fabric dress, birth calendar date, stitched note, and pearl rim.',
      fullDescription:
        'A signature birthday keepsake crafted on soft blush linen inside a pearl-studded hoop topped with a magenta organza bow. Features a 3D pleated dress figure with braided hair and tiny flower bouquet, a miniature stitched birthday calendar highlighting their birth date with a heart, a framed birthday note, and French-knot floral garlands.',
      customisation: {
        nameCustomisation:
          'Recipient name & birth year embroidered in raised thread above the design.',
        specialDates:
          'Full birth-month calendar stitched with a tiny heart marking the birthday date.',
        personalMessages:
          'Includes a miniature stitched note frame for a custom birthday wish or blessing.',
        photographRequirements:
          'No photograph needed — illustrated through 3D fabric dress & braided hair details.',
        designPreferences:
          'Choose dress colour, hair style, organza bow shade, and floral palette.',
        craftDetails: [
          'Pearl-beaded circular hoop with sheer organza ribbon bow',
          '3D fabric gown & braided yarn hair applique',
          'Hand-stitched birth month calendar & mini framed wish',
        ],
      },
    },
    {
      id: 'couple-wedding-keepsake',
      name: 'Bridal & Groom Wedding Hoop',
      category: 'wedding',
      categoryLabel: 'Couple & Wedding',
      defaultOccasion: 'Wedding',
      image: 'images/couple-hoop.jpeg',
      additionalImages: [
        'images/save-the-date-hoop.jpeg',
        'images/photo-hoop.jpeg',
      ],
      order: 2,
      available: true,
      availabilityLabel: 'Made to Order',
      price: '',
      shortDescription:
        'Heirloom wedding hoop with 3D bridal lehenga, groom turban, couple names, and wedding calendar.',
      fullDescription:
        'Celebrate a lifetime of togetherness with this deeply detailed Indian wedding keepsake. Crafted on crisp ivory fabric framed with pearls and a sparkling pastel-blue tulle bow, it pairs miniature 3D bride and groom attire—complete with sequined netted dupatta and golden turban—with woven roses, couple names, and the wedding month calendar.',
      customisation: {
        nameCustomisation: 'Both partner names stitched with tiny embroidered hearts.',
        specialDates:
          'Wedding month & year calendar with the special wedding date marked in red thread.',
        personalMessages:
          'Custom wedding quote such as "A lifetime of love & togetherness" or couple vows.',
        photographRequirements:
          'Share attire reference photos if you want the 3D lehenga or sherwani colours matched.',
        designPreferences:
          'Customise bridal dupatta shade, turban hue, floral wreath colours, and tulle bow.',
        craftDetails: [
          '3D netted bridal lehenga with pearl & silver trim',
          'Hand-woven dimensional roses & leafy vines',
          'Pearl-rimmed frame topped with a sheer tulle bow',
        ],
      },
    },
    {
      id: 'photo-memory-hoop',
      name: 'Couple Photo Memory Hoop',
      category: 'photo',
      categoryLabel: 'Photo Memory Hoops',
      defaultOccasion: 'Wedding',
      image: 'images/photo-hoop.jpeg',
      additionalImages: [
        'images/family-photo-hoop.jpeg',
        'images/couple-hoop.jpeg',
      ],
      order: 3,
      available: true,
      availabilityLabel: 'Made to Order',
      price: '',
      shortDescription:
        'Your cherished couple photograph framed seamlessly in hand-stitched roses, pearls, and raised names.',
      fullDescription:
        'Transform a favourite wedding or couple portrait into a tactile heirloom wall piece. Your high-resolution photograph sits seamlessly within blush linen surrounded by lush hand-woven pink and burgundy roses, emerald leaves, tiny pearl beads, embroidered hearts, and raised script names beneath the portrait.',
      customisation: {
        nameCustomisation:
          'Couple names embroidered in raised satin-stitch calligraphy below the photo.',
        specialDates:
          'Optional wedding or engagement date stitched along the lower vine.',
        personalMessages:
          'Can include a short subtitle, initials, or tiny heart accents.',
        photographRequirements:
          '1 clear, well-lit portrait or couple photo shared via WhatsApp or Email after enquiry.',
        designPreferences:
          'Select blush or ivory backing fabric, rose colours, and pearl-accented organza bow.',
        craftDetails: [
          'Archival fabric-mounted portrait integrated into the hoop',
          'Hand-embroidered woven roses & pearl scatter details',
          'Pearl-studded hoop rim with pearl-cluster organza bow',
        ],
      },
    },
    {
      id: 'birthday-photo-memory-hoop',
      name: 'Birthday Photo Memory Hoop',
      category: 'photo',
      categoryLabel: 'Photo Memory Hoops',
      defaultOccasion: 'Birthday',
      image: 'images/photo-hoop-2.jpeg',
      additionalImages: [
        'images/family-photo-hoop.jpeg',
        'images/couple-hoop.jpeg',
      ],
      order: 4,
      available: true,
      availabilityLabel: 'Made to Order',
      price: '',
      shortDescription:
        'A personalised birthday memory hoop featuring your favourite photograph, embroidered birthday wishes, colourful floral details, and a beautiful pink organza bow.',
      fullDescription:
        'Celebrate a special birthday with a personalised handmade photo memory hoop. Featuring your favourite photograph mounted on soft blush-pink fabric, this beautiful keepsake is decorated with hand-embroidered pink roses, colourful flowers, green leaves, tiny red hearts, and delicate pearl embellishments. The black circular frame is finished with pearl detailing and topped with a gorgeous pink organza bow decorated with golden sequins. Personalised with the birthday person’s name, birthday wishes, and a special date, making it a memorable gift to cherish forever.',
      customisation: {
        nameCustomisation:
          'Birthday person’s name embroidered in colourful raised lettering above the photograph.',
        specialDates:
          'Add a birth date or any special date along the bottom of the hoop.',
        personalMessages:
          'Include personalised birthday wishes, blessings, favourite quotes, or a short heartfelt message.',
        photographRequirements:
          '1 clear, high-resolution portrait photograph shared via WhatsApp or Email after enquiry.',
        designPreferences:
          'Choose blush pink or ivory backing fabric, floral embroidery colours, bow style, and pearl embellishments.',
        craftDetails: [
          'High-quality photograph mounted in the centre of the hoop',
          'Hand-embroidered colourful flowers, roses, and green leaves',
          'Personalised raised satin-stitch birthday lettering',
          'Decorative birthday wishes embroidered beside the photograph',
          'Black circular hoop rim decorated with pearl embellishments',
          'Pink organza bow with golden sequin detailing',
          'Personalised date embroidery at the bottom',
        ],
      },
    },
    {
      id: 'anniversary-floral-hoop',
      name: 'Anniversary Rose Wreath Hoop',
      category: 'anniversary',
      categoryLabel: 'Anniversary Gifts',
      defaultOccasion: 'Anniversary',
      image: 'images/anniversary-hoop.jpeg',
      additionalImages: [
        'images/photo-hoop.jpeg',
        'images/save-the-date-hoop.jpeg',
      ],
      order: 5,
      available: true,
      availabilityLabel: 'Made to Order',
      price: '',
      shortDescription:
        'Blush linen anniversary hoop with burgundy roses, intertwined hearts, and champagne organza bow.',
      fullDescription:
        'An understated, romantic keepsake designed for wedding anniversaries and relationship milestones. Warm blush-ivory linen frames raised burgundy calligraphy ("Happy Anniversary") with two intertwined stitched hearts, encircled by deep burgundy and soft pink woven roses, sage foliage, and tiny golden seed beads.',
      customisation: {
        nameCustomisation:
          'Add partner names or milestone year (e.g., "1st Anniversary" or "5 Years").',
        specialDates:
          'Stitched anniversary date or year tucked gracefully beneath the intertwined hearts.',
        personalMessages:
          'Custom romantic phrase, song lyric line, or couple initials.',
        photographRequirements:
          'Embroidery-only design (can optionally be adapted to include a small photo).',
        designPreferences:
          'Burgundy & blush rose wreath, champagne-gold seed beads, and champagne organza bow.',
        craftDetails: [
          'Hand-stitched burgundy & blush French-knot and woven roses',
          'Golden seed-bead highlights & intertwined thread hearts',
          'Champagne sheer organza bow with pearl knot cluster',
        ],
      },
    },
    {
      id: 'personalised-name-date-hoop',
      name: 'Botanical Name & Date Hoop',
      category: 'name',
      categoryLabel: 'Name Embroidery',
      defaultOccasion: 'Other',
      image: 'images/personalised-hoop.jpeg',
      additionalImages: [
        'images/made-with-love-hoop.jpeg',
        'images/custom-hoop.jpeg',
      ],
      order: 6,
      available: true,
      availabilityLabel: 'Made to Order',
      price: '',
      shortDescription:
        'Timeless calligraphy name and meaningful date framed by pastel blossoms and dusty-rose tulle bow.',
      fullDescription:
        'Delicate, airy, and timeless—this name embroidery hoop highlights a loved one’s name in lush burgundy script alongside a meaningful date accented with miniature hearts and golden knots. Framed by a soft wreath of pastel mauve, dusty blue, and blush blossoms on ivory cotton-linen.',
      customisation: {
        nameCustomisation:
          'Any single name, baby name, or short couple monogram in bold calligraphy stitch.',
        specialDates:
          'Birth date, anniversary date, or milestone day formatted cleanly (e.g., 14 • 02).',
        personalMessages:
          'Optional tiny tagline or initial beneath the floral wreath.',
        photographRequirements:
          'No photograph required — typography and botanical floral wreath take centre stage.',
        designPreferences:
          'Choose nursery pastels, dusty rose & mauve, or bold burgundy & sage tones.',
        craftDetails: [
          'Raised calligraphy hand-embroidery on ivory cotton-linen',
          'Pastel woven roses, lazy-daisy blooms & French knots',
          'Pearl-lined dark hoop topped with dusty-rose tulle bow',
        ],
      },
    },
    {
      id: 'bespoke-custom-keepsake',
      name: 'Forever Cherished Studio Hoop',
      category: 'custom',
      categoryLabel: 'Custom Handmade Gifts',
      defaultOccasion: 'Other',
      image: 'images/custom-hoop.jpeg',
      additionalImages: [
        'images/made-with-love-hoop.jpeg',
        'images/personalised-hoop.jpeg',
      ],
      order: 7,
      available: true,
      availabilityLabel: 'Made to Order',
      price: '',
      shortDescription:
        'Bespoke handmade hoop with stitched love-letter envelope motif, botanical ring, and quote.',
      fullDescription:
        'Created for moments that deserve something truly one-of-a-kind—from Mother’s Day and Rakhi to graduations and housewarmings. Features delicate wildflower sprigs, tiny gold beads, an adorable miniature embroidered envelope sealed with a pink heart, and bespoke script tailored entirely to your occasion.',
      customisation: {
        nameCustomisation:
          'Add recipient name, family surname, or "To / From" personalisation.',
        specialDates:
          'Optional occasion date or year subtly integrated into the botanical border.',
        personalMessages:
          'Fully custom quote, inside joke, blessing, or dedication.',
        photographRequirements:
          'Optional — we can keep it purely illustrative or weave in a mini keepsake photo.',
        designPreferences:
          'Discuss custom motifs (envelopes, hobbies, pets, florals) and colour theme one-on-one.',
        craftDetails: [
          'Miniature stitched envelope & heart motif',
          'Golden seed-bead botanical garland on cream linen',
          'Pearl-accented hoop with deep rose organza bow',
        ],
      },
    },
    {
      id: 'save-the-date-engagement-hoop',
      name: 'Save the Date Engagement Hoop',
      category: 'wedding',
      categoryLabel: 'Couple & Wedding',
      defaultOccasion: 'Engagement',
      image: 'images/save-the-date-hoop.jpeg',
      additionalImages: [
        'images/couple-hoop.jpeg',
        'images/anniversary-hoop.jpeg',
      ],
      order: 8,
      available: true,
      availabilityLabel: 'Made to Order',
      price: '',
      shortDescription:
        'Engagement & wedding announcement hoop with golden thread rings, eucalyptus wreath, and couple names.',
      fullDescription:
        'An elegant engagement or pre-wedding keepsake designed for ceremony décor, proposal photoshoots, or gifting the newly engaged couple. Hand-embroidered eucalyptus leaves and dusty-rose flowers encircle two golden stitched rings above raised burgundy "Save the Date" calligraphy and the couple’s names.',
      customisation: {
        nameCustomisation:
          'Bride & groom names or family names stitched in matching burgundy script.',
        specialDates:
          'Engagement or upcoming wedding date stitched neatly beneath the couple names.',
        personalMessages:
          'Change header to "Engaged", "Save the Date", or "Mr & Mrs" to fit your celebration.',
        photographRequirements:
          'No photograph required — ideal as a photo-shoot prop or wall keepsake.',
        designPreferences:
          'Blush organza bow, eucalyptus & rose tones, and metallic gold ring embroidery.',
        craftDetails: [
          'Metallic gold intertwined ring embroidery',
          'Eucalyptus leaf & dusty-rose botanical wreath',
          'Pearl-dotted wooden hoop with blush organza bow',
        ],
      },
    },
    {
      id: 'family-photo-memory-hoop',
      name: 'Family Portrait Memory Hoop',
      category: 'photo',
      categoryLabel: 'Photo Memory Hoops',
      defaultOccasion: 'Anniversary',
      image: 'images/family-photo-hoop.jpeg',
      additionalImages: [
        'images/photo-hoop.jpeg',
        'images/custom-hoop.jpeg',
      ],
      order: 9,
      available: true,
      availabilityLabel: 'Made to Order',
      price: '',
      shortDescription:
        'Heartwarming family photograph framed with warm peach, ivory & burgundy blossoms and custom script.',
      fullDescription:
        'Preserve a treasured family moment—parents, grandparents, siblings, or a baby’s first smile—inside an heirloom linen hoop. Your printed photograph is flanked by symmetrical clusters of ivory, warm peach, and deep burgundy woven flowers with pearl droplets and rich brown script beneath.',
      customisation: {
        nameCustomisation:
          'Family surname, children’s names, or "Always Together" script beneath the portrait.',
        specialDates:
          'Optional year or milestone date (e.g., "Est. 2021" or Parents’ Anniversary).',
        personalMessages:
          'Short family motto or loving dedication stitched below the photograph.',
        photographRequirements:
          '1 high-resolution horizontal or square family photo shared over WhatsApp or Email.',
        designPreferences:
          'Warm peach, burgundy & ivory florals with dusty-rose organza bow and eucalyptus sprig.',
        craftDetails: [
          'Landscape family photo integration on textured linen',
          'Symmetrical peach, ivory & burgundy rose clusters',
          'Pearl-trimmed dark hoop with dusty-rose bow',
        ],
      },
    },
    {
      id: 'floral-cake-birthday-hoop',
      name: 'Floral Bouquet Birthday Hoop',
      category: 'birthday',
      categoryLabel: 'Birthday Keepsakes',
      defaultOccasion: 'Birthday',
      image: 'images/birthday-floral-hoop.jpeg',
      additionalImages: [
        'images/birthday-hoop.jpeg',
        'images/personalised-hoop.jpeg',
      ],
      order: 10,
      available: true,
      availabilityLabel: 'Made to Order',
      price: '',
      shortDescription:
        'Blush linen birthday hoop featuring an embroidered flower bouquet, mini birthday cake, and golden sparkles.',
      fullDescription:
        'A sweet, joyful birthday gift crafted for friends, sisters, mothers, or colleagues. On soft blush-pink linen dotted with golden French-knot sparkles sits a pastel hand-tied floral bouquet beside a dainty embroidered birthday cake with a lit candle and heartfelt script below.',
      customisation: {
        nameCustomisation:
          'Include the birthday person’s name (e.g., "Happy Birthday Ananya" or "Wishing You Joy").',
        specialDates:
          'Optional birth date or milestone age ("21", "30") stitched beside the candle.',
        personalMessages:
          'Custom short birthday wish or celebratory line in burgundy script.',
        photographRequirements:
          'No photograph needed — playful floral bouquet & cake embroidery design.',
        designPreferences:
          'Select bouquet colours, cake frosting palette, and champagne-pink organza bow.',
        craftDetails: [
          'Hand-tied pastel flower bouquet in dimensional stitchwork',
          'Miniature embroidered birthday cake with glowing candle',
          'Pearl-bordered hoop with champagne-pink organza bow',
        ],
      },
    },
    {
      id: 'lavender-made-with-love-hoop',
      name: 'Lavender Wreath Keepsake Hoop',
      category: 'custom',
      categoryLabel: 'Custom Handmade Gifts',
      defaultOccasion: 'Other',
      image: 'images/made-with-love-hoop.jpeg',
      additionalImages: [
        'images/personalised-hoop.jpeg',
        'images/custom-hoop.jpeg',
      ],
      order: 11,
      available: true,
      availabilityLabel: 'Made to Order',
      price: '',
      shortDescription:
        'Lavender sprigs, blush roses, and heartfelt calligraphy framed in a pearl-rimmed natural hoop.',
      fullDescription:
        'Created for thank-you gifts, friendship keepsakes, nursery walls, and gentle everyday encouragement. Fragrant-looking purple lavender stems and soft pink woven roses cradle raised rose-burgundy script ("Made With Love") and a tiny stitched heart on raw cream linen.',
      customisation: {
        nameCustomisation:
          'Personalise the centre text with any name, initial, or two-word title.',
        specialDates:
          'Optional meaningful date or year below the stitched heart.',
        personalMessages:
          'Replace "Made With Love" with your custom 2–4 word sentiment or blessing.',
        photographRequirements:
          'No photograph required — serene botanical wreath and calligraphy focal point.',
        designPreferences:
          'Lavender & sage green palette with mauve tulle bow, or customise to match room décor.',
        craftDetails: [
          'Textured purple lavender sprigs & blush woven roses',
          'Natural cream linen framed with full-circle pearl trim',
          'Soft mauve-pink sheer tulle bow accent',
        ],
      },
    },
  ];

  global.PRODUCT_CATEGORIES = PRODUCT_CATEGORIES;
  global.PRODUCTS_CATALOG = PRODUCTS_CATALOG;
})(window);
