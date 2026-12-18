/**
 * Image validation, dimension inspection, and lightweight canvas color sampling.
 * Runs 100% locally in the browser with no external server required.
 */

export const SUPPORTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const SUPPORTED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];
export const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function validateRoomImageFile(file) {
  if (!file) {
    return { valid: false, error: 'Please choose an image file to upload.' };
  }

  const lowerName = (file.name || '').toLowerCase();
  const hasSupportedExt = SUPPORTED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const hasSupportedMime = SUPPORTED_IMAGE_TYPES.includes(file.type);

  if (!hasSupportedMime && !hasSupportedExt) {
    return {
      valid: false,
      error: `Unsupported file format ("${file.name}"). Please upload a JPG, PNG, or WEBP room photograph.`,
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `That image is ${formatFileSize(file.size)}. Please choose a photo under 15 MB.`,
    };
  }

  return { valid: true, error: null };
}

function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}

function formatAspectRatio(width, height) {
  if (!width || !height) return 'Unknown';
  const divisor = gcd(width, height);
  const w = Math.round(width / divisor);
  const h = Math.round(height / divisor);
  if (w > 25 || h > 25) {
    return `${(width / height).toFixed(2)} : 1`;
  }
  return `${w} : ${h}`;
}

function rgbToHex(r, g, b) {
  return (
    '#' +
    [r, g, b]
      .map((val) => Math.max(0, Math.min(255, Math.round(val))).toString(16).padStart(2, '0'))
      .join('')
  );
}

/**
 * Samples a resized 48x48 version of the loaded image on an offscreen canvas
 * to compute real brightness and representative color swatches from the photo.
 */
function sampleImageAppearance(img) {
  try {
    const canvas = document.createElement('canvas');
    const size = 48;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      return {
        brightnessLabel: 'Balanced Natural Light',
        brightnessScore: 55,
        dominantColors: ['#DDD6CA', '#9DA69D', '#545854'],
      };
    }

    ctx.drawImage(img, 0, 0, size, size);
    const { data } = ctx.getImageData(0, 0, size, size);

    let luminanceSum = 0;
    const buckets = new Map();

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];
      if (a < 128) continue;

      const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      luminanceSum += luminance;

      // Quantize RGB into coarse 32-step buckets to find representative tones
      const qr = Math.round(r / 32) * 32;
      const qg = Math.round(g / 32) * 32;
      const qb = Math.round(b / 32) * 32;
      const key = `${qr},${qg},${qb}`;
      const prev = buckets.get(key) || { count: 0, rSum: 0, gSum: 0, bSum: 0 };
      prev.count += 1;
      prev.rSum += r;
      prev.gSum += g;
      prev.bSum += b;
      buckets.set(key, prev);
    }

    const totalPixels = Math.max(1, data.length / 4);
    const avgLuminance = luminanceSum / totalPixels;
    const brightnessScore = Math.round((avgLuminance / 255) * 100);

    let brightnessLabel = 'Balanced Daylight';
    if (brightnessScore >= 68) brightnessLabel = 'Bright & Airy';
    else if (brightnessScore <= 38) brightnessLabel = 'Moody / Low-Light';

    const topColors = Array.from(buckets.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 3)
      .map((b) => rgbToHex(b.rSum / b.count, b.gSum / b.count, b.bSum / b.count));

    return {
      brightnessLabel,
      brightnessScore,
      dominantColors: topColors.length ? topColors : ['#DDD6CA', '#9DA69D', '#545854'],
    };
  } catch {
    return {
      brightnessLabel: 'Balanced Daylight',
      brightnessScore: 55,
      dominantColors: ['#DDD6CA', '#9DA69D', '#545854'],
    };
  }
}

export function readRoomImageMetadata(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => {
      reject(new Error('Could not read the selected file. Please try another JPG, PNG, or WEBP image.'));
    };
    reader.onload = () => {
      const dataUrl = reader.result;
      const img = new Image();
      img.onload = () => {
        const width = img.naturalWidth;
        const height = img.naturalHeight;
        const orientation =
          width > height ? 'Landscape' : width < height ? 'Portrait' : 'Square';
        const appearance = sampleImageAppearance(img);

        resolve({
          previewUrl: dataUrl,
          fileName: file.name,
          fileSizeLabel: formatFileSize(file.size),
          mimeType: file.type || 'image/jpeg',
          width,
          height,
          aspectRatioLabel: formatAspectRatio(width, height),
          orientation,
          isSample: false,
          ...appearance,
        });
      };
      img.onerror = () => {
        reject(new Error('The file could not be decoded as a valid image. Please upload a clean JPG, PNG, or WEBP photo.'));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Loads one of the built-in local sample images so beginners can explore the flow
 * immediately without needing a room photo on hand.
 */
export function loadSampleRoomImage(url, label) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const width = img.naturalWidth;
      const height = img.naturalHeight;
      const orientation =
        width > height ? 'Landscape' : width < height ? 'Portrait' : 'Square';
      const appearance = sampleImageAppearance(img);

      resolve({
        previewUrl: url,
        fileName: label,
        fileSizeLabel: 'Sample Asset',
        mimeType: 'image/jpeg',
        width,
        height,
        aspectRatioLabel: formatAspectRatio(width, height),
        orientation,
        isSample: true,
        ...appearance,
      });
    };
    img.onerror = () => {
      reject(new Error('Could not load the sample room preview. Please upload your own JPG, PNG, or WEBP photo.'));
    };
    img.src = url;
  });
}

/**
 * Resizes and converts any room image (uploaded or sample asset) into a compact JPEG data URL
 * so payloads sent to Vercel Serverless Functions stay well below request size limits.
 */
export function prepareImageForApi(previewUrl, maxSide = 896) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const scale = Math.min(maxSide / Math.max(img.naturalWidth, img.naturalHeight), 1);
      const targetW = Math.max(64, Math.round(img.naturalWidth * scale));
      const targetH = Math.max(64, Math.round(img.naturalHeight * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(previewUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, targetW, targetH);
      resolve(canvas.toDataURL('image/jpeg', 0.88));
    };
    img.onerror = () => {
      reject(new Error('Unable to prepare image for AI processing.'));
    };
    img.src = previewUrl;
  });
}
