export interface CompressedImageResult {
  blob: Blob;
  contentType: string;
  extension: 'webp' | 'jpg';
}

function canvasToBlobWithFallback(
  canvas: HTMLCanvasElement,
  quality: number
): Promise<CompressedImageResult> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (webpBlob) => {
        if (webpBlob && webpBlob.type === 'image/webp') {
          resolve({
            blob: webpBlob,
            contentType: 'image/webp',
            extension: 'webp',
          });
          return;
        }
        canvas.toBlob(
          (jpgBlob) => {
            if (!jpgBlob) {
              reject(new Error('No se pudo comprimir la imagen.'));
              return;
            }
            resolve({
              blob: jpgBlob,
              contentType: 'image/jpeg',
              extension: 'jpg',
            });
          },
          'image/jpeg',
          Math.min(0.9, quality + 0.03)
        );
      },
      'image/webp',
      quality
    );
  });
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('No se pudo leer la imagen seleccionada.'));
    };
    img.src = objectUrl;
  });
}

/**
 * Redimensiona y comprime una imagen en el navegador a WebP (con fallback JPEG)
 * para ahorrar almacenamiento sin pérdida perceptible de calidad.
 */
export async function compressImageForUpload(
  file: File,
  options?: { maxDimension?: number; quality?: number }
): Promise<CompressedImageResult> {
  const maxDimension = options?.maxDimension ?? 1280;
  const quality = options?.quality ?? 0.82;

  const img = await loadImageElement(file);
  const srcW = img.naturalWidth;
  const srcH = img.naturalHeight;

  const scale = Math.min(1, maxDimension / Math.max(srcW, srcH));
  const targetW = Math.max(1, Math.round(srcW * scale));
  const targetH = Math.max(1, Math.round(srcH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('No se pudo inicializar el canvas de compresión.');
  }

  ctx.drawImage(img, 0, 0, targetW, targetH);
  return canvasToBlobWithFallback(canvas, quality);
}
