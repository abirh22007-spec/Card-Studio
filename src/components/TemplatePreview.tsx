import { CanvasBackground, CanvasElement, CanvasSize } from '../types/design';

interface TemplatePreviewProps {
  size: CanvasSize;
  background: CanvasBackground;
  elements: CanvasElement[];
  className?: string;
  idPrefix?: string;
}

function getLinearCoords(angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  const x1 = 50 - Math.cos(rad) * 50;
  const y1 = 50 - Math.sin(rad) * 50;
  const x2 = 50 + Math.cos(rad) * 50;
  const y2 = 50 + Math.sin(rad) * 50;
  return { x1: `${x1}%`, y1: `${y1}%`, x2: `${x2}%`, y2: `${y2}%` };
}

/**
 * Crisp zero-dependency SVG preview renderer for any template or saved design.
 * Guarantees instant loading and razor-sharp Bangla previews across grids & hero collage.
 */
export function TemplatePreview({
  size,
  background,
  elements,
  className = '',
  idPrefix = 'tp',
}: TemplatePreviewProps) {
  const gradId = `${idPrefix}_bg_grad`;
  const coords = getLinearCoords(background.gradientAngle || 135);

  return (
    <svg
      viewBox={`0 0 ${size.width} ${size.height}`}
      className={`w-full h-full block ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="টেমপ্লেট প্রিভিউ"
    >
      <defs>
        <linearGradient id={gradId} {...coords}>
          <stop offset="0%" stopColor={background.gradientFrom || background.color} />
          <stop offset="100%" stopColor={background.gradientTo || background.color} />
        </linearGradient>
        {elements
          .filter((el) => el.type === 'image')
          .map((el) => {
            const clipId = `${idPrefix}_clip_${el.id}`;
            if (el.frameShape === 'circle') {
              return (
                <clipPath key={clipId} id={clipId}>
                  <ellipse
                    cx={el.x + el.width / 2}
                    cy={el.y + el.height / 2}
                    rx={el.width / 2}
                    ry={el.height / 2}
                  />
                </clipPath>
              );
            }
            if (el.frameShape === 'arch') {
              const r = el.width / 2;
              const pathD = `M ${el.x} ${el.y + el.height} L ${el.x} ${el.y + r * 0.72} Q ${el.x} ${el.y} ${el.x + r} ${el.y} Q ${el.x + el.width} ${el.y} ${el.x + el.width} ${el.y + r * 0.72} L ${el.x + el.width} ${el.y + el.height} Z`;
              return (
                <clipPath key={clipId} id={clipId}>
                  <path d={pathD} />
                </clipPath>
              );
            }
            return (
              <clipPath key={clipId} id={clipId}>
                <rect
                  x={el.x}
                  y={el.y}
                  width={el.width}
                  height={el.height}
                  rx={el.frameShape === 'rounded' ? el.cornerRadius || 24 : 0}
                />
              </clipPath>
            );
          })}
      </defs>

      {/* Background */}
      <rect
        x={0}
        y={0}
        width={size.width}
        height={size.height}
        fill={background.type === 'gradient' ? `url(#${gradId})` : background.color}
      />
      {background.type === 'image' && background.imageSrc && (
        <image
          href={background.imageSrc}
          x={0}
          y={0}
          width={size.width}
          height={size.height}
          preserveAspectRatio="xMidYMid slice"
          opacity={background.imageOpacity ?? 1}
        />
      )}

      {/* Elements */}
      {elements
        .filter((el) => el.visible)
        .map((el) => {
          const cx = el.x + el.width / 2;
          const cy = el.y + el.height / 2;
          const transform = el.rotation ? `rotate(${el.rotation} ${cx} ${cy})` : undefined;

          if (el.type === 'shape') {
            if (el.shape === 'circle' || el.shape === 'ellipse') {
              return (
                <ellipse
                  key={el.id}
                  cx={cx}
                  cy={cy}
                  rx={el.width / 2}
                  ry={el.height / 2}
                  fill={el.fill}
                  stroke={el.stroke}
                  strokeWidth={el.strokeWidth}
                  opacity={el.opacity}
                  transform={transform}
                />
              );
            }
            return (
              <rect
                key={el.id}
                x={el.x}
                y={el.y}
                width={el.width}
                height={el.height}
                rx={
                  el.shape === 'rounded-rect' || el.shape === 'border-frame'
                    ? el.cornerRadius || 18
                    : 0
                }
                fill={el.fill}
                stroke={el.stroke}
                strokeWidth={el.strokeWidth}
                opacity={el.opacity}
                transform={transform}
              />
            );
          }

          if (el.type === 'image') {
            const clipId = `${idPrefix}_clip_${el.id}`;
            const archPath = `M ${el.x} ${el.y + el.height} L ${el.x} ${el.y + (el.width / 2) * 0.72} Q ${el.x} ${el.y} ${el.x + el.width / 2} ${el.y} Q ${el.x + el.width} ${el.y} ${el.x + el.width} ${el.y + (el.width / 2) * 0.72} L ${el.x + el.width} ${el.y + el.height} Z`;

            return (
              <g key={el.id} opacity={el.opacity} transform={transform}>
                <g clipPath={`url(#${clipId})`}>
                  <rect x={el.x} y={el.y} width={el.width} height={el.height} fill="#EEF2F6" />
                  {el.src ? (
                    <image
                      href={el.src}
                      x={el.x}
                      y={el.y}
                      width={el.width}
                      height={el.height}
                      preserveAspectRatio="xMidYMid slice"
                    />
                  ) : (
                    <>
                      <circle cx={cx} cy={el.y + el.height * 0.36} r={Math.min(el.width, el.height) * 0.14} fill="#CBD5E1" />
                      <path
                        d={`M ${cx - el.width * 0.25} ${el.y + el.height * 0.85} Q ${cx} ${el.y + el.height * 0.48} ${cx + el.width * 0.25} ${el.y + el.height * 0.85}`}
                        fill="#CBD5E1"
                      />
                    </>
                  )}
                </g>
                {el.strokeWidth && el.strokeWidth > 0 && el.stroke && el.frameShape === 'circle' && (
                  <ellipse
                    cx={cx}
                    cy={cy}
                    rx={el.width / 2}
                    ry={el.height / 2}
                    fill="none"
                    stroke={el.stroke}
                    strokeWidth={el.strokeWidth}
                  />
                )}
                {el.strokeWidth && el.strokeWidth > 0 && el.stroke && el.frameShape === 'arch' && (
                  <path
                    d={archPath}
                    fill="none"
                    stroke={el.stroke}
                    strokeWidth={el.strokeWidth}
                  />
                )}
                {el.strokeWidth &&
                  el.strokeWidth > 0 &&
                  el.stroke &&
                  (el.frameShape === 'rect' || el.frameShape === 'rounded') && (
                    <rect
                      x={el.x}
                      y={el.y}
                      width={el.width}
                      height={el.height}
                      rx={el.frameShape === 'rounded' ? el.cornerRadius || 24 : 0}
                      fill="none"
                      stroke={el.stroke}
                      strokeWidth={el.strokeWidth}
                    />
                  )}
              </g>
            );
          }

          if (el.type === 'sticker') {
            return (
              <image
                key={el.id}
                href={el.svgDataUrl}
                x={el.x}
                y={el.y}
                width={el.width}
                height={el.height}
                opacity={el.opacity}
                transform={transform}
                preserveAspectRatio="xMidYMid meet"
              />
            );
          }

          if (el.type === 'text') {
            const lines = el.text.split('\n');
            const textAnchor =
              el.align === 'center' ? 'middle' : el.align === 'right' ? 'end' : 'start';
            const tx =
              el.align === 'center'
                ? el.x + el.width / 2
                : el.align === 'right'
                  ? el.x + el.width
                  : el.x;
            const lineStep = el.fontSize * (el.lineHeight || 1.25);

            return (
              <text
                key={el.id}
                x={tx}
                y={el.y + el.fontSize * 0.9}
                textAnchor={textAnchor}
                fill={el.fill}
                fontFamily={`"${el.fontFamily}", "Hind Siliguri", sans-serif`}
                fontSize={el.fontSize}
                fontWeight={el.fontWeight === 'bold' ? 700 : 400}
                fontStyle={el.fontStyle}
                opacity={el.opacity}
                stroke={el.strokeWidth ? el.stroke : undefined}
                strokeWidth={el.strokeWidth ? el.strokeWidth : undefined}
                paintOrder="stroke"
                transform={transform}
              >
                {lines.map((line, i) => (
                  <tspan key={i} x={tx} dy={i === 0 ? 0 : lineStep}>
                    {line}
                  </tspan>
                ))}
              </text>
            );
          }

          if (el.type === 'qrcode') {
            return (
              <g key={el.id} transform={transform} opacity={el.opacity}>
                <rect x={el.x} y={el.y} width={el.width} height={el.height} fill={el.bgColor} rx={8} />
                <rect
                  x={el.x + el.width * 0.14}
                  y={el.y + el.height * 0.14}
                  width={el.width * 0.72}
                  height={el.height * 0.72}
                  fill="none"
                  stroke={el.fgColor}
                  strokeWidth={6}
                  strokeDasharray="12 8"
                />
              </g>
            );
          }

          return null;
        })}
    </svg>
  );
}
