/* ==========================================================================
   THREADS BY ANSHIKA — Firebase Project Configuration (v13.5.1 Modular SDK)
   ==========================================================================
   Public Web App configuration for Firebase project: threads-by-anshika.
   Security is enforced server-side by Firebase Authentication + Firestore /
   Storage Security Rules — never store passwords or private keys here.
   ========================================================================== */

(function (global) {
  'use strict';

  const firebaseConfig = {
    apiKey: "AIzaSyC906ufVdolCfwC54Ju-LM6tt7MWDMBeW8",
    authDomain: "threads-by-anshika.firebaseapp.com",
    projectId: "threads-by-anshika",
    storageBucket: "threads-by-anshika.firebasestorage.app",
    messagingSenderId: "754068635878",
    appId: "1:754068635878:web:acc9e7bc22214d63f23b27",
    measurementId: "G-1SY132VWJG"
  };

  // Authorized Admin UID Allowlist (validated after Firebase Email/Password sign-in
  // AND enforced server-side by Cloud Firestore & Storage Security Rules)
  const AUTHORIZED_ADMIN_UIDS = [
    "TZ3f7HvwxbdAJzOSKdd7fq808Gy1",
    "mHa0vUDCG2bUYhegvnSYN26YKxl2"
  ];
  const AUTHORIZED_ADMIN_UID = AUTHORIZED_ADMIN_UIDS[0];
  const FIREBASE_SDK_VERSION = "13.5.1";

  global.FIREBASE_CONFIG = firebaseConfig;
  global.AUTHORIZED_ADMIN_UIDS = AUTHORIZED_ADMIN_UIDS;
  global.AUTHORIZED_ADMIN_UID = AUTHORIZED_ADMIN_UID;
  global.FIREBASE_SDK_VERSION = FIREBASE_SDK_VERSION;
})(window);
