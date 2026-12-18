/* ==========================================================================
   THREADS BY ANSHIKA — Modular Media Upload & Spark-Plan Fallback Helper
   ==========================================================================
   Uses Firebase Storage (v13.5.1 Modular SDK) when provisioned on the Firebase
   project. If Firebase Storage is unavailable on the free Spark plan, images
   automatically fall back cleanly to in-browser WebP/JPEG optimization (< 220 KB
   Data URL saved inside Firestore), while videos display guidance to link an
   external URL or upload to the GitHub `videos/` folder.
   ========================================================================== */

(function (global) {
  'use strict';

  const ADMIN = (global.TBA_ADMIN = global.TBA_ADMIN || {});

  const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
  const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm'];
  const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
  const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
  const MAX_INLINE_DATA_URL_BYTES = 260000;

  function sanitizeFilename(name) {
    return String(name || 'media')
      .toLowerCase()
      .replace(/[^a-z0-9.\-_]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function validateFile(file, allowVideo = false) {
    if (!file) throw new Error('No file selected.');
    const isImage = ALLOWED_IMAGE_TYPES.includes(file.type);
    const isVideo = allowVideo && ALLOWED_VIDEO_TYPES.includes(file.type);

    if (!isImage && !isVideo) {
      throw new Error(
        allowVideo
          ? 'Invalid file type. Allowed: JPG, PNG, WebP, GIF, MP4, WebM.'
          : 'Invalid image type. Allowed: JPG, PNG, WebP, GIF.'
      );
    }

    if (isImage && file.size > MAX_IMAGE_BYTES) {
      throw new Error(`"${file.name}" exceeds the 10 MB image size limit.`);
    }

    if (isVideo && file.size > MAX_VIDEO_BYTES) {
      throw new Error(`"${file.name}" exceeds the 50 MB video size limit.`);
    }
  }

  function compressImageForSparkFallback(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read the selected image file.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Unsupported image format for local optimization.'));
        img.onload = () => {
          const maxDim = 920;
          const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          let quality = 0.8;
          let dataUrl = canvas.toDataURL('image/webp', quality);
          if (!dataUrl.startsWith('data:image/webp')) {
            dataUrl = canvas.toDataURL('image/jpeg', quality);
          }

          while (dataUrl.length > MAX_INLINE_DATA_URL_BYTES && quality > 0.45) {
            quality -= 0.1;
            dataUrl = canvas.toDataURL(
              dataUrl.startsWith('data:image/webp') ? 'image/webp' : 'image/jpeg',
              quality
            );
          }

          if (dataUrl.length > MAX_INLINE_DATA_URL_BYTES) {
            reject(
              new Error(
                'Image is too detailed for Spark inline storage. Please commit it to images/ in GitHub or paste a hosted HTTPS image URL.'
              )
            );
            return;
          }
          resolve(dataUrl);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function tryFirebaseStorageUpload(file, folder, onProgress) {
    const storageClient = await global.TBA?.firebase?.getStorageClient?.();
    if (!storageClient || !storageClient.instance || !storageClient.sdk) {
      throw new Error('storage/unavailable');
    }

    const { sdk, instance } = storageClient;
    const uniqueName = `${Date.now()}-${sanitizeFilename(file.name)}`;
    const storageRef = sdk.ref(instance, `${folder}/${uniqueName}`);

    return new Promise((resolve, reject) => {
      const task = sdk.uploadBytesResumable(storageRef, file, { contentType: file.type });
      task.on(
        'state_changed',
        (snapshot) => {
          if (typeof onProgress === 'function' && snapshot.totalBytes > 0) {
            onProgress(Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100));
          }
        },
        (err) => reject(err),
        async () => {
          try {
            const url = await sdk.getDownloadURL(task.snapshot.ref);
            resolve(url);
          } catch (err) {
            reject(err);
          }
        }
      );
    });
  }

  async function uploadFile(file, folder, onProgress, allowVideo = false) {
    validateFile(file, allowVideo);

    try {
      return await tryFirebaseStorageUpload(file, folder, onProgress);
    } catch (err) {
      const isVideo = ALLOWED_VIDEO_TYPES.includes(file.type);
      if (isVideo) {
        throw new Error(
          'Firebase Storage is unavailable on the Spark plan for videos. Please upload the .mp4 into videos/ on GitHub or paste a hosted video URL.'
        );
      }

      if (typeof onProgress === 'function') onProgress(65);
      const optimizedDataUrl = await compressImageForSparkFallback(file);
      if (typeof onProgress === 'function') onProgress(100);
      ADMIN.ui?.toast?.(
        'Spark Plan mode: photo compressed cleanly for Firestore (or use images/ URLs).',
        false
      );
      return optimizedDataUrl;
    }
  }

  async function deleteByUrlIfStorage(url) {
    if (!url || typeof url !== 'string') return;
    if (!url.includes('firebasestorage.googleapis.com')) return;
    const storageClient = await global.TBA?.firebase?.getStorageClient?.();
    if (!storageClient || !storageClient.instance || !storageClient.sdk) return;
    try {
      const targetRef = storageClient.sdk.ref(storageClient.instance, url);
      await storageClient.sdk.deleteObject(targetRef);
    } catch {
      // Ignore on Spark plan or if file already removed
    }
  }

  ADMIN.storage = {
    validateFile,
    uploadFile,
    deleteByUrlIfStorage,
  };
})(window);
