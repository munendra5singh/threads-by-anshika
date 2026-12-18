/* ==========================================================================
   THREADS BY ANSHIKA — Application Entry Point
   ========================================================================== */

(function (global) {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const TBA = global.TBA || {};

    TBA.theme?.init();
    TBA.contact?.init();
    TBA.navigation?.init();
    TBA.customOrder?.init();
    TBA.showcase?.init();
    TBA.productDetails?.init();
    TBA.gallery?.init();
    TBA.lightbox?.init();
    TBA.animations?.init();
    TBA.fallingThreads?.init();
    TBA.pwaInstall?.init();
    TBA.pwaUpdate?.init();
    TBA.pages?.init();
    TBA.cmsLoader?.init();
  });
})(window);
