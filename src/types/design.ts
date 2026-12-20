export type CategoryId =
  | 'all'
  | 'birthday'
  | 'anniversary'
  | 'thankyou'
  | 'islamic'
  | 'festival'
  | 'election'
  | 'political'
  | 'news'
  | 'poster'
  | 'routine'
  | 'weather'
  | 'quiz'
  | 'factcheck'
  | 'birthday-video'
  | 'misc';

export type FrameShape = 'rect' | 'rounded' | 'circle' | 'arch';

export type CanvasElementType = 'text' | 'image' | 'shape' | 'sticker' | 'qrcode';

export interface BaseElement {
  id: string;
  type: CanvasElementType;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  visible: boolean;
  locked: boolean;
  flipX?: boolean;
  flipY?: boolean;
}

export interface TextElement extends BaseElement {
  type: 'text';
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: 'normal' | 'bold';
  fontStyle: 'normal' | 'italic';
  textDecoration: 'none' | 'underline';
  fill: string;
  align: 'left' | 'center' | 'right';
  letterSpacing: number;
  lineHeight: number;
  stroke?: string;
  strokeWidth?: number;
  shadowColor?: string;
  shadowBlur?: number;
  shadowOffsetX?: number;
  shadowOffsetY?: number;
  curved?: boolean;
  curveRadius?: number;
}

export interface ImageElement extends BaseElement {
  type: 'image';
  src: string;
  frameShape: FrameShape;
  cornerRadius: number;
  stroke?: string;
  strokeWidth?: number;
  imageZoom: number;
  offsetXPercent: number;
  offsetYPercent: number;
  brightness: number; // -1 to 1
  contrast: number; // -100 to 100
  blur: number; // 0 to 20
  grayscale: boolean;
  isPlaceholderFrame?: boolean;
}

export type ShapeKind =
  | 'rect'
  | 'rounded-rect'
  | 'circle'
  | 'ellipse'
  | 'triangle'
  | 'star'
  | 'diamond'
  | 'line'
  | 'arch'
  | 'border-frame';

export interface ShapeElement extends BaseElement {
  type: 'shape';
  shape: ShapeKind;
  fill: string;
  stroke: string;
  strokeWidth: number;
  cornerRadius?: number;
  gradientFrom?: string;
  gradientTo?: string;
  gradientAngle?: number;
  numPoints?: number;
}

export interface StickerElement extends BaseElement {
  type: 'sticker';
  stickerId: string;
  svgDataUrl: string;
}

export interface QrCodeElement extends BaseElement {
  type: 'qrcode';
  value: string;
  fgColor: string;
  bgColor: string;
}

export type CanvasElement =
  | TextElement
  | ImageElement
  | ShapeElement
  | StickerElement
  | QrCodeElement;

export interface CanvasBackground {
  type: 'color' | 'gradient' | 'image';
  color: string;
  gradientFrom: string;
  gradientTo: string;
  gradientAngle: number; // degrees
  imageSrc?: string;
  imageOpacity?: number;
}

export interface CanvasSize {
  width: number;
  height: number;
  presetId?: string;
}

export interface DesignDocument {
  id: string;
  title: string;
  category: CategoryId;
  size: CanvasSize;
  background: CanvasBackground;
  elements: CanvasElement[];
  createdAt: number;
  updatedAt: number;
  thumbnailDataUrl?: string;
  templateId?: string;
}

export interface TemplateDef {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<CategoryId, 'all'>;
  creatorId: string;
  creatorName: string;
  likes: number;
  uses: number;
  isPopular?: boolean;
  isNew?: boolean;
  createdAt: number;
  size: CanvasSize;
  background: CanvasBackground;
  elements: CanvasElement[];
  hasPhotoFrame?: boolean;
  previewBadge?: string;
}

export interface CanvasPreset {
  id: string;
  label: string;
  width: number;
  height: number;
  group: 'social' | 'print' | 'video';
}

export interface FontOption {
  id: string;
  name: string;
  family: string;
  sample: string;
  category: 'bangla' | 'display' | 'english';
  isCustom?: boolean;
}

export interface UploadedAsset {
  id: string;
  name: string;
  src: string;
  width: number;
  height: number;
  createdAt: number;
  kind: 'photo' | 'logo';
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export interface MockUser {
  id: string;
  name: string;
  email: string;
  avatarInitials: string;
  provider: 'email' | 'google';
}

/**
 * Firebase-ready repository interface so localStorage/IndexedDB
 * can be swapped with Firestore + Cloud Storage seamlessly later.
 */
export interface DesignRepository {
  listProjects(): Promise<DesignDocument[]>;
  getProject(id: string): Promise<DesignDocument | null>;
  saveProject(doc: DesignDocument): Promise<DesignDocument>;
  deleteProject(id: string): Promise<void>;
}
