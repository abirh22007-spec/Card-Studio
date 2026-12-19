import {
  ArrowDown,
  ArrowUp,
  Camera,
  Copy,
  Eye,
  EyeOff,
  FileJson,
  ImagePlus,
  Layers,
  LayoutTemplate,
  Lock,
  Palette,
  QrCode,
  Shapes,
  Trash2,
  Type,
  Unlock,
  Upload,
} from 'lucide-react';
import { useRef } from 'react';
import { GRADIENT_SWATCHES, SOLID_COLOR_SWATCHES, STICKERS } from '../../data/stickers';
import { TEMPLATES } from '../../data/templates';
import {
  CanvasBackground,
  CanvasElement,
  FontOption,
  ShapeKind,
  TemplateDef,
  UploadedAsset,
} from '../../types/design';
import { TemplatePreview } from '../TemplatePreview';

export type EditorTab = 'templates' | 'text' | 'photos' | 'elements' | 'background' | 'layers';

export const EDITOR_TABS: { id: EditorTab; label: string; icon: typeof Type }[] = [
  { id: 'templates', label: 'টেমপ্লেট', icon: LayoutTemplate },
  { id: 'text', label: 'টেক্সট', icon: Type },
  { id: 'photos', label: 'ছবি', icon: ImagePlus },
  { id: 'elements', label: 'উপাদান', icon: Shapes },
  { id: 'background', label: 'ব্যাকগ্রাউন্ড', icon: Palette },
  { id: 'layers', label: 'লেয়ার', icon: Layers },
];

interface LeftSidebarPanelProps {
  activeTab: EditorTab;
  elements: CanvasElement[];
  selectedId: string | null;
  background: CanvasBackground;
  uploadedAssets: UploadedAsset[];
  customFonts: FontOption[];
  onApplyTemplate: (template: TemplateDef) => void;
  onAddText: (preset: 'heading' | 'subheading' | 'body' | 'curved') => void;
  onUploadPhoto: (file: File, kind?: 'photo' | 'logo') => void;
  onInsertUploadedAsset: (asset: UploadedAsset) => void;
  onDeleteUploadedAsset: (id: string) => void;
  onUploadFont: (file: File) => void;
  onImportJson: (file: File) => void;
  onAddShape: (shape: ShapeKind) => void;
  onAddSticker: (stickerId: string, svgDataUrl: string, label: string) => void;
  onAddQrCode: () => void;
  onBackgroundChange: (bg: CanvasBackground) => void;
  onUploadBgImage: (file: File) => void;
  onSelectElement: (id: string) => void;
  onMoveLayer: (id: string, dir: 'up' | 'down') => void;
  onToggleLock: (id: string) => void;
  onToggleVisibility: (id: string) => void;
  onDuplicateElement: (id: string) => void;
  onDeleteElement: (id: string) => void;
}

export function LeftSidebarPanel({
  activeTab,
  elements,
  selectedId,
  background,
  uploadedAssets,
  customFonts,
  onApplyTemplate,
  onAddText,
  onUploadPhoto,
  onInsertUploadedAsset,
  onDeleteUploadedAsset,
  onUploadFont,
  onImportJson,
  onAddShape,
  onAddSticker,
  onAddQrCode,
  onBackgroundChange,
  onUploadBgImage,
  onSelectElement,
  onMoveLayer,
  onToggleLock,
  onToggleVisibility,
  onDuplicateElement,
  onDeleteElement,
}: LeftSidebarPanelProps) {
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const fontInputRef = useRef<HTMLInputElement | null>(null);
  const bgInputRef = useRef<HTMLInputElement | null>(null);
  const jsonInputRef = useRef<HTMLInputElement | null>(null);

  if (activeTab === 'templates') {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white">
            রেডি টেমপ্লেটসমূহ
          </h3>
          <button
            type="button"
            onClick={() => jsonInputRef.current?.click()}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0B5D1E] dark:text-emerald-400 hover:underline"
          >
            <FileJson className="w-3.5 h-3.5" />
            JSON খুলুন
          </button>
          <input
            ref={jsonInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImportJson(file);
              e.target.value = '';
            }}
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onApplyTemplate(tpl)}
              className="group text-left rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-white dark:bg-slate-800 hover:border-[#0F7A2E] transition-all"
            >
              <div className="aspect-square bg-slate-50 dark:bg-slate-900 p-1.5">
                <TemplatePreview
                  size={tpl.size}
                  background={tpl.background}
                  elements={tpl.elements}
                  idPrefix={`sb_${tpl.id}`}
                />
              </div>
              <p className="px-2 py-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-200 truncate">
                {tpl.title}
              </p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === 'text') {
    return (
      <div className="space-y-3.5">
        <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white">টেক্সট যোগ করুন</h3>

        <button
          type="button"
          onClick={() => onAddText('heading')}
          className="w-full py-3.5 px-4 rounded-xl bg-[#E8F5EC] dark:bg-emerald-950/70 hover:bg-[#d7f0df] border border-[#0F7A2E]/20 text-left text-[#0B5D1E] dark:text-emerald-300 font-extrabold text-xl transition-colors"
        >
          বড় শিরোনাম যোগ করুন
        </button>
        <button
          type="button"
          onClick={() => onAddText('subheading')}
          className="w-full py-3 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-left text-[#0F172A] dark:text-slate-100 font-bold text-base transition-colors"
        >
          উপ-শিরোনাম যোগ করুন
        </button>
        <button
          type="button"
          onClick={() => onAddText('body')}
          className="w-full py-2.5 px-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 border border-slate-200 dark:border-slate-700 text-left text-slate-700 dark:text-slate-300 text-sm transition-colors"
        >
          সাধারণ অনুচ্ছেদ বা বার্তা যোগ করুন
        </button>
        <button
          type="button"
          onClick={() => onAddText('curved')}
          className="w-full py-2.5 px-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 border border-amber-200 dark:border-amber-800 text-left text-amber-900 dark:text-amber-300 text-sm font-bold transition-colors"
        >
          বাঁকানো (Curved) টেক্সট যোগ করুন
        </button>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
            নিজের বাংলা ফন্ট আপলোড (.ttf)
          </p>
          <button
            type="button"
            onClick={() => fontInputRef.current?.click()}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#0F7A2E] hover:text-[#0B5D1E]"
          >
            <Upload className="w-4 h-4" />
            ফন্ট ফাইল আপলোড করুন
          </button>
          <input
            ref={fontInputRef}
            type="file"
            accept=".ttf,.otf,.woff,.woff2"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUploadFont(file);
              e.target.value = '';
            }}
          />
          {customFonts.length > 0 && (
            <div className="text-xs text-emerald-700 dark:text-emerald-400 space-y-1 pt-1">
              {customFonts.map((f) => (
                <div key={f.id}>• {f.name} (লোড হয়েছে)</div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (activeTab === 'photos') {
    return (
      <div className="space-y-4">
        <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white">
          ছবি ও লোগো আপলোড
        </h3>

        <div className="grid grid-cols-1 gap-2">
          <button
            type="button"
            onClick={() => photoInputRef.current?.click()}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl brand-gradient text-white text-sm font-bold shadow-md hover:brightness-110 transition-all"
          >
            <ImagePlus className="w-4 h-4" />
            গ্যালারি থেকে ছবি আপলোড
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Camera className="w-3.5 h-3.5" />
              ক্যামেরা
            </button>
            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Upload className="w-3.5 h-3.5" />
              লোগো যোগ
            </button>
          </div>
        </div>

        <input
          ref={photoInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/svg+xml"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onUploadPhoto(file, 'photo');
            e.target.value = '';
          }}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onUploadPhoto(file, 'photo');
            e.target.value = '';
          }}
        />
        <input
          ref={logoInputRef}
          type="file"
          accept="image/png,image/webp,image/svg+xml,image/jpeg"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onUploadPhoto(file, 'logo');
            e.target.value = '';
          }}
        />

        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
          টিপস: টেমপ্লেটের খালি ফ্রেমে ডাবল ক্লিক করে অথবা যেকোনো ছবি নির্বাচন করে ডান পাশের প্যানেল থেকে
          বৃত্ত, আর্চ বা গোলাকার ক্রপ করতে পারবেন।
        </p>

        {uploadedAssets.length > 0 && (
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
              আপনার আপলোড করা ছবি
            </p>
            <div className="grid grid-cols-2 gap-2">
              {uploadedAssets.map((asset) => (
                <div
                  key={asset.id}
                  className="group relative aspect-square rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800"
                >
                  <button
                    type="button"
                    onClick={() => onInsertUploadedAsset(asset)}
                    className="w-full h-full block"
                    title="ক্যানভাসে যোগ করুন"
                  >
                    <img
                      src={asset.src}
                      alt={asset.name}
                      className="w-full h-full object-cover"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteUploadedAsset(asset.id)}
                    aria-label="ছবি মুছুন"
                    className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-slate-900/75 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (activeTab === 'elements') {
    const shapes: { id: ShapeKind; label: string }[] = [
      { id: 'rect', label: 'আয়তক্ষেত্র' },
      { id: 'rounded-rect', label: 'গোল কোণা বক্স' },
      { id: 'circle', label: 'বৃত্ত' },
      { id: 'triangle', label: 'ত্রিভুজ' },
      { id: 'star', label: 'তারা' },
      { id: 'diamond', label: 'ডায়মন্ড' },
      { id: 'line', label: 'রেখা' },
      { id: 'border-frame', label: 'বর্ডার ফ্রেম' },
    ];

    return (
      <div className="space-y-5">
        <div>
          <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white mb-2.5">
            শেপ ও বর্ডার
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {shapes.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onAddShape(s.id)}
                className="py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-[#0F7A2E] text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors"
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white mb-2.5">
            QR কোড
          </h3>
          <button
            type="button"
            onClick={onAddQrCode}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-bold hover:bg-slate-800 border border-transparent dark:border-slate-700"
          >
            <QrCode className="w-4 h-4" />
            QR কোড যোগ করুন
          </button>
        </div>

        <div>
          <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white mb-2.5">
            স্টিকার ও আইকন
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {STICKERS.map((sticker) => (
              <button
                key={sticker.id}
                type="button"
                onClick={() => onAddSticker(sticker.id, sticker.dataUrl, sticker.label)}
                title={sticker.label}
                className="aspect-square p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-[#0F7A2E] flex items-center justify-center transition-all"
              >
                <img
                  src={sticker.dataUrl}
                  alt={sticker.label}
                  className="w-full h-full object-contain"
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'background') {
    return (
      <div className="space-y-5">
        <div>
          <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white mb-2.5">
            সলিড রঙ
          </h3>
          <div className="flex items-center gap-2 mb-3">
            <input
              type="color"
              value={background.color}
              onChange={(e) =>
                onBackgroundChange({ ...background, type: 'color', color: e.target.value })
              }
              className="w-10 h-10 rounded-lg cursor-pointer border border-slate-200"
            />
            <span className="text-xs font-mono text-slate-500">{background.color}</span>
          </div>
          <div className="grid grid-cols-6 gap-2">
            {SOLID_COLOR_SWATCHES.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => onBackgroundChange({ ...background, type: 'color', color })}
                className={`w-full aspect-square rounded-lg border transition-transform hover:scale-105 ${
                  background.type === 'color' && background.color === color
                    ? 'border-[#0F7A2E] ring-2 ring-[#0F7A2E]/40'
                    : 'border-slate-300 dark:border-slate-700'
                }`}
                style={{ backgroundColor: color }}
                aria-label={color}
              />
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white mb-2.5">
            গ্রেডিয়েন্ট
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {GRADIENT_SWATCHES.map((g) => (
              <button
                key={g.label}
                type="button"
                onClick={() =>
                  onBackgroundChange({
                    ...background,
                    type: 'gradient',
                    gradientFrom: g.from,
                    gradientTo: g.to,
                    gradientAngle: g.angle,
                  })
                }
                className="h-12 rounded-xl border border-slate-200 dark:border-slate-700 flex items-end p-2 text-[10px] font-bold text-white shadow-xs hover:brightness-105"
                style={{
                  background: `linear-gradient(${g.angle}deg, ${g.from}, ${g.to})`,
                }}
              >
                <span className="drop-shadow">{g.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white mb-2.5">
            ব্যাকগ্রাউন্ড ছবি
          </h3>
          <button
            type="button"
            onClick={() => bgInputRef.current?.click()}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#0F7A2E]"
          >
            <ImagePlus className="w-4 h-4" />
            ছবি আপলোড করুন
          </button>
          <input
            ref={bgInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUploadBgImage(file);
              e.target.value = '';
            }}
          />
          {background.type === 'image' && (
            <button
              type="button"
              onClick={() => onBackgroundChange({ ...background, type: 'color', color: '#FFFFFF' })}
              className="mt-2 w-full text-xs text-red-600 font-bold hover:underline"
            >
              ব্যাকগ্রাউন্ড ছবি সরান
            </button>
          )}
        </div>
      </div>
    );
  }

  // Layers tab (top layer shown first)
  const reversed = [...elements].reverse();

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white">
        লেয়ার তালিকা ({elements.length})
      </h3>

      {reversed.length === 0 ? (
        <p className="text-xs text-slate-500 py-8 text-center">
          ক্যানভাসে এখনো কোনো উপাদান যোগ করা হয়নি।
        </p>
      ) : (
        <div className="space-y-2">
          {reversed.map((el) => {
            const active = el.id === selectedId;
            return (
              <div
                key={el.id}
                onClick={() => onSelectElement(el.id)}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                  active
                    ? 'bg-[#E8F5EC] border-[#0F7A2E] dark:bg-emerald-950/60 dark:border-emerald-600'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#0F172A] dark:text-slate-100 truncate">
                    {el.name}
                  </p>
                  <p className="text-[10px] text-slate-500 capitalize">{el.type}</p>
                </div>

                <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => onMoveLayer(el.id, 'up')}
                    title="উপরে নিন"
                    aria-label="উপরে নিন"
                    className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMoveLayer(el.id, 'down')}
                    title="নিচে নিন"
                    aria-label="নিচে নিন"
                    className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleVisibility(el.id)}
                    title={el.visible ? 'লুকান' : 'দেখান'}
                    aria-label="দৃশ্যমানতা"
                    className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                  >
                    {el.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleLock(el.id)}
                    title={el.locked ? 'আনলক' : 'লক'}
                    aria-label="লক"
                    className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                  >
                    {el.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicateElement(el.id)}
                    title="ডুপ্লিকেট"
                    aria-label="ডুপ্লিকেট"
                    className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteElement(el.id)}
                    title="মুছুন"
                    aria-label="মুছুন"
                    className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-950 text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
