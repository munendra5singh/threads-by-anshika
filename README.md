# Threads by Anshika — Handmade Personalized Gifts Website

A static, beginner-friendly showcase and custom gift enquiry website for **Threads by Anshika**.  
Customers can browse handmade embroidery hoops by category, inspect close-up photos and personalisation options, explore the gallery and craft reel, and send custom gift enquiries directly via **WhatsApp** or **Email**.

---

## 1. Complete Project Structure

```text
threads-by-anshika-main/
│
├── index.html                  # Main storefront webpage (HTML)
├── admin.html                  # Firebase Admin CMS Dashboard (Auth-protected)
├── manifest.webmanifest        # PWA app manifest (name, icons, standalone mode)
├── service-worker.js           # Offline caching & PWA update service worker
├── offline.html                # Branded offline fallback page
├── firestore.rules             # Strict Firestore security rules (/admins/{uid})
├── storage.rules               # Strict Firebase Storage MIME/size/admin rules
│
├── css/
│   ├── styles.css              # Complete blush luxury & dark mode styling
│   └── admin.css               # Blush boutique styling for Admin Studio
│
├── js/
│   ├── config.js               # ★ Fallback brand name, WhatsApp, Instagram, Email, Logo, Settings
│   ├── firebase-config.js      # ★ Firebase public web app config (apiKey, projectId, etc.)
│   ├── products.js             # ★ Fallback categories and handmade products
│   ├── gallery-data.js         # ★ Fallback gallery photos and showcase video reel
│   ├── app.js                  # Starts all website features when the page loads
│   │
│   ├── admin/                  # Admin Studio modules (loaded only on admin.html)
│   │   ├── admin-app.js        # Hash router (#dashboard..#content), KPIs & Firestore seeder
│   │   ├── admin-auth.js       # Firebase Email/Password auth, reset & /admins verification
│   │   ├── admin-categories.js # Category CRUD + thumbnail upload
│   │   ├── admin-content.js    # Hero text, banners, announcements, contact & featured picker
│   │   ├── admin-gallery.js    # Gallery bulk upload, video upload, captions & visibility
│   │   ├── admin-products.js   # Product CRUD, duplicate, price, tags, images & ordering
│   │   └── admin-storage.js    # Firebase Storage upload validation & progress helpers
│   │
│   └── modules/                # Clean, single-purpose storefront modules
│       ├── animations.js       # Smooth scroll-reveal animations
│       ├── cms-loader.js       # Hydrates storefront live from Cloud Firestore (with static fallback)
│       ├── contact.js          # Updates WhatsApp, Instagram, Email, logo & footer year from config.js
│       ├── custom-order.js     # 4-step Custom Order Studio wizard, validation & enquiry builder
│       ├── falling-threads.js  # Colourful embroidery shower & menu control panel
│       ├── firebase-client.js  # Safe Firebase Compat initializer
│       ├── gallery.js          # Renders Keepsake Gallery, Show More/Less & video modal
│       ├── lightbox.js         # Full-size photo lightbox viewer
│       ├── navigation.js       # Sticky header, active section links, mobile drawer & scroll-top button
│       ├── product-details.js  # Product Detail popup (#product/<id>) & photo carousel
│       ├── pwa-install.js      # Custom PWA Install App banner, modal & iOS Safari guide
│       ├── pwa-update.js       # Service worker registration, offline status & safe update prompt
│       ├── showcase.js         # Category tabs, product cards, Show More/Less & scroll indicators
│       ├── theme.js            # Light / Dark mode switcher with saved preference
│       ├── utils.js            # Shared helpers, modal scroll-lock & catalog validation
│       └── whatsapp.js         # Formats and opens WhatsApp enquiry links
│
├── images/                     # Product photos, logo, favicon, preview & PWA icons (images/icons/)
├── videos/                     # Studio craft reel videos (.mp4)
└── README.md                   # This beginner-friendly management guide
```

> **Tip:** For day-to-day updates, you usually only need to touch **`js/config.js`**, **`js/products.js`**, **`js/gallery-data.js`**, and the **`images/`** folder!

---

## 2. How to Add a New Product

Open **`js/products.js`**, scroll to `PRODUCTS_CATALOG`, and copy-paste a product block right before the closing `];`.

Make sure:
1. **`id`** is completely unique (lowercase letters, numbers, and hyphens only — no duplicates!).
2. **`category`** matches one of the `id` values in `PRODUCT_CATEGORIES`.
3. **`order`** is a number controlling display order (for example, `12`).
4. **`image`** points to a real file inside `images/`.

### Example: Adding a New Product

```js
    {
      id: 'baby-birth-announcement-hoop', // Must be unique!
      name: 'Baby Birth Announcement Hoop',
      category: 'custom',                 // Matches a category id in PRODUCT_CATEGORIES
      categoryLabel: 'Custom Handmade Gifts',
      defaultOccasion: 'Baby Shower',     // Pre-selects Occasion in Custom Order form
      image: 'images/baby-hoop.jpeg',     // Put your photo in images/baby-hoop.jpeg
      additionalImages: [
        'images/personalised-hoop.jpeg',
      ],
      order: 12,
      available: true,                    // Set false to mark "Currently Unavailable"
      availabilityLabel: 'Made to Order',
      price: '',                          // Optional: e.g. '₹1,499' or leave '' for custom quote
      shortDescription:
        'Sweet nursery embroidery hoop stitched with baby name, birth date, weight, and pastel florals.',
      fullDescription:
        'A keepsake nursery wall hoop welcoming the little one with hand-stitched calligraphy, birth details, and delicate pastel blossoms.',
      customisation: {
        nameCustomisation: 'Baby full name embroidered in raised script.',
        specialDates: 'Birth date, time, weight, and length stitched neatly.',
        personalMessages: 'Add a loving blessing or welcome quote.',
        photographRequirements: 'No photograph required.',
        designPreferences: 'Choose pastel pink, powder blue, mint, or ivory tones.',
        craftDetails: [
          'Soft pastel floral wreath with French knots',
          'Pearl-bordered circular wooden hoop',
          'Matching satin or organza ribbon bow',
        ],
      },
    },
```

Once saved, your new product automatically appears in:
- **All Creations**
- **Its matching category tab**
- **The Product Showcase**
- **Its own Product Detail popup** (`#product/baby-birth-announcement-hoop`)
- **The Preferred Gift Style dropdown** in the Custom Order Studio

---

## 3. How to Remove a Product

1. Open **`js/products.js`**.
2. Find the product block `{ id: '...', ... }` inside `PRODUCTS_CATALOG`.
3. Either:
   - **Temporarily mark it unavailable:** Change `available: true,` to `available: false,` (it will display a `"Currently Unavailable"` badge, or be hidden completely if you set `showUnavailableProducts: false` in `js/config.js`), **OR**
   - **Permanently remove it:** Delete everything from its opening `{` to its matching closing `},`.

---

## 4. How to Change Product Prices (If Applicable)

By default, custom keepsakes use quote-based enquiries (`price: ''`).  
If you want to show a starting or fixed price on any item:

1. Open **`js/products.js`**.
2. Find the product and update its `price` field:
   ```js
   price: 'Starting at ₹1,499',
   ```
3. To hide the price again and go back to quote-only enquiries, set it back to empty quotes:
   ```js
   price: '',
   ```

---

## 5. How to Change Product Images

1. Copy your new `.jpeg`, `.jpg`, or `.png` photo into the **`images/`** folder (avoid spaces in file names; use lowercase words with hyphens like `new-wedding-hoop.jpeg`).
2. Open **`js/products.js`**.
3. Update the `image` (main card photo) and/or `additionalImages` (extra slides inside the popup):
   ```js
   image: 'images/new-wedding-hoop.jpeg',
   additionalImages: [
     'images/save-the-date-hoop.jpeg',
     'images/photo-hoop.jpeg',
   ],
   ```

---

## 6. How to Add a New Category

1. Open **`js/products.js`**.
2. Find `PRODUCT_CATEGORIES` at the top and add a new `{ id: '...', label: '...' }` line:
   ```js
   const PRODUCT_CATEGORIES = [
     { id: 'all', label: 'All Creations' },
     { id: 'birthday', label: 'Birthday Keepsakes' },
     { id: 'wedding', label: 'Couple & Wedding' },
     { id: 'photo', label: 'Photo Memory Hoops' },
     { id: 'anniversary', label: 'Anniversary Gifts' },
     { id: 'name', label: 'Name Embroidery' },
     { id: 'custom', label: 'Custom Handmade Gifts' },
     { id: 'baby', label: 'Baby & Nursery' }, // ← New category!
   ];
   ```
3. Assign `category: 'baby'` and `categoryLabel: 'Baby & Nursery'` to any products that belong there.
4. Refresh the page — the new category tab appears automatically in the showcase filter bar!

---

## 7. How to Change Product Descriptions

1. Open **`js/products.js`**.
2. Edit:
   - `shortDescription` — Shown on the product card (kept concise to 1–2 lines).
   - `fullDescription` — Shown when a customer opens the Product Detail popup.
   - `customisation` — Controls Name Customisation, Special Dates, Personal Messages, Photograph & Design notes, and Craft Highlights inside the popup.

---

## 8. How to Update WhatsApp Details

1. Open **`js/config.js`**.
2. Update `whatsappNumber` (country code + digits only, **no `+`, spaces, or dashes**) and `whatsappDisplay` (how visitors see it):
   ```js
   whatsappNumber: '919876543210',
   whatsappDisplay: '+91 9876543210',
   ```
3. Save and refresh — every WhatsApp button (header drawer, contact section, floating quick button, product popup, and custom order form) updates automatically!

---

## 9. How to Update Instagram and Email

1. Open **`js/config.js`**.
2. Update Instagram and Email settings:
   ```js
   instagramUrl: 'https://www.instagram.com/your_handle/',
   instagramDisplay: '@your_handle',

   email: 'yourname@example.com',
   emailDisplay: 'yourname@example.com',
   ```
   *(If you ever want to temporarily hide Instagram links, set `instagramUrl: ''` and `instagramDisplay: ''`.)*

---

## 10. How to Change the Website Logo & Favicon

1. Put your new logo image in **`images/`** (for example, `images/new-logo.jpeg`) and your browser tab icon in **`images/`** (for example, `images/favicon.png`).
2. Open **`js/config.js`** and update:
   ```js
   logoPath: 'images/new-logo.jpeg',
   logoAlt: 'Threads by Anshika logo',
   faviconPath: 'images/favicon.png',
   ```
   This updates the header logo, mobile drawer logo, footer logo, and favicon across the site.

---

## 11. How to Manage Gallery Images & Video Reel

1. Open **`js/gallery-data.js`**.
2. To **add a photo** to The Keepsake Gallery, copy one object inside `GALLERY_ITEMS`, paste it into the list, and update its image path, title, description, and matching `productId`:
   ```js
   {
     src: 'images/my-new-hoop.jpeg',
     alt: 'Description of the embroidery hoop for accessibility',
     tag: 'Wedding Keepsake',
     captionTitle: 'Short Card Title',
     lightboxTitle: 'Full Lightbox Heading',
     lightboxDesc: 'Detailed craft note shown inside the full-size photo viewer.',
     layoutClass: '', // Optional: 'tile-featured', 'tile-tall', or 'tile-wide' on desktop
     productId: 'couple-wedding-keepsake', // Links "Request Similar Keepsake" to this product
   },
   ```
3. To **remove a photo**, delete its `{ ... }` block from `GALLERY_ITEMS`.
4. To **update the featured video reel**, edit `GALLERY_VIDEO` at the top of `js/gallery-data.js`.

---

## 12. How to Run and Publish the Website

### Preview Locally on Your Computer
- **Easiest way:** Double-click **`index.html`** to open it directly in Chrome, Edge, Firefox, or Safari.
- **Or with a local server (recommended for testing):**
  ```bash
  # Using Python (no extra tools required)
  python -m http.server 8080
  ```
  Then open `http://localhost:8080` in your browser.

### Publish Online (Free Static Hosting)
Because this website is 100% static HTML, CSS, and JavaScript (no backend or paid database needed), you can publish the entire folder for free on:
- **GitHub Pages:** Push all files (`index.html`, `css/`, `js/`, `images/`, `videos/`) to a GitHub repository and enable **Settings → Pages**.
- **Netlify:** Drag and drop the entire project folder into [Netlify Drop](https://app.netlify.com/drop).
- **Vercel:** Import your repository or deploy via Vercel CLI (`vercel`).

*(If you deploy to a new web address, remember to also update the Open Graph `og:url`, `og:image`, and `twitter:image` URLs near lines 22–33 of `index.html` so WhatsApp link previews point to your live domain.)*

---

## 13. Firebase Admin CMS Setup (`admin.html`)

This site works **100% statically on GitHub Pages** with your fallback data (`js/products.js`, `js/gallery-data.js`, `js/config.js`), and is pre-configured for Firebase project **`threads-by-anshika`** using the **Firebase v13.5.1 Modular JavaScript SDK**:

1. **Publish Security Rules in Firebase Console**:
   - **Authentication → Sign-in method**: enable **Email/Password** and ensure your admin user (`TZ3f7HvwxbdAJzOSKdd7fq808Gy1`) is created.
   - **Authentication → Settings → Authorized domains**: add your GitHub Pages domain (e.g., `username.github.io`) and `localhost`.
   - **Cloud Firestore → Rules**: publish the contents of **`firestore.rules`** (restricts all writes & draft reads to `request.auth.uid == 'TZ3f7HvwxbdAJzOSKdd7fq808Gy1'`).
   - *(Optional extra safeguard)* In Cloud Firestore, create document `admins/TZ3f7HvwxbdAJzOSKdd7fq808Gy1`:
     ```json
     {
       "email": "your-admin-email@example.com",
       "role": "admin",
       "active": true
     }
     ```
2. **Firebase Spark Plan & Media Uploads**:
   - On the free **Spark** tier, Cloud Storage (`firebasestorage.app`) is not provisioned on newer projects unless upgraded to Blaze.
   - When Storage is unavailable, image uploads inside `admin.html` automatically optimize photos cleanly (`< 220 KB`) into Firestore, or you can commit files inside **`images/`** / **`videos/`** on GitHub and enter relative paths (`images/my-hoop.jpeg`), or paste hosted HTTPS image URLs. If Firebase Storage is later enabled, publish **`storage.rules`** too.
3. **Open `admin.html` (`Admin Login 🔐`) & Import Initial Data**:
   - Click **Admin Login 🔐** in the website navigation bar, mobile drawer, or footer.
   - Sign in with your Firebase Email & Password (`admin.html` redirects authorized admins to `#dashboard`).
   - Click **Seed Initial Data** on the Dashboard to copy existing products, categories, gallery media, and contact details into Firestore in one click!
