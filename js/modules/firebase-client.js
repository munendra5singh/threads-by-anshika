/* ==========================================================================
   THREADS BY ANSHIKA — Modular Firebase v13.5.1 Client Helper
   ==========================================================================
   Connects using the official Firebase Modular JavaScript SDK (v13.5.1) via
   native ES module imports (`firebase-app.js`, `firebase-firestore.js`,
   `firebase-auth.js`, and optional lazy `firebase-storage.js`).
   Gracefully degrades on `file://` or offline PWA launch so the public static
   showcase always renders cleanly with zero console errors.
   ========================================================================== */

(function (global) {
  'use strict';

  const TBA = (global.TBA = global.TBA || {});
  const SDK_VERSION = global.FIREBASE_SDK_VERSION || '13.5.1';
  const CDN_BASE = `https://www.gstatic.com/firebasejs/${SDK_VERSION}`;

  let initPromise = null;
  let cachedInstance = null;
  let cachedStorage = null;

  function isConfigured() {
    const cfg = global.FIREBASE_CONFIG;
    if (!cfg || typeof cfg !== 'object') return false;
    return Boolean(cfg.apiKey && cfg.authDomain && cfg.projectId && cfg.appId);
  }

  function createModularDbFacade(dbInstance, fsMod) {
    const buildQueryOrColl = (pathSegments, constraints = []) => {
      const segments = Array.isArray(pathSegments) ? pathSegments : [pathSegments];
      return {
        where(field, op, val) {
          return buildQueryOrColl(segments, [...constraints, fsMod.where(field, op, val)]);
        },
        async get() {
          const collRef = fsMod.collection(dbInstance, ...segments);
          const q = constraints.length ? fsMod.query(collRef, ...constraints) : collRef;
          return fsMod.getDocs(q);
        },
        async add(data) {
          const collRef = fsMod.collection(dbInstance, ...segments);
          return fsMod.addDoc(collRef, data);
        },
        doc(docId) {
          const docSegments = [...segments, docId];
          const docRef = fsMod.doc(dbInstance, ...docSegments);
          return {
            id: docId,
            _ref: docRef,
            collection(subName) {
              return buildQueryOrColl([...docSegments, subName]);
            },
            get: () => fsMod.getDoc(docRef),
            set: (data, opts) => fsMod.setDoc(docRef, data, opts || {}),
            update: (data) => fsMod.updateDoc(docRef, data),
            delete: () => fsMod.deleteDoc(docRef),
          };
        },
      };
    };

    return {
      _raw: dbInstance,
      _sdk: fsMod,
      collection(name) {
        return buildQueryOrColl([name]);
      },
      batch() {
        const b = fsMod.writeBatch(dbInstance);
        return {
          set: (docHandle, data, opts) => b.set(docHandle._ref, data, opts || {}),
          update: (docHandle, data) => b.update(docHandle._ref, data),
          delete: (docHandle) => b.delete(docHandle._ref),
          commit: () => b.commit(),
        };
      },
      serverTimestamp: () => fsMod.serverTimestamp(),
    };
  }

  function createModularAuthFacade(authInstance, authMod) {
    return {
      _raw: authInstance,
      _sdk: authMod,
      setPersistenceLocal: () =>
        authMod.setPersistence(authInstance, authMod.browserLocalPersistence),
      onAuthStateChanged: (cb) => authMod.onAuthStateChanged(authInstance, cb),
      signInWithEmailAndPassword: (email, password) =>
        authMod.signInWithEmailAndPassword(authInstance, email, password),
      sendPasswordResetEmail: (email) => authMod.sendPasswordResetEmail(authInstance, email),
      signOut: () => authMod.signOut(authInstance),
    };
  }

  async function initFirebase(options = {}) {
    if (!isConfigured()) return null;

    // Allow deterministic Chrome verification harness injection when offline
    if (global.__TBA_MOCK_FIREBASE__) {
      return global.__TBA_MOCK_FIREBASE__;
    }

    if (cachedInstance && (!options.auth || cachedInstance.auth)) {
      return cachedInstance;
    }

    // Never attempt cross-origin CDN ESM imports under file:// or offline states
    if (global.location?.protocol === 'file:' || global.navigator?.onLine === false) {
      return null;
    }

    try {
      const loaders = [
        import(`${CDN_BASE}/firebase-app.js`),
        import(`${CDN_BASE}/firebase-firestore.js`),
      ];
      if (options.auth) {
        loaders.push(import(`${CDN_BASE}/firebase-auth.js`));
      }

      const [appMod, fsMod, authMod] = await Promise.all(loaders);
      const app = appMod.getApps().length
        ? appMod.getApp()
        : appMod.initializeApp(global.FIREBASE_CONFIG);

      const dbInstance = fsMod.getFirestore(app);
      const dbFacade = createModularDbFacade(dbInstance, fsMod);

      let authFacade = cachedInstance?.auth || null;
      if (options.auth && authMod && !authFacade) {
        const authInstance = authMod.getAuth(app);
        authFacade = createModularAuthFacade(authInstance, authMod);
      }

      cachedInstance = {
        app,
        db: dbFacade,
        auth: authFacade,
        firestoreSdk: fsMod,
        authSdk: authMod || null,
        serverTimestamp: () => fsMod.serverTimestamp(),
        getStorageSdk: () => getStorageClient(app),
      };

      return cachedInstance;
    } catch (err) {
      console.warn('[Firebase] Running with local static showcase fallback:', err?.message || err);
      return null;
    }
  }

  async function getStorageClient(app) {
    if (global.__TBA_MOCK_FIREBASE__?.storage) {
      return global.__TBA_MOCK_FIREBASE__.storage;
    }
    if (cachedStorage) return cachedStorage;
    if (!app) {
      const inst = await initFirebase({ auth: false });
      app = inst?.app;
    }
    if (!app || global.location?.protocol === 'file:' || global.navigator?.onLine === false) {
      return null;
    }
    try {
      const storageMod = await import(`${CDN_BASE}/firebase-storage.js`);
      const storageInstance = storageMod.getStorage(app);
      cachedStorage = {
        instance: storageInstance,
        sdk: storageMod,
      };
      return cachedStorage;
    } catch {
      return null;
    }
  }

  function ensureInit(options = {}) {
    if (!initPromise || (options.auth && !cachedInstance?.auth)) {
      initPromise = initFirebase(options);
    }
    return initPromise;
  }

  TBA.firebase = {
    isConfigured,
    init: ensureInit,
    get: () => global.__TBA_MOCK_FIREBASE__ || cachedInstance,
    getStorageClient,
    serverTimestamp: () =>
      (global.__TBA_MOCK_FIREBASE__ || cachedInstance)?.serverTimestamp?.() || Date.now(),
  };
})(window);
