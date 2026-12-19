import Konva from 'konva';
import QRCode from 'qrcode';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  Circle,
  Ellipse,
  Group,
  Image as KonvaImage,
  Layer,
  Line,
  Rect,
  RegularPolygon,
  Stage,
  Star,
  Text,
  TextPath,
  Transformer,
} from 'react-konva';
import {
  CanvasBackground,
  CanvasElement,
  CanvasSize,
  ImageElement,
  QrCodeElement,
  ShapeElement,
  StickerElement,
  TextElement,
} from '../../types/design';

export interface CanvasStageHandle {
  exportDataUrl: (opts: {
    mimeType: string;
    pixelRatio: number;
    quality: number;
    transparent: boolean;
  }) => string;
  getThumbnailDataUrl: () => string;
}

interface CanvasStageProps {
  size: CanvasSize;
  background: CanvasBackground;
  elements: CanvasElement[];
  selectedId: string | null;
  zoom: number;
  onSelect: (id: string | null) => void;
  onUpdateElement: (id: string, patch: Partial<CanvasElement>, commitHistory?: boolean) => void;
  onRequestUploadForFrame?: (frameId: string) => void;
}

interface SnapLine {
  orientation: 'v' | 'h';
  pos: number;
}

function useLoadedImage(src?: string): HTMLImageElement | null {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    if (!src) {
      setImg(null);
      return;
    }
    let active = true;
    const image = new window.Image();
    // Only set crossOrigin for external http(s) URLs; data:/blob: URLs can fail or taint on some browsers
    if (/^https?:\/\//i.test(src)) {
      image.crossOrigin = 'anonymous';
    }
    image.onload = () => {
      if (active) setImg(image);
    };
    image.onerror = () => {
      if (active) setImg(null);
    };
    image.src = src;
    return () => {
      active = false;
    };
  }, [src]);
  return img;
}

function getCoverCrop(imgW: number, imgH: number, boxW: number, boxH: number) {
  if (!imgW || !imgH || !boxW || !boxH) {
    return { x: 0, y: 0, width: imgW || 1, height: imgH || 1 };
  }
  const imgRatio = imgW / imgH;
  const boxRatio = boxW / boxH;
  let cropW = imgW;
  let cropH = imgH;
  let cropX = 0;
  let cropY = 0;
  if (imgRatio > boxRatio) {
    cropW = imgH * boxRatio;
    cropX = (imgW - cropW) / 2;
  } else {
    cropH = imgW / boxRatio;
    cropY = (imgH - cropH) / 2;
  }
  return { x: cropX, y: cropY, width: cropW, height: cropH };
}

function getLinearGradientPoints(width: number, height: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  const halfDiag = Math.sqrt(width * width + height * height) / 2;
  const cx = width / 2;
  const cy = height / 2;
  return {
    start: { x: cx - Math.cos(rad) * halfDiag, y: cy - Math.sin(rad) * halfDiag },
    end: { x: cx + Math.cos(rad) * halfDiag, y: cy + Math.sin(rad) * halfDiag },
  };
}

function ImageNode({
  el,
  onSelect,
  onDragMove,
  onDragEnd,
  onTransformEnd,
  onDoubleClick,
}: {
  el: ImageElement;
  onSelect: () => void;
  onDragMove: (e: Konva.KonvaEventObject<DragEvent>) => void;
  onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => void;
  onTransformEnd: (node: Konva.Node) => void;
  onDoubleClick: () => void;
}) {
  const img = useLoadedImage(el.src);
  const innerImgRef = useRef<Konva.Image | null>(null);

  const hasFilters =
    Boolean(img) &&
    (el.brightness !== 0 || el.contrast !== 0 || el.blur > 0 || el.grayscale);

  useEffect(() => {
    const node = innerImgRef.current;
    if (!node) return;
    try {
      node.clearCache();
      if (hasFilters && img && img.naturalWidth > 0 && img.naturalHeight > 0) {
        node.cache();
      }
      node.getLayer()?.batchDraw();
    } catch {
      // Avoid crashing canvas on unusual image decode timing
    }
  }, [
    img,
    el.src,
    el.brightness,
    el.contrast,
    el.blur,
    el.grayscale,
    el.width,
    el.height,
    el.imageZoom,
    el.flipX,
    el.flipY,
    hasFilters,
  ]);

  const filters: Konva.Filter[] = [];
  if (el.brightness !== 0) filters.push(Konva.Filters.Brighten);
  if (el.contrast !== 0) filters.push(Konva.Filters.Contrast);
  if (el.blur > 0) filters.push(Konva.Filters.Blur);
  if (el.grayscale) filters.push(Konva.Filters.Grayscale);

  const clipFunc = (ctx: Konva.Context) => {
    const w = el.width;
    const h = el.height;
    ctx.beginPath();
    if (el.frameShape === 'circle') {
      ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    } else if (el.frameShape === 'arch') {
      const r = w / 2;
      ctx.moveTo(0, h);
      ctx.lineTo(0, r * 0.72);
      ctx.quadraticCurveTo(0, 0, r, 0);
      ctx.quadraticCurveTo(w, 0, w, r * 0.72);
      ctx.lineTo(w, h);
      ctx.closePath();
    } else if (el.frameShape === 'rounded') {
      const cr = Math.min(el.cornerRadius || 24, w / 2, h / 2);
      ctx.moveTo(cr, 0);
      ctx.lineTo(w - cr, 0);
      ctx.quadraticCurveTo(w, 0, w, cr);
      ctx.lineTo(w, h - cr);
      ctx.quadraticCurveTo(w, h, w - cr, h);
      ctx.lineTo(cr, h);
      ctx.quadraticCurveTo(0, h, 0, h - cr);
      ctx.lineTo(0, cr);
      ctx.quadraticCurveTo(0, 0, cr, 0);
      ctx.closePath();
    } else {
      ctx.rect(0, 0, w, h);
    }
  };

  // Compute cover image placement with zoom & pan offsets
  let drawW = el.width;
  let drawH = el.height;
  let drawX = 0;
  let drawY = 0;
  if (img && img.width && img.height) {
    const coverScale = Math.max(el.width / img.width, el.height / img.height) * (el.imageZoom || 1);
    drawW = img.width * coverScale;
    drawH = img.height * coverScale;
    drawX = (el.width - drawW) / 2 + (el.offsetXPercent / 100) * el.width;
    drawY = (el.height - drawH) / 2 + (el.offsetYPercent / 100) * el.height;
  }

  return (
    <Group
      id={el.id}
      x={el.x}
      y={el.y}
      width={el.width}
      height={el.height}
      rotation={el.rotation}
      opacity={el.opacity}
      draggable={!el.locked}
      onClick={onSelect}
      onTap={onSelect}
      onDblClick={onDoubleClick}
      onDblTap={onDoubleClick}
      onDragMove={onDragMove}
      onDragEnd={onDragEnd}
      onTransformEnd={(e) => onTransformEnd(e.target)}
    >
      <Group clipFunc={clipFunc}>
        <Rect width={el.width} height={el.height} fill="#EEF2F6" />
        {img ? (
          <KonvaImage
            ref={innerImgRef}
            image={img}
            x={drawX + (el.flipX ? drawW : 0)}
            y={drawY + (el.flipY ? drawH : 0)}
            width={drawW}
            height={drawH}
            scaleX={el.flipX ? -1 : 1}
            scaleY={el.flipY ? -1 : 1}
            filters={filters}
            brightness={el.brightness}
            contrast={el.contrast}
            blurRadius={el.blur}
          />
        ) : (
          <Group>
            <Circle
              x={el.width / 2}
              y={el.height * 0.36}
              radius={Math.min(el.width, el.height) * 0.13}
              fill="#CBD5E1"
            />
            <Ellipse
              x={el.width / 2}
              y={el.height * 0.78}
              radiusX={el.width * 0.28}
              radiusY={el.height * 0.22}
              fill="#CBD5E1"
            />
            <Text
              text="ডাবল ক্লিক করে ছবি যোগ করুন"
              width={el.width}
              y={el.height * 0.56}
              align="center"
              fontFamily="Hind Siliguri"
              fontSize={Math.max(18, Math.round(el.width * 0.05))}
              fontStyle="bold"
              fill="#475569"
            />
          </Group>
        )}
      </Group>

      {/* Border outline matching frame shape */}
      {el.strokeWidth && el.strokeWidth > 0 && el.stroke && el.frameShape === 'circle' && (
        <Ellipse
          x={el.width / 2}
          y={el.height / 2}
          radiusX={el.width / 2}
          radiusY={el.height / 2}
          stroke={el.stroke}
          strokeWidth={el.strokeWidth}
          listening={false}
        />
      )}
      {el.strokeWidth &&
        el.strokeWidth > 0 &&
        el.stroke &&
        (el.frameShape === 'rect' || el.frameShape === 'rounded') && (
          <Rect
            width={el.width}
            height={el.height}
            cornerRadius={el.frameShape === 'rounded' ? el.cornerRadius || 24 : 0}
            stroke={el.stroke}
            strokeWidth={el.strokeWidth}
            listening={false}
          />
        )}
      {el.strokeWidth && el.strokeWidth > 0 && el.stroke && el.frameShape === 'arch' && (
        <Line
          sceneFunc={(ctx, shape) => {
            const w = el.width;
            const h = el.height;
            const r = w / 2;
            ctx.beginPath();
            ctx.moveTo(0, h);
            ctx.lineTo(0, r * 0.72);
            ctx.quadraticCurveTo(0, 0, r, 0);
            ctx.quadraticCurveTo(w, 0, w, r * 0.72);
            ctx.lineTo(w, h);
            ctx.closePath();
            ctx.fillStrokeShape(shape);
          }}
          stroke={el.stroke}
          strokeWidth={el.strokeWidth}
          listening={false}
        />
      )}
    </Group>
  );
}

function StickerNode({
  el,
  onSelect,
  onDragMove,
  onDragEnd,
  onTransformEnd,
}: {
  el: StickerElement;
  onSelect: () => void;
  onDragMove: (e: Konva.KonvaEventObject<DragEvent>) => void;
  onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => void;
  onTransformEnd: (node: Konva.Node) => void;
}) {
  const img = useLoadedImage(el.svgDataUrl);
  return (
    <KonvaImage
      id={el.id}
      image={img ?? undefined}
      x={el.x + (el.flipX ? el.width : 0)}
      y={el.y + (el.flipY ? el.height : 0)}
      width={el.width}
      height={el.height}
      scaleX={el.flipX ? -1 : 1}
      scaleY={el.flipY ? -1 : 1}
      rotation={el.rotation}
      opacity={el.opacity}
      draggable={!el.locked}
      onClick={onSelect}
      onTap={onSelect}
      onDragMove={onDragMove}
      onDragEnd={onDragEnd}
      onTransformEnd={(e) => onTransformEnd(e.target)}
    />
  );
}

function QrCodeNode({
  el,
  onSelect,
  onDragMove,
  onDragEnd,
  onTransformEnd,
}: {
  el: QrCodeElement;
  onSelect: () => void;
  onDragMove: (e: Konva.KonvaEventObject<DragEvent>) => void;
  onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => void;
  onTransformEnd: (node: Konva.Node) => void;
}) {
  const [dataUrl, setDataUrl] = useState<string>('');
  useEffect(() => {
    let active = true;
    QRCode.toDataURL(el.value || 'https://cardstudiobd.app', {
      width: 400,
      margin: 2,
      color: { dark: el.fgColor || '#0F172A', light: el.bgColor || '#FFFFFF' },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        // ignore invalid QR input
      });
    return () => {
      active = false;
    };
  }, [el.value, el.fgColor, el.bgColor]);

  const img = useLoadedImage(dataUrl);
  return (
    <KonvaImage
      id={el.id}
      image={img ?? undefined}
      x={el.x}
      y={el.y}
      width={el.width}
      height={el.height}
      rotation={el.rotation}
      opacity={el.opacity}
      draggable={!el.locked}
      onClick={onSelect}
      onTap={onSelect}
      onDragMove={onDragMove}
      onDragEnd={onDragEnd}
      onTransformEnd={(e) => onTransformEnd(e.target)}
    />
  );
}

function ShapeNode({
  el,
  onSelect,
  onDragMove,
  onDragEnd,
  onTransformEnd,
}: {
  el: ShapeElement;
  onSelect: () => void;
  onDragMove: (e: Konva.KonvaEventObject<DragEvent>) => void;
  onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => void;
  onTransformEnd: (node: Konva.Node) => void;
}) {
  const common = {
    id: el.id,
    opacity: el.opacity,
    rotation: el.rotation,
    draggable: !el.locked,
    onClick: onSelect,
    onTap: onSelect,
    onDragMove,
    onDragEnd,
    onTransformEnd: (e: Konva.KonvaEventObject<Event>) => onTransformEnd(e.target),
  };

  if (el.shape === 'circle' || el.shape === 'ellipse') {
    return (
      <Ellipse
        {...common}
        x={el.x + el.width / 2}
        y={el.y + el.height / 2}
        radiusX={el.width / 2}
        radiusY={el.height / 2}
        fill={el.fill === 'transparent' ? undefined : el.fill}
        stroke={el.stroke === 'transparent' ? undefined : el.stroke}
        strokeWidth={el.strokeWidth}
      />
    );
  }

  if (el.shape === 'triangle') {
    return (
      <RegularPolygon
        {...common}
        x={el.x + el.width / 2}
        y={el.y + el.height / 2}
        sides={3}
        radius={Math.min(el.width, el.height) / 2}
        fill={el.fill}
        stroke={el.stroke}
        strokeWidth={el.strokeWidth}
      />
    );
  }

  if (el.shape === 'diamond') {
    return (
      <RegularPolygon
        {...common}
        x={el.x + el.width / 2}
        y={el.y + el.height / 2}
        sides={4}
        radius={Math.min(el.width, el.height) / 2}
        fill={el.fill}
        stroke={el.stroke}
        strokeWidth={el.strokeWidth}
      />
    );
  }

  if (el.shape === 'star') {
    return (
      <Star
        {...common}
        x={el.x + el.width / 2}
        y={el.y + el.height / 2}
        numPoints={el.numPoints || 5}
        innerRadius={Math.min(el.width, el.height) * 0.22}
        outerRadius={Math.min(el.width, el.height) / 2}
        fill={el.fill}
        stroke={el.stroke}
        strokeWidth={el.strokeWidth}
      />
    );
  }

  if (el.shape === 'line') {
    return (
      <Line
        {...common}
        x={el.x}
        y={el.y}
        points={[0, el.height / 2, el.width, el.height / 2]}
        stroke={el.stroke || el.fill || '#0B5D1E'}
        strokeWidth={Math.max(4, el.strokeWidth || 6)}
        lineCap="round"
      />
    );
  }

  return (
    <Rect
      {...common}
      x={el.x}
      y={el.y}
      width={el.width}
      height={el.height}
      cornerRadius={
        el.shape === 'rounded-rect' || el.shape === 'border-frame' ? el.cornerRadius ?? 20 : 0
      }
      fill={el.fill === 'transparent' ? undefined : el.fill}
      stroke={el.stroke === 'transparent' ? undefined : el.stroke}
      strokeWidth={el.strokeWidth}
    />
  );
}

export const CanvasStage = forwardRef<CanvasStageHandle, CanvasStageProps>(
  (
    { size, background, elements, selectedId, zoom, onSelect, onUpdateElement, onRequestUploadForFrame },
    ref
  ) => {
    const stageRef = useRef<Konva.Stage | null>(null);
    const trRef = useRef<Konva.Transformer | null>(null);
    const bgGroupRef = useRef<Konva.Group | null>(null);
    const [snapLines, setSnapLines] = useState<SnapLine[]>([]);
    const [editingTextId, setEditingTextId] = useState<string | null>(null);
    const bgImage = useLoadedImage(background.type === 'image' ? background.imageSrc : undefined);

    const editingElement = elements.find(
      (e): e is TextElement => e.id === editingTextId && e.type === 'text'
    );

    // Attach Konva Transformer to currently selected unlocked node
    useEffect(() => {
      const tr = trRef.current;
      const stage = stageRef.current;
      if (!tr || !stage) return;

      if (!selectedId) {
        tr.nodes([]);
        tr.getLayer()?.batchDraw();
        return;
      }

      const el = elements.find((item) => item.id === selectedId);
      if (!el || el.locked || !el.visible || editingTextId === selectedId) {
        tr.nodes([]);
        tr.getLayer()?.batchDraw();
        return;
      }

      const node = stage.findOne(`#${selectedId}`);
      if (node) {
        tr.nodes([node]);
        tr.forceUpdate();
      } else {
        tr.nodes([]);
      }
      tr.getLayer()?.batchDraw();
    }, [selectedId, elements, editingTextId]);

    useImperativeHandle(ref, () => ({
      exportDataUrl: ({ mimeType, pixelRatio, quality, transparent }) => {
        const stage = stageRef.current;
        if (!stage) return '';
        const prevNodes = trRef.current?.nodes() ?? [];
        const bgVisible = bgGroupRef.current?.visible() ?? true;
        try {
          trRef.current?.nodes([]);
          setSnapLines([]);
          if (transparent && bgGroupRef.current) {
            bgGroupRef.current.visible(false);
          }
          stage.draw();
          // Guard against exceeding browser max canvas dimension (~4096px edge)
          const safeRatio = Math.min(
            pixelRatio / zoom,
            4096 / Math.max(1, size.width * zoom),
            4096 / Math.max(1, size.height * zoom)
          );
          return stage.toDataURL({
            mimeType,
            pixelRatio: Math.max(0.5, safeRatio),
            quality,
          });
        } finally {
          if (bgGroupRef.current) bgGroupRef.current.visible(bgVisible);
          trRef.current?.nodes(prevNodes);
          stage.draw();
        }
      },
      getThumbnailDataUrl: () => {
        const stage = stageRef.current;
        if (!stage) return '';
        const prevNodes = trRef.current?.nodes() ?? [];
        try {
          trRef.current?.nodes([]);
          stage.draw();
          const targetWidth = 320;
          const ratio = targetWidth / Math.max(1, size.width * zoom);
          return stage.toDataURL({ mimeType: 'image/jpeg', pixelRatio: ratio, quality: 0.72 });
        } catch {
          return '';
        } finally {
          trRef.current?.nodes(prevNodes);
          stage.draw();
        }
      },
    }));

    const handleDragMove = (el: CanvasElement, e: Konva.KonvaEventObject<DragEvent>) => {
      const node = e.target;
      const SNAP_THRESHOLD = 10;
      const lines: SnapLine[] = [];

      const isCenteredShape =
        el.type === 'shape' &&
        (el.shape === 'circle' ||
          el.shape === 'ellipse' ||
          el.shape === 'triangle' ||
          el.shape === 'star' ||
          el.shape === 'diamond');

      const boxX = isCenteredShape ? node.x() - el.width / 2 : node.x();
      const boxY = isCenteredShape ? node.y() - el.height / 2 : node.y();
      const centerX = boxX + el.width / 2;
      const centerY = boxY + el.height / 2;

      if (Math.abs(centerX - size.width / 2) < SNAP_THRESHOLD) {
        const snappedLeft = size.width / 2 - el.width / 2;
        node.x(isCenteredShape ? size.width / 2 : snappedLeft);
        lines.push({ orientation: 'v', pos: size.width / 2 });
      }
      if (Math.abs(centerY - size.height / 2) < SNAP_THRESHOLD) {
        const snappedTop = size.height / 2 - el.height / 2;
        node.y(isCenteredShape ? size.height / 2 : snappedTop);
        lines.push({ orientation: 'h', pos: size.height / 2 });
      }
      setSnapLines(lines);
    };

    const handleDragEnd = (el: CanvasElement, e: Konva.KonvaEventObject<DragEvent>) => {
      setSnapLines([]);
      const node = e.target;
      const isCenteredShape =
        el.type === 'shape' &&
        (el.shape === 'circle' ||
          el.shape === 'ellipse' ||
          el.shape === 'triangle' ||
          el.shape === 'star' ||
          el.shape === 'diamond');

      const nextX = isCenteredShape ? node.x() - el.width / 2 : node.x();
      const nextY = isCenteredShape ? node.y() - el.height / 2 : node.y();
      onUpdateElement(el.id, { x: Math.round(nextX), y: Math.round(nextY) }, true);
    };

    const handleTransformEnd = (el: CanvasElement, node: Konva.Node) => {
      const scaleX = Math.abs(node.scaleX());
      const scaleY = Math.abs(node.scaleY());
      const isCenteredShape =
        el.type === 'shape' &&
        (el.shape === 'circle' ||
          el.shape === 'ellipse' ||
          el.shape === 'triangle' ||
          el.shape === 'star' ||
          el.shape === 'diamond');

      const newWidth = Math.max(24, Math.round(el.width * scaleX));
      const newHeight = Math.max(24, Math.round(el.height * scaleY));

      // ImageNode handles flipX/flipY internally on KonvaImage, so outer Group must stay scale (1,1)
      if (el.type === 'sticker') {
        node.scaleX(el.flipX ? -1 : 1);
        node.scaleY(el.flipY ? -1 : 1);
      } else {
        node.scaleX(1);
        node.scaleY(1);
      }

      const nextX = isCenteredShape ? node.x() - newWidth / 2 : node.x();
      const nextY = isCenteredShape ? node.y() - newHeight / 2 : node.y();

      const patch: Partial<CanvasElement> = {
        x: Math.round(nextX),
        y: Math.round(nextY),
        width: newWidth,
        height: newHeight,
        rotation: Math.round(node.rotation()),
      };

      if (el.type === 'text') {
        (patch as Partial<TextElement>).fontSize = Math.max(
          10,
          Math.round(el.fontSize * Math.max(scaleX, scaleY))
        );
      }

      onUpdateElement(el.id, patch, true);
    };

    const grad = getLinearGradientPoints(size.width, size.height, background.gradientAngle || 135);

    return (
      <div
        className="relative shadow-[0_20px_50px_rgba(15,23,42,0.18)] rounded-sm overflow-visible editor-checker"
        style={{ width: size.width * zoom, height: size.height * zoom }}
      >
        <Stage
          ref={stageRef}
          width={size.width * zoom}
          height={size.height * zoom}
          scaleX={zoom}
          scaleY={zoom}
          onMouseDown={(e) => {
            const clickedOnEmpty =
              e.target === e.target.getStage() || e.target.name() === 'canvas-bg';
            if (clickedOnEmpty) {
              setEditingTextId(null);
              onSelect(null);
            }
          }}
          onTouchStart={(e) => {
            const clickedOnEmpty =
              e.target === e.target.getStage() || e.target.name() === 'canvas-bg';
            if (clickedOnEmpty) {
              setEditingTextId(null);
              onSelect(null);
            }
          }}
        >
          <Layer>
            {/* Background group hidden during transparent PNG export */}
            <Group ref={bgGroupRef}>
              {background.type === 'gradient' ? (
                <Rect
                  name="canvas-bg"
                  width={size.width}
                  height={size.height}
                  fillLinearGradientStartPoint={grad.start}
                  fillLinearGradientEndPoint={grad.end}
                  fillLinearGradientColorStops={[
                    0,
                    background.gradientFrom || background.color,
                    1,
                    background.gradientTo || background.color,
                  ]}
                />
              ) : (
                <Rect
                  name="canvas-bg"
                  width={size.width}
                  height={size.height}
                  fill={background.color || '#FFFFFF'}
                />
              )}
              {background.type === 'image' && bgImage && (
                <KonvaImage
                  name="canvas-bg"
                  image={bgImage}
                  crop={getCoverCrop(
                    bgImage.naturalWidth || bgImage.width,
                    bgImage.naturalHeight || bgImage.height,
                    size.width,
                    size.height
                  )}
                  width={size.width}
                  height={size.height}
                  opacity={background.imageOpacity ?? 1}
                />
              )}
            </Group>

            {/* All editable canvas elements */}
            {elements
              .filter((el) => el.visible)
              .map((el) => {
                if (el.type === 'shape') {
                  return (
                    <ShapeNode
                      key={el.id}
                      el={el}
                      onSelect={() => onSelect(el.id)}
                      onDragMove={(e) => handleDragMove(el, e)}
                      onDragEnd={(e) => handleDragEnd(el, e)}
                      onTransformEnd={(node) => handleTransformEnd(el, node)}
                    />
                  );
                }

                if (el.type === 'image') {
                  return (
                    <ImageNode
                      key={el.id}
                      el={el}
                      onSelect={() => onSelect(el.id)}
                      onDragMove={(e) => handleDragMove(el, e)}
                      onDragEnd={(e) => handleDragEnd(el, e)}
                      onTransformEnd={(node) => handleTransformEnd(el, node)}
                      onDoubleClick={() => onRequestUploadForFrame?.(el.id)}
                    />
                  );
                }

                if (el.type === 'sticker') {
                  return (
                    <StickerNode
                      key={el.id}
                      el={el}
                      onSelect={() => onSelect(el.id)}
                      onDragMove={(e) => handleDragMove(el, e)}
                      onDragEnd={(e) => handleDragEnd(el, e)}
                      onTransformEnd={(node) => handleTransformEnd(el, node)}
                    />
                  );
                }

                if (el.type === 'qrcode') {
                  return (
                    <QrCodeNode
                      key={el.id}
                      el={el}
                      onSelect={() => onSelect(el.id)}
                      onDragMove={(e) => handleDragMove(el, e)}
                      onDragEnd={(e) => handleDragEnd(el, e)}
                      onTransformEnd={(node) => handleTransformEnd(el, node)}
                    />
                  );
                }

                if (el.type === 'text') {
                  const fontStyleValue = `${el.fontWeight === 'bold' ? 'bold' : 'normal'} ${
                    el.fontStyle === 'italic' ? 'italic' : ''
                  }`.trim();

                  if (el.curved) {
                    const radius = Math.max(80, el.curveRadius || 260);
                    const pathData = `M 0 ${radius} A ${radius} ${radius} 0 0 1 ${el.width} ${radius}`;
                    return (
                      <TextPath
                        key={el.id}
                        id={el.id}
                        x={el.x}
                        y={el.y}
                        width={el.width}
                        rotation={el.rotation}
                        opacity={el.opacity}
                        data={pathData}
                        text={el.text.replace(/\n/g, ' ')}
                        fontFamily={el.fontFamily}
                        fontSize={el.fontSize}
                        fontStyle={fontStyleValue}
                        fill={el.fill}
                        align={el.align}
                        letterSpacing={el.letterSpacing || 0}
                        stroke={el.strokeWidth ? el.stroke : undefined}
                        strokeWidth={el.strokeWidth || 0}
                        shadowColor={el.shadowBlur ? el.shadowColor : undefined}
                        shadowBlur={el.shadowBlur || 0}
                        shadowOffsetX={el.shadowOffsetX || 0}
                        shadowOffsetY={el.shadowOffsetY || 0}
                        draggable={!el.locked}
                        onClick={() => onSelect(el.id)}
                        onTap={() => onSelect(el.id)}
                        onDblClick={() => !el.locked && setEditingTextId(el.id)}
                        onDblTap={() => !el.locked && setEditingTextId(el.id)}
                        onDragMove={(e) => handleDragMove(el, e)}
                        onDragEnd={(e) => handleDragEnd(el, e)}
                        onTransformEnd={(e) => handleTransformEnd(el, e.target)}
                      />
                    );
                  }

                  return (
                    <Text
                      key={el.id}
                      id={el.id}
                      x={el.x}
                      y={el.y}
                      width={el.width}
                      rotation={el.rotation}
                      opacity={el.opacity}
                      visible={editingTextId !== el.id}
                      text={el.text}
                      fontFamily={el.fontFamily}
                      fontSize={el.fontSize}
                      fontStyle={fontStyleValue}
                      textDecoration={el.textDecoration === 'underline' ? 'underline' : ''}
                      fill={el.fill}
                      align={el.align}
                      letterSpacing={el.letterSpacing || 0}
                      lineHeight={el.lineHeight || 1.25}
                      stroke={el.strokeWidth ? el.stroke : undefined}
                      strokeWidth={el.strokeWidth || 0}
                      fillAfterStrokeEnabled
                      shadowColor={el.shadowBlur ? el.shadowColor : undefined}
                      shadowBlur={el.shadowBlur || 0}
                      shadowOffsetX={el.shadowOffsetX || 0}
                      shadowOffsetY={el.shadowOffsetY || 0}
                      draggable={!el.locked}
                      onClick={() => onSelect(el.id)}
                      onTap={() => onSelect(el.id)}
                      onDblClick={() => !el.locked && setEditingTextId(el.id)}
                      onDblTap={() => !el.locked && setEditingTextId(el.id)}
                      onDragMove={(e) => handleDragMove(el, e)}
                      onDragEnd={(e) => handleDragEnd(el, e)}
                      onTransformEnd={(e) => handleTransformEnd(el, e.target)}
                    />
                  );
                }

                return null;
              })}

            {/* Snap guide lines */}
            {snapLines.map((line, i) =>
              line.orientation === 'v' ? (
                <Line
                  key={`sv-${i}`}
                  points={[line.pos, 0, line.pos, size.height]}
                  stroke="#16A34A"
                  strokeWidth={2}
                  dash={[8, 6]}
                  listening={false}
                />
              ) : (
                <Line
                  key={`sh-${i}`}
                  points={[0, line.pos, size.width, line.pos]}
                  stroke="#16A34A"
                  strokeWidth={2}
                  dash={[8, 6]}
                  listening={false}
                />
              )
            )}

            {/* Selection transformer */}
            <Transformer
              ref={trRef}
              borderStroke="#0F7A2E"
              borderStrokeWidth={2}
              anchorStroke="#0F7A2E"
              anchorFill="#FFFFFF"
              anchorSize={10}
              anchorCornerRadius={5}
              rotateAnchorOffset={26}
              boundBoxFunc={(oldBox, newBox) => {
                if (newBox.width < 20 || newBox.height < 20) return oldBox;
                return newBox;
              }}
            />
          </Layer>
        </Stage>

        {/* Inline Bangla Text Editor Overlay on double-click */}
        {editingElement && (
          <textarea
            autoFocus
            value={editingElement.text}
            onChange={(e) => onUpdateElement(editingElement.id, { text: e.target.value }, false)}
            onBlur={() => {
              onUpdateElement(editingElement.id, { text: editingElement.text }, true);
              setEditingTextId(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                onUpdateElement(editingElement.id, { text: editingElement.text }, true);
                setEditingTextId(null);
              }
            }}
            style={{
              position: 'absolute',
              left: `${editingElement.x * zoom}px`,
              top: `${editingElement.y * zoom}px`,
              width: `${Math.max(120, editingElement.width * zoom)}px`,
              minHeight: `${Math.max(48, editingElement.fontSize * zoom * 1.6)}px`,
              fontSize: `${editingElement.fontSize * zoom}px`,
              fontFamily: `"${editingElement.fontFamily}", "Hind Siliguri", sans-serif`,
              fontWeight: editingElement.fontWeight === 'bold' ? 700 : 400,
              fontStyle: editingElement.fontStyle,
              lineHeight: editingElement.lineHeight || 1.25,
              textAlign: editingElement.align,
              color: editingElement.fill,
              transform: editingElement.rotation ? `rotate(${editingElement.rotation}deg)` : undefined,
              transformOrigin: 'top left',
            }}
            className="z-30 bg-white/90 text-slate-900 border-2 border-[#0F7A2E] rounded-md p-1 outline-none resize shadow-lg"
          />
        )}
      </div>
    );
  }
);

CanvasStage.displayName = 'CanvasStage';
