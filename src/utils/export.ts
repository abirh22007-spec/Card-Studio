import { jsPDF } from 'jspdf';
import { DesignDocument } from '../types/design';
import { ensureFontsLoaded } from './bangla';

export type ExportFormat = 'png' | 'jpg' | 'pdf';

export interface ExportOptions {
  format: ExportFormat;
  scale: 1 | 2 | 3;
  quality: number; // 0.5 to 1
  transparent: boolean;
  fileName: string;
}

export function sanitizeFileName(name: string): string {
  const cleaned = name.trim().replace(/[\\/:*?"<>|]+/g, '-');
  return cleaned || 'card-studio-bd-design';
}

export function triggerDataUrlDownload(dataUrl: string, fileName: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Exports a Konva stage snapshot data URL into PNG, JPG, or PDF.
 */
export async function exportDesignFile(
  getDataUrl: (opts: { mimeType: string; pixelRatio: number; quality: number; transparent: boolean }) => string,
  canvasWidth: number,
  canvasHeight: number,
  options: ExportOptions,
  fontFamilies: string[] = []
): Promise<void> {
  await ensureFontsLoaded(fontFamilies);

  const safeName = sanitizeFileName(options.fileName);
  const pixelRatio = options.scale;

  if (options.format === 'png') {
    const dataUrl = getDataUrl({
      mimeType: 'image/png',
      pixelRatio,
      quality: 1,
      transparent: options.transparent,
    });
    triggerDataUrlDownload(dataUrl, `${safeName}.png`);
    return;
  }

  if (options.format === 'jpg') {
    const dataUrl = getDataUrl({
      mimeType: 'image/jpeg',
      pixelRatio,
      quality: options.quality,
      transparent: false,
    });
    triggerDataUrlDownload(dataUrl, `${safeName}.jpg`);
    return;
  }

  // High-resolution PDF export matching canvas aspect ratio
  const dataUrl = getDataUrl({
    mimeType: 'image/jpeg',
    pixelRatio: Math.max(2, pixelRatio),
    quality: options.quality,
    transparent: false,
  });
  const orientation = canvasWidth >= canvasHeight ? 'landscape' : 'portrait';
  const pdf = new jsPDF({
    orientation,
    unit: 'px',
    format: [canvasWidth, canvasHeight],
    hotfixes: ['px_scaling'],
  });
  pdf.addImage(dataUrl, 'JPEG', 0, 0, canvasWidth, canvasHeight);
  pdf.save(`${safeName}.pdf`);
}

export function downloadProjectJson(doc: DesignDocument): void {
  const safeName = sanitizeFileName(doc.title);
  const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  triggerDataUrlDownload(url, `${safeName}.cardstudio.json`);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function parseProjectJsonFile(file: File): Promise<DesignDocument> {
  const text = await file.text();
  const parsed = JSON.parse(text) as Partial<DesignDocument>;
  if (!parsed || !parsed.size || !Array.isArray(parsed.elements) || !parsed.background) {
    throw new Error('এটি একটি সঠিক প্রোজেক্ট (.json) ফাইল নয়।');
  }
  return {
    id: parsed.id || `proj_${Date.now()}`,
    title: parsed.title || 'ইমপোর্টেড ডিজাইন',
    category: parsed.category || 'misc',
    size: parsed.size,
    background: parsed.background,
    elements: parsed.elements,
    createdAt: parsed.createdAt || Date.now(),
    updatedAt: Date.now(),
    templateId: parsed.templateId,
  };
}

export async function shareViaWebShare(title: string, dataUrl?: string): Promise<'shared' | 'unsupported'> {
  if (typeof navigator === 'undefined' || !navigator.share) return 'unsupported';
  try {
    if (dataUrl && navigator.canShare) {
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const file = new File([blob], `${sanitizeFileName(title)}.png`, { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ title, text: `${title} — কার্ড স্টুডিও বিডি`, files: [file] });
        return 'shared';
      }
    }
    await navigator.share({
      title,
      text: `${title} — কার্ড স্টুডিও বিডি দিয়ে তৈরি`,
      url: window.location.href,
    });
    return 'shared';
  } catch {
    return 'shared';
  }
}
