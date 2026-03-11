/**
 * Compress and resize an image file for storage.
 * Returns the full-size compressed blob and a small thumbnail blob.
 */
export async function processPhoto(
  file: File | Blob
): Promise<{ blob: Blob; thumbnail: Blob }> {
  const img = await createImageFromBlob(file);

  const blob = await resizeAndCompress(img, 1200, 0.8);
  const thumbnail = await resizeAndCompress(img, 200, 0.6);

  return { blob, thumbnail };
}

function createImageFromBlob(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(img.src);
      resolve(img);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(blob);
  });
}

function resizeAndCompress(
  img: HTMLImageElement,
  maxDim: number,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    let { width, height } = img;

    if (width > maxDim || height > maxDim) {
      if (width > height) {
        height = (height / width) * maxDim;
        width = maxDim;
      } else {
        width = (width / height) * maxDim;
        height = maxDim;
      }
    }

    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return reject(new Error('Canvas not supported'));

    ctx.drawImage(img, 0, 0, width, height);
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to compress image'));
      },
      'image/jpeg',
      quality
    );
  });
}

/**
 * Create an object URL from a Blob for display.
 * Remember to revoke it when done.
 */
export function createPhotoURL(blob: Blob): string {
  return URL.createObjectURL(blob);
}
