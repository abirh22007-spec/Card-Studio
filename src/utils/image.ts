export interface CompressedImageResult {
  src: string;
  width: number;
  height: number;
}

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/gif'];
const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15MB

export function isValidImageFile(file: File): boolean {
  if (!file) return false;
  if (ALLOWED_IMAGE_TYPES.includes(file.type)) return true;
  if (file.type.startsWith('image/')) return true;
  return /\.(jpe?g|png|webp|svg|gif)$/i.test(file.name);
}

/**
 * Compresses uploaded raster images client-side while preserving transparency
 * for PNG/WebP/GIF logos and preventing memory spikes on large phone photos.
 */
export function compressImage(
  file: File,
  maxDimension = 1400,
  quality = 0.86
): Promise<CompressedImageResult> {
  return new Promise((resolve, reject) => {
    if (!isValidImageFile(file)) {
      reject(new Error('শুধুমাত্র JPG, PNG, WebP, GIF বা SVG ছবি আপলোড করা যাবে।'));
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      reject(new Error('ছবির আকার ১৫ MB-এর বেশি। দয়া করে ছোট একটি ছবি নির্বাচন করুন।'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('ছবিটি পড়তে সমস্যা হয়েছে। আবার চেষ্টা করুন।'));
    reader.onload = () => {
      const result = reader.result as string;
      if (!result) {
        reject(new Error('ছবির ডেটা খালি। অন্য ছবি চেষ্টা করুন।'));
        return;
      }

      if (file.type === 'image/svg+xml' || /\.svg$/i.test(file.name)) {
        resolve({ src: result, width: 600, height: 600 });
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('অবৈধ বা নষ্ট ছবি ফাইল। অন্য একটি ছবি চেষ্টা করুন।'));
      img.onload = () => {
        try {
          let width = img.naturalWidth || img.width;
          let height = img.naturalHeight || img.height;
          if (!width || !height) {
            reject(new Error('ছবির মাপ পড়া যায়নি।'));
            return;
          }

          const shouldResize = width > maxDimension || height > maxDimension;
          if (shouldResize) {
            const ratio = Math.min(maxDimension / width, maxDimension / height);
            width = Math.max(1, Math.round(width * ratio));
            height = Math.max(1, Math.round(height * ratio));
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve({ src: result, width, height });
            return;
          }

          const preserveAlpha =
            file.type === 'image/png' ||
            file.type === 'image/webp' ||
            file.type === 'image/gif' ||
            /\.(png|webp|gif)$/i.test(file.name);

          if (!preserveAlpha) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, width, height);
          } else {
            ctx.clearRect(0, 0, width, height);
          }

          ctx.drawImage(img, 0, 0, width, height);

          const mime = preserveAlpha ? 'image/png' : 'image/jpeg';
          const dataUrl = canvas.toDataURL(mime, preserveAlpha ? undefined : quality);
          resolve({ src: dataUrl, width, height });
        } catch {
          resolve({ src: result, width: img.width || 800, height: img.height || 800 });
        }
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

/** Loads a user-uploaded .ttf / .otf / .woff font file into the browser */
export async function loadCustomFontFile(file: File): Promise<{ name: string; family: string }> {
  const validExt = /\.(ttf|otf|woff2?)$/i.test(file.name);
  if (!validExt) {
    throw new Error('শুধুমাত্র .ttf, .otf বা .woff ফন্ট ফাইল আপলোড করুন।');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('ফন্ট ফাইলের আকার ১০ MB-এর কম হতে হবে।');
  }
  const cleanName = file.name.replace(/\.(ttf|otf|woff2?)$/i, '').replace(/[_-]+/g, ' ').trim();
  const family = `Custom_${cleanName.replace(/[^a-zA-Z0-9]/g, '') || 'Font'}_${Date.now().toString(36).slice(-4)}`;
  const buffer = await file.arrayBuffer();
  const face = new FontFace(family, buffer);
  await face.load();
  document.fonts.add(face);
  return { name: cleanName || 'কাস্টম ফন্ট', family };
}

/** Build an SVG data URL cleanly from raw SVG markup */
export function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
