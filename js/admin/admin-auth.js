/* ==========================================================================
   THREADS BY ANSHIKA — Modular Admin Authentication & UID/Role Verification
   ==========================================================================
   Uses Firebase v13.5.1 Modular Authentication (Email/Password), Forgot
   Password reset, LOCAL session persistence, no public registration, and strict
   authorized-admin UID allowlist + server-backed Firestore verification.
   ========================================================================== */

(function (global) {
  'use strict';

  const ADMIN = (global.TBA_ADMIN = global.TBA_ADMIN || {});

  function snapExists(snap) {
    if (!snap) return false;
    return typeof snap.exists === 'function' ? snap.exists() : Boolean(snap.exists);
  }

  async function initAuth(onAuthorizedAdmin, onSignedOut) {
    const setupBanner = document.getElementById('admin-setup-banner');
    const loginView = document.getElementById('admin-login-view');
    const appView = document.getElementById('admin-app-view');

    const loginForm = document.getElementById('admin-login-form');
    const forgotForm = document.getElementById('admin-forgot-form');
    const emailInput = document.getElementById('login-email');
    const passwordInput = document.getElementById('login-password');
    const togglePassBtn = document.getElementById('toggle-password-btn');
    const loginErrEl = document.getElementById('login-error');
    const loginSubmitBtn = document.getElementById('login-submit-btn');

    const openForgotBtn = document.getElementById('open-forgot-btn');
    const backToLoginBtn = document.getElementById('back-to-login-btn');
    const forgotEmailInput = document.getElementById('forgot-email');
    const forgotFeedbackEl = document.getElementById('forgot-feedback');
    const forgotSubmitBtn = document.getElementById('forgot-submit-btn');

    const logoutBtn = document.getElementById('admin-logout-btn');
    const userNameEl = document.getElementById('admin-user-name');
    const userEmailEl = document.getElementById('admin-user-email');

    // Admin names are matched using Firebase UID, not email.
    const ADMIN_DISPLAY_NAMES = {
      'TZ3f7HvwxbdAJzOSKdd7fq808Gy1': 'Munendra (Admin)',
      'mHa0vUDCG2bUYhegvnSYN26YKxl2': 'Anshika (Admin)'
    };

    const setError = (el, msg) => {
      if (!el) return;
      el.textContent = msg || '';
      el.hidden = !msg;
    };

    const showAuthScreen = () => {
      if (loginView) loginView.hidden = false;
      if (appView) appView.hidden = true;
    };

    const showDashboardScreen = () => {
      if (loginView) loginView.hidden = true;
      if (appView) appView.hidden = false;
    };

    togglePassBtn?.addEventListener('click', () => {
      if (!passwordInput) return;
      const isHidden = passwordInput.type === 'password';
      passwordInput.type = isHidden ? 'text' : 'password';
      togglePassBtn.textContent = isHidden ? 'Hide' : 'Show';
    });

    openForgotBtn?.addEventListener('click', () => {
      if (loginForm) loginForm.hidden = true;
      if (forgotForm) forgotForm.hidden = false;
      if (forgotEmailInput && emailInput?.value) {
        forgotEmailInput.value = emailInput.value.trim();
      }
      setError(loginErrEl, '');
      setError(forgotFeedbackEl, '');
    });

    backToLoginBtn?.addEventListener('click', () => {
      if (forgotForm) forgotForm.hidden = true;
      if (loginForm) loginForm.hidden = false;
      setError(forgotFeedbackEl, '');
    });

    // Refresh any stale Service Worker cache from prior deployments so latest config always applies
    if ('serviceWorker' in global.navigator) {
      global.navigator.serviceWorker
        .getRegistrations()
        .then((regs) => regs.forEach((r) => r.update()))
        .catch(() => {});
    }

    if (!global.TBA?.firebase?.isConfigured()) {
      showAuthScreen();
      setError(
        loginErrEl,
        'Unable to load js/firebase-config.js. Please hard-refresh the page (Ctrl+F5 / Shift+Reload).'
      );
      return;
    }

    const fb = await global.TBA.firebase.init({ auth: true });
    if (!fb || !fb.auth || !fb.db) {
      showAuthScreen();
      setError(
        loginErrEl,
        'Unable to connect to Firebase Authentication & Firestore right now. Please open this page over HTTP/HTTPS with an active internet connection.'
      );
      return;
    }

    fb.auth.setPersistenceLocal?.().catch(() => {});

    const configuredList = Array.isArray(global.AUTHORIZED_ADMIN_UIDS)
      ? global.AUTHORIZED_ADMIN_UIDS
      : global.AUTHORIZED_ADMIN_UID
      ? [global.AUTHORIZED_ADMIN_UID]
      : [];

    const allowedUidSet = new Set(
      configuredList.map((uid) => String(uid || '').trim()).filter(Boolean)
    );

    const verifyAdminUser = async (user) => {
      if (!user || !user.uid) return null;

      // 1. Verify /admins/{uid} role doc first
      try {
        const adminDoc = await fb.db.collection('admins').doc(user.uid).get();

        if (snapExists(adminDoc)) {
          const data = adminDoc.data();

          if (data && data.active === true && data.role === 'admin') {
            return { uid: user.uid, email: user.email, ...data };
          }

          return null;
        }
      } catch (err) {
        if (err && err.code === 'permission-denied') {
          throw err;
        }
      }

      // 2. Check the explicit authorized-admin UID allowlist
      if (allowedUidSet.has(user.uid)) {
        return {
          uid: user.uid,
          email: user.email,
          role: 'admin',
          active: true
        };
      }

      return null;
    };

    fb.auth.onAuthStateChanged(async (user) => {
      if (!user) {
        showAuthScreen();
        onSignedOut?.();
        return;
      }

      try {
        const adminProfile = await verifyAdminUser(user);

        if (!adminProfile) {
          await fb.auth.signOut();
          showAuthScreen();
          setError(
            loginErrEl,
            'Access denied: This account does not match the authorized Admin UID.'
          );
          return;
        }

        // Set the correct name according to the logged-in Firebase UID.
        const currentAdminName =
          ADMIN_DISPLAY_NAMES[user.uid] ||
          adminProfile.displayName ||
          'Authorized Admin';

        adminProfile.displayName = currentAdminName;

        if (userNameEl) {
          userNameEl.textContent = currentAdminName;
        }

        if (userEmailEl) {
          userEmailEl.textContent = adminProfile.email || user.email || '';
        }

        showDashboardScreen();
        setError(loginErrEl, '');

        onAuthorizedAdmin?.(adminProfile, fb);

      } catch (err) {
        await fb.auth.signOut().catch(() => {});
        showAuthScreen();
        setError(loginErrEl, `Unable to verify admin access: ${err.message}`);
      }
    });

    loginForm?.addEventListener('submit', async (event) => {
      event.preventDefault();

      const email = (emailInput?.value || '').trim();
      const password = passwordInput?.value || '';

      if (!email || !password) {
        setError(loginErrEl, 'Please enter both your admin email and password.');
        return;
      }

      setError(loginErrEl, '');

      if (loginSubmitBtn) {
        loginSubmitBtn.disabled = true;
        loginSubmitBtn.textContent = 'Signing in...';
      }

      try {
        await fb.auth.signInWithEmailAndPassword(email, password);

      } catch (err) {
        const code = err && err.code;
        let friendly = 'Sign-in failed. Please check your email and password.';

        if (code === 'auth/too-many-requests') {
          friendly = 'Too many failed attempts. Please wait a few minutes and try again.';
        } else if (code === 'auth/network-request-failed') {
          friendly = 'Network error. Please check your internet connection.';
        }

        setError(loginErrEl, friendly);

      } finally {
        if (loginSubmitBtn) {
          loginSubmitBtn.disabled = false;
          loginSubmitBtn.textContent = 'Sign In to Admin Studio';
        }
      }
    });

    forgotForm?.addEventListener('submit', async (event) => {
      event.preventDefault();

      const email = (forgotEmailInput?.value || '').trim();

      if (!email) {
        forgotFeedbackEl.classList.add('is-error');
        setError(forgotFeedbackEl, 'Please enter your admin email address.');
        return;
      }

      if (forgotSubmitBtn) forgotSubmitBtn.disabled = true;

      try {
        await fb.auth.sendPasswordResetEmail(email);

        forgotFeedbackEl.classList.remove('is-error');
        setError(forgotFeedbackEl, 'Password reset email sent. Check your inbox.');

      } catch (err) {
        forgotFeedbackEl.classList.add('is-error');
        setError(forgotFeedbackEl, err.message || 'Unable to send reset email.');

      } finally {
        if (forgotSubmitBtn) forgotSubmitBtn.disabled = false;
      }
    });

    logoutBtn?.addEventListener('click', async () => {
      await fb.auth.signOut();
      ADMIN.ui?.toast('Signed out of Admin Studio.');
    });
  }

  ADMIN.auth = { init: initAuth };

})(window);