import {
  AlignCenter,
  AlignHorizontalJustifyCenter,
  AlignLeft,
  AlignRight,
  AlignVerticalJustifyCenter,
  Bold,
  Copy,
  FlipHorizontal,
  FlipVertical,
  ImagePlus,
  Italic,
  Trash2,
  Underline,
} from 'lucide-react';
import { CANVAS_PRESETS } from '../../data/presets';
import {
  CanvasElement,
  CanvasSize,
  FontOption,
  FrameShape,
} from '../../types/design';
import { BUILT_IN_FONTS, toBanglaNumber } from '../../utils/bangla';

interface RightInspectorProps {
  selected: CanvasElement | null;
  canvasSize: CanvasSize;
  customFonts: FontOption[];
  onChangeCanvasSize: (size: CanvasSize) => void;
  onUpdateElement: (id: string, patch: Partial<CanvasElement>, commitHistory?: boolean) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onCenter: (id: string, axis: 'x' | 'y') => void;
  onReplaceImage: (id: string) => void;
}

export function RightInspector({
  selected,
  canvasSize,
  customFonts,
  onChangeCanvasSize,
  onUpdateElement,
  onDuplicate,
  onDelete,
  onCenter,
  onReplaceImage,
}: RightInspectorProps) {
  const allFonts = [...BUILT_IN_FONTS, ...customFonts];

  if (!selected) {
    return (
      <div className="space-y-5">
        <div>
          <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white mb-1">
            ক্যানভাস সাইজ
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            বর্তমান: {toBanglaNumber(canvasSize.width)} × {toBanglaNumber(canvasSize.height)} px
          </p>
        </div>

        <div className="space-y-2">
          {CANVAS_PRESETS.map((preset) => {
            const active =
              canvasSize.width === preset.width && canvasSize.height === preset.height;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  onChangeCanvasSize({
                    width: preset.width,
                    height: preset.height,
                    presetId: preset.id,
                  })
                }
                className={`w-full text-left px-3 py-2.5 rounded-xl border text-xs font-bold transition-colors ${
                  active
                    ? 'bg-[#E8F5EC] border-[#0F7A2E] text-[#0B5D1E] dark:bg-emerald-950 dark:text-emerald-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <p className="text-xs font-bold text-slate-600 dark:text-slate-400">কাস্টম সাইজ (px)</p>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] text-slate-500">প্রস্থ (W)</label>
              <input
                type="number"
                min={200}
                max={4000}
                value={canvasSize.width}
                onChange={(e) =>
                  onChangeCanvasSize({
                    ...canvasSize,
                    width: Math.max(200, Math.min(4000, Number(e.target.value) || 1080)),
                  })
                }
                className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-500">উচ্চতা (H)</label>
              <input
                type="number"
                min={200}
                max={4000}
                value={canvasSize.height}
                onChange={(e) =>
                  onChangeCanvasSize({
                    ...canvasSize,
                    height: Math.max(200, Math.min(4000, Number(e.target.value) || 1080)),
                  })
                }
                className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold"
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header & quick actions */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="min-w-0">
          <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white truncate">
            {selected.name}
          </h3>
          <p className="text-[11px] text-slate-500">প্রপার্টিজ</p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onDuplicate(selected.id)}
            title="ডুপ্লিকেট (Ctrl+D)"
            className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(selected.id)}
            title="মুছে ফেলুন (Delete)"
            className="w-8 h-8 rounded-lg flex items-center justify-center bg-red-50 dark:bg-red-950/60 text-red-600 hover:bg-red-100"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* TEXT PROPERTIES */}
      {selected.type === 'text' && (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
              লেখা
            </label>
            <textarea
              rows={3}
              value={selected.text}
              onChange={(e) => onUpdateElement(selected.id, { text: e.target.value }, false)}
              onBlur={() => onUpdateElement(selected.id, { text: selected.text }, true)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F7A2E]/40"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
              ফন্ট
            </label>
            <select
              value={selected.fontFamily}
              onChange={(e) => onUpdateElement(selected.id, { fontFamily: e.target.value }, true)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-[#0F172A] dark:text-white"
            >
              {allFonts.map((f) => (
                <option key={f.id} value={f.family}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                সাইজ ({toBanglaNumber(selected.fontSize)})
              </label>
              <input
                type="number"
                min={10}
                max={260}
                value={selected.fontSize}
                onChange={(e) =>
                  onUpdateElement(selected.id, { fontSize: Number(e.target.value) || 24 }, true)
                }
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                রঙ
              </label>
              <input
                type="color"
                value={selected.fill}
                onChange={(e) => onUpdateElement(selected.id, { fill: e.target.value }, true)}
                className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
              />
            </div>
          </div>

          {/* Style toggles */}
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() =>
                  onUpdateElement(
                    selected.id,
                    { fontWeight: selected.fontWeight === 'bold' ? 'normal' : 'bold' },
                    true
                  )
                }
                className={`w-9 h-9 rounded-lg flex items-center justify-center border ${
                  selected.fontWeight === 'bold'
                    ? 'bg-[#0B5D1E] text-white border-transparent'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
                aria-label="বোল্ড"
              >
                <Bold className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateElement(
                    selected.id,
                    { fontStyle: selected.fontStyle === 'italic' ? 'normal' : 'italic' },
                    true
                  )
                }
                className={`w-9 h-9 rounded-lg flex items-center justify-center border ${
                  selected.fontStyle === 'italic'
                    ? 'bg-[#0B5D1E] text-white border-transparent'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
                aria-label="ইটালিক"
              >
                <Italic className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateElement(
                    selected.id,
                    {
                      textDecoration:
                        selected.textDecoration === 'underline' ? 'none' : 'underline',
                    },
                    true
                  )
                }
                className={`w-9 h-9 rounded-lg flex items-center justify-center border ${
                  selected.textDecoration === 'underline'
                    ? 'bg-[#0B5D1E] text-white border-transparent'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
                aria-label="আন্ডারলাইন"
              >
                <Underline className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-1">
              {(
                [
                  ['left', AlignLeft],
                  ['center', AlignCenter],
                  ['right', AlignRight],
                ] as const
              ).map(([align, Icon]) => (
                <button
                  key={align}
                  type="button"
                  onClick={() => onUpdateElement(selected.id, { align }, true)}
                  className={`w-8 h-9 rounded-lg flex items-center justify-center border ${
                    selected.align === align
                      ? 'bg-[#E8F5EC] text-[#0B5D1E] border-[#0F7A2E]'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                  aria-label={align}
                >
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>

          {/* Spacing sliders */}
          <div className="space-y-2.5">
            <div>
              <div className="flex justify-between text-[11px] font-bold text-slate-500">
                <span>অক্ষর ফাঁকা (Letter Spacing)</span>
                <span className="tabular-nums">{toBanglaNumber(selected.letterSpacing)}</span>
              </div>
              <input
                type="range"
                min={-4}
                max={24}
                value={selected.letterSpacing}
                onChange={(e) =>
                  onUpdateElement(selected.id, { letterSpacing: Number(e.target.value) }, false)
                }
                className="w-full accent-[#0B5D1E]"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] font-bold text-slate-500">
                <span>লাইন স্পেসিং</span>
                <span className="tabular-nums">{toBanglaNumber(selected.lineHeight.toFixed(1))}</span>
              </div>
              <input
                type="range"
                min={0.9}
                max={2.4}
                step={0.1}
                value={selected.lineHeight}
                onChange={(e) =>
                  onUpdateElement(selected.id, { lineHeight: Number(e.target.value) }, false)
                }
                className="w-full accent-[#0B5D1E]"
              />
            </div>
          </div>

          {/* Outline & Shadow */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                আউটলাইন ({toBanglaNumber(selected.strokeWidth || 0)})
              </span>
              <input
                type="color"
                value={selected.stroke || '#FFFFFF'}
                onChange={(e) => onUpdateElement(selected.id, { stroke: e.target.value }, true)}
                className="w-7 h-7 rounded border cursor-pointer"
              />
            </div>
            <input
              type="range"
              min={0}
              max={14}
              value={selected.strokeWidth || 0}
              onChange={(e) =>
                onUpdateElement(selected.id, { strokeWidth: Number(e.target.value) }, false)
              }
              className="w-full accent-[#0B5D1E]"
            />

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                ছায়া / শ্যাডো ({toBanglaNumber(selected.shadowBlur || 0)})
              </span>
              <input
                type="color"
                value={selected.shadowColor || '#000000'}
                onChange={(e) => onUpdateElement(selected.id, { shadowColor: e.target.value }, true)}
                className="w-7 h-7 rounded border cursor-pointer"
              />
            </div>
            <input
              type="range"
              min={0}
              max={30}
              value={selected.shadowBlur || 0}
              onChange={(e) =>
                onUpdateElement(
                  selected.id,
                  {
                    shadowBlur: Number(e.target.value),
                    shadowOffsetX: 2,
                    shadowOffsetY: 3,
                  },
                  false
                )
              }
              className="w-full accent-[#0B5D1E]"
            />

            <label className="flex items-center justify-between pt-1 cursor-pointer">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                বাঁকানো টেক্সট (Curved)
              </span>
              <input
                type="checkbox"
                checked={Boolean(selected.curved)}
                onChange={(e) =>
                  onUpdateElement(
                    selected.id,
                    { curved: e.target.checked, curveRadius: selected.curveRadius || 320 },
                    true
                  )
                }
                className="w-4 h-4 accent-[#0B5D1E]"
              />
            </label>
            {selected.curved && (
              <input
                type="range"
                min={140}
                max={900}
                value={selected.curveRadius || 320}
                onChange={(e) =>
                  onUpdateElement(selected.id, { curveRadius: Number(e.target.value) }, false)
                }
                className="w-full accent-[#0B5D1E]"
              />
            )}
          </div>
        </div>
      )}

      {/* IMAGE PROPERTIES */}
      {selected.type === 'image' && (
        <div className="space-y-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onReplaceImage(selected.id)}
              className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl brand-gradient text-white text-xs font-bold shadow-sm hover:brightness-110"
            >
              <ImagePlus className="w-4 h-4" />
              {selected.src ? 'ছবি পরিবর্তন' : 'ছবি যোগ করুন'}
            </button>
            {selected.src && (
              <button
                type="button"
                onClick={() =>
                  onUpdateElement(
                    selected.id,
                    {
                      src: '',
                      imageZoom: 1,
                      offsetXPercent: 0,
                      offsetYPercent: 0,
                      brightness: 0,
                      contrast: 0,
                      blur: 0,
                      grayscale: false,
                      isPlaceholderFrame: true,
                    },
                    true
                  )
                }
                className="px-3 py-2.5 rounded-xl border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-xs font-bold hover:bg-red-50 dark:hover:bg-red-950/40"
              >
                ছবি সরান
              </button>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
              ফ্রেম শেপ (ক্রপ)
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  ['circle', 'বৃত্ত'],
                  ['arch', 'আর্চ'],
                  ['rounded', 'রাউন্ডেড'],
                  ['rect', 'আয়তক্ষেত্র'],
                ] as [FrameShape, string][]
              ).map(([shape, label]) => (
                <button
                  key={shape}
                  type="button"
                  onClick={() => onUpdateElement(selected.id, { frameShape: shape }, true)}
                  className={`py-2 rounded-lg text-xs font-bold border ${
                    selected.frameShape === shape
                      ? 'bg-[#E8F5EC] border-[#0F7A2E] text-[#0B5D1E]'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div>
              <div className="flex justify-between text-[11px] font-bold text-slate-500">
                <span>ছবির জুম</span>
                <span className="tabular-nums">{toBanglaNumber(Math.round(selected.imageZoom * 100))}%</span>
              </div>
              <input
                type="range"
                min={1}
                max={2.6}
                step={0.05}
                value={selected.imageZoom}
                onChange={(e) =>
                  onUpdateElement(selected.id, { imageZoom: Number(e.target.value) }, false)
                }
                className="w-full accent-[#0B5D1E]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-[11px] font-bold text-slate-500">বাম-ডান প্যান</span>
                <input
                  type="range"
                  min={-40}
                  max={40}
                  value={selected.offsetXPercent}
                  onChange={(e) =>
                    onUpdateElement(selected.id, { offsetXPercent: Number(e.target.value) }, false)
                  }
                  className="w-full accent-[#0B5D1E]"
                />
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-500">উপর-নিচ প্যান</span>
                <input
                  type="range"
                  min={-40}
                  max={40}
                  value={selected.offsetYPercent}
                  onChange={(e) =>
                    onUpdateElement(selected.id, { offsetYPercent: Number(e.target.value) }, false)
                  }
                  className="w-full accent-[#0B5D1E]"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onUpdateElement(selected.id, { flipX: !selected.flipX }, true)}
              className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold"
            >
              <FlipHorizontal className="w-3.5 h-3.5" />
              ফ্লিপ X
            </button>
            <button
              type="button"
              onClick={() => onUpdateElement(selected.id, { flipY: !selected.flipY }, true)}
              className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold"
            >
              <FlipVertical className="w-3.5 h-3.5" />
              ফ্লিপ Y
            </button>
          </div>

          {/* Quick Reset Crop & Frame Border */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div>
              <span className="text-[11px] font-bold text-slate-500 block mb-1">বর্ডার রঙ</span>
              <input
                type="color"
                value={selected.stroke || '#FFFFFF'}
                onChange={(e) => onUpdateElement(selected.id, { stroke: e.target.value }, true)}
                className="w-full h-8 rounded-lg border cursor-pointer"
              />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-500 block mb-1">
                বর্ডার ({toBanglaNumber(selected.strokeWidth || 0)})
              </span>
              <input
                type="range"
                min={0}
                max={24}
                value={selected.strokeWidth || 0}
                onChange={(e) =>
                  onUpdateElement(selected.id, { strokeWidth: Number(e.target.value) }, false)
                }
                className="w-full accent-[#0B5D1E] mt-2"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onUpdateElement(
                selected.id,
                { imageZoom: 1, offsetXPercent: 0, offsetYPercent: 0, flipX: false, flipY: false },
                true
              )
            }
            className="w-full py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            ক্রপ ও পজিশন রিসেট করুন
          </button>

          {/* Image Filters + Quick Presets */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
            <p className="text-xs font-extrabold text-[#0F172A] dark:text-white">ফিল্টার প্রিসেট</p>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { label: 'আসল', b: 0, c: 0, bl: 0, g: false },
                { label: 'উজ্জ্বল', b: 0.2, c: 12, bl: 0, g: false },
                { label: 'ড্রামা', b: -0.05, c: 38, bl: 0, g: false },
                { label: 'সাদা-কালো', b: 0.05, c: 18, bl: 0, g: true },
                { label: 'সফট', b: 0.12, c: -10, bl: 1, g: false },
                { label: 'ব্লার ব্যাক', b: 0, c: 0, bl: 6, g: false },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() =>
                    onUpdateElement(
                      selected.id,
                      {
                        brightness: preset.b,
                        contrast: preset.c,
                        blur: preset.bl,
                        grayscale: preset.g,
                      },
                      true
                    )
                  }
                  className="py-1.5 px-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:border-[#0F7A2E] hover:bg-[#E8F5EC]/60 dark:hover:bg-emerald-950/50 transition-colors"
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <div>
              <div className="flex justify-between text-[11px] text-slate-500">
                <span>উজ্জ্বলতা (Brightness)</span>
                <span>{toBanglaNumber(Math.round(selected.brightness * 100))}</span>
              </div>
              <input
                type="range"
                min={-0.6}
                max={0.6}
                step={0.05}
                value={selected.brightness}
                onChange={(e) =>
                  onUpdateElement(selected.id, { brightness: Number(e.target.value) }, false)
                }
                className="w-full accent-[#0B5D1E]"
              />
            </div>
            <div>
              <div className="flex justify-between text-[11px] text-slate-500">
                <span>কনট্রাস্ট (Contrast)</span>
                <span>{toBanglaNumber(Math.round(selected.contrast))}</span>
              </div>
              <input
                type="range"
                min={-60}
                max={80}
                value={selected.contrast}
                onChange={(e) =>
                  onUpdateElement(selected.id, { contrast: Number(e.target.value) }, false)
                }
                className="w-full accent-[#0B5D1E]"
              />
            </div>
            <div>
              <div className="flex justify-between text-[11px] text-slate-500">
                <span>ব্লার (Blur)</span>
                <span>{toBanglaNumber(selected.blur)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={16}
                value={selected.blur}
                onChange={(e) =>
                  onUpdateElement(selected.id, { blur: Number(e.target.value) }, false)
                }
                className="w-full accent-[#0B5D1E]"
              />
            </div>
            <label className="flex items-center justify-between pt-1 cursor-pointer">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                সাদা-কালো (Grayscale)
              </span>
              <input
                type="checkbox"
                checked={selected.grayscale}
                onChange={(e) => onUpdateElement(selected.id, { grayscale: e.target.checked }, true)}
                className="w-4 h-4 accent-[#0B5D1E]"
              />
            </label>
          </div>
        </div>
      )}

      {/* SHAPE PROPERTIES */}
      {selected.type === 'shape' && (
        <div className="space-y-3.5">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                ফিল রঙ
              </label>
              <input
                type="color"
                value={selected.fill === 'transparent' ? '#0B5D1E' : selected.fill}
                onChange={(e) => onUpdateElement(selected.id, { fill: e.target.value }, true)}
                className="w-full h-9 rounded-lg border cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                বর্ডার রঙ
              </label>
              <input
                type="color"
                value={selected.stroke === 'transparent' ? '#FACC15' : selected.stroke}
                onChange={(e) => onUpdateElement(selected.id, { stroke: e.target.value }, true)}
                className="w-full h-9 rounded-lg border cursor-pointer"
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-[11px] font-bold text-slate-500">
              <span>বর্ডার পুরুত্ব</span>
              <span>{toBanglaNumber(selected.strokeWidth)} px</span>
            </div>
            <input
              type="range"
              min={0}
              max={32}
              value={selected.strokeWidth}
              onChange={(e) =>
                onUpdateElement(selected.id, { strokeWidth: Number(e.target.value) }, false)
              }
              className="w-full accent-[#0B5D1E]"
            />
          </div>
        </div>
      )}

      {/* QR CODE PROPERTIES */}
      {selected.type === 'qrcode' && (
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
              QR লিংক বা টেক্সট
            </label>
            <input
              type="text"
              value={selected.value}
              onChange={(e) => onUpdateElement(selected.id, { value: e.target.value }, true)}
              placeholder="https://example.com"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">QR রঙ</label>
              <input
                type="color"
                value={selected.fgColor}
                onChange={(e) => onUpdateElement(selected.id, { fgColor: e.target.value }, true)}
                className="w-full h-9 rounded-lg border cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">পটভূমি</label>
              <input
                type="color"
                value={selected.bgColor}
                onChange={(e) => onUpdateElement(selected.id, { bgColor: e.target.value }, true)}
                className="w-full h-9 rounded-lg border cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}

      {/* COMMON CONTROLS: Opacity, Rotation, Center align */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
        <div>
          <div className="flex justify-between text-[11px] font-bold text-slate-500">
            <span>স্বচ্ছতা (Opacity)</span>
            <span className="tabular-nums">{toBanglaNumber(Math.round(selected.opacity * 100))}%</span>
          </div>
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={selected.opacity}
            onChange={(e) =>
              onUpdateElement(selected.id, { opacity: Number(e.target.value) }, false)
            }
            className="w-full accent-[#0B5D1E]"
          />
        </div>

        <div>
          <div className="flex justify-between text-[11px] font-bold text-slate-500">
            <span>ঘোরানো (Rotate)</span>
            <span className="tabular-nums">{toBanglaNumber(selected.rotation)}°</span>
          </div>
          <input
            type="range"
            min={-180}
            max={180}
            value={selected.rotation}
            onChange={(e) =>
              onUpdateElement(selected.id, { rotation: Number(e.target.value) }, false)
            }
            className="w-full accent-[#0B5D1E]"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onCenter(selected.id, 'x')}
            className="inline-flex items-center justify-center gap-1 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <AlignHorizontalJustifyCenter className="w-3.5 h-3.5" />
            মাঝে (X)
          </button>
          <button
            type="button"
            onClick={() => onCenter(selected.id, 'y')}
            className="inline-flex items-center justify-center gap-1 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <AlignVerticalJustifyCenter className="w-3.5 h-3.5" />
            মাঝে (Y)
          </button>
        </div>
      </div>
    </div>
  );
}
