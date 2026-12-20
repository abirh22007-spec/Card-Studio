import {
  Download,
  ImagePlus,
  Music,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  VolumeX,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { ensureFontsLoaded, toBanglaNumber } from '../utils/bangla';
import { compressImage } from '../utils/image';

type VideoThemeId = 'gold' | 'pink' | 'emerald' | 'sky';
type AspectId = 'square' | 'story';

interface VideoTheme {
  id: VideoThemeId;
  name: string;
  bgTop: string;
  bgBottom: string;
  headlineColor: string;
  nameColor: string;
  bodyColor: string;
  ringColor: string;
  confetti: string[];
  balloonColors: string[];
}

const VIDEO_THEMES: VideoTheme[] = [
  {
    id: 'gold',
    name: 'রয়্যাল গোল্ড কনফেটি',
    bgTop: '#0F172A',
    bgBottom: '#1E293B',
    headlineColor: '#FDE047',
    nameColor: '#FFFFFF',
    bodyColor: '#E2E8F0',
    ringColor: '#F59E0B',
    confetti: ['#FACC15', '#F59E0B', '#FFFFFF', '#FB7185', '#38BDF8'],
    balloonColors: ['#F59E0B', '#EAB308', '#FB7185', '#38BDF8'],
  },
  {
    id: 'pink',
    name: 'পিঙ্ক বেলুন পার্টি',
    bgTop: '#831843',
    bgBottom: '#BE185D',
    headlineColor: '#FEF08A',
    nameColor: '#FFFFFF',
    bodyColor: '#FCE7F3',
    ringColor: '#FDE047',
    confetti: ['#FDE047', '#FBCFE8', '#FFFFFF', '#FB7185', '#34D399'],
    balloonColors: ['#F472B6', '#FDE047', '#FB7185', '#FFFFFF'],
  },
  {
    id: 'emerald',
    name: 'এমারাল্ড ও আম্বার',
    bgTop: '#07291C',
    bgBottom: '#0F6A44',
    headlineColor: '#FACC15',
    nameColor: '#FFFFFF',
    bodyColor: '#D1FAE5',
    ringColor: '#F59E0B',
    confetti: ['#FACC15', '#34D399', '#FFFFFF', '#FDE68A', '#FB923C'],
    balloonColors: ['#F59E0B', '#10B981', '#FDE047', '#34D399'],
  },
  {
    id: 'sky',
    name: 'স্কাই রেইনবো উৎসব',
    bgTop: '#0369A1',
    bgBottom: '#4338CA',
    headlineColor: '#FDE047',
    nameColor: '#FFFFFF',
    bodyColor: '#E0F2FE',
    ringColor: '#38BDF8',
    confetti: ['#FDE047', '#38BDF8', '#FB7185', '#34D399', '#FFFFFF'],
    balloonColors: ['#F43F5E', '#FACC15', '#38BDF8', '#4ADE80'],
  },
];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vr: number;
  colorIdx: number;
  kind: 'confetti' | 'spark';
}

interface Balloon {
  x: number;
  yOffset: number;
  speed: number;
  radius: number;
  sway: number;
  colorIdx: number;
}

function easeOutBack(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function easeOutCubic(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - x, 3);
}

function createParticles(count: number): Particle[] {
  return Array.from({ length: count }, (_, i) => ({
    x: (Math.sin(i * 12.9898) * 43758.5453) % 1,
    y: Math.abs((Math.sin(i * 78.233) * 43758.5453) % 1),
    vx: ((i % 7) - 3) * 0.015,
    vy: 0.14 + (i % 5) * 0.045,
    size: 7 + (i % 8),
    rot: (i * 0.7) % (Math.PI * 2),
    vr: (i % 2 === 0 ? 1 : -1) * (1.2 + (i % 4) * 0.4),
    colorIdx: i % 5,
    kind: (i % 4 === 0 ? 'spark' : 'confetti') as Particle['kind'],
  })).map((p) => ({ ...p, x: Math.abs(p.x) }));
}

function createBalloons(count: number): Balloon[] {
  return Array.from({ length: count }, (_, i) => ({
    x: 0.08 + ((i * 0.13) % 0.86),
    yOffset: (i * 0.17) % 1.2,
    speed: 0.075 + (i % 3) * 0.025,
    radius: 26 + (i % 3) * 8,
    sway: i * 1.4,
    colorIdx: i % 4,
  }));
}

/** Synthesize a gentle Happy Birthday music box chime using Web Audio API */
function scheduleBirthdayMelody(
  ctx: AudioContext,
  destination: AudioNode,
  durationSec: number
): () => void {
  const notes: Array<[number, number]> = [
    [261.63, 0.3], [261.63, 0.25], [293.66, 0.55], [261.63, 0.55], [349.23, 0.55], [329.63, 1.0],
    [261.63, 0.3], [261.63, 0.25], [293.66, 0.55], [261.63, 0.55], [392.0, 0.55], [349.23, 1.0],
    [261.63, 0.3], [261.63, 0.25], [523.25, 0.55], [440.0, 0.55], [349.23, 0.55], [329.63, 0.55], [293.66, 0.9],
    [466.16, 0.3], [466.16, 0.25], [440.0, 0.55], [349.23, 0.55], [392.0, 0.55], [349.23, 1.1],
  ];

  let t = ctx.currentTime + 0.05;
  const endAt = ctx.currentTime + durationSec;
  let idx = 0;
  const oscillators: OscillatorNode[] = [];

  while (t < endAt - 0.1) {
    const [freq, dur] = notes[idx % notes.length];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.14, t + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, Math.min(t + dur, endAt));

    osc.connect(gain);
    gain.connect(destination);
    osc.start(t);
    osc.stop(Math.min(t + dur + 0.02, endAt));
    oscillators.push(osc);

    t += dur + 0.04;
    idx++;
  }

  return () => {
    oscillators.forEach((o) => {
      try {
        o.stop();
      } catch {
        // already stopped
      }
    });
  };
}

export function BirthdayVideoPage() {
  const { showToast } = useApp();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const photoImgRef = useRef<HTMLImageElement | null>(null);
  const particlesRef = useRef<Particle[]>(createParticles(55));
  const balloonsRef = useRef<Balloon[]>(createBalloons(9));

  const [themeId, setThemeId] = useState<VideoThemeId>('gold');
  const [aspect, setAspect] = useState<AspectId>('square');
  const [durationSec, setDurationSec] = useState<6 | 8 | 12>(8);
  const [withMusic, setWithMusic] = useState(true);

  const [headline, setHeadline] = useState('শুভ জন্মদিন!');
  const [recipient, setRecipient] = useState('প্রিয় বন্ধুর নাম');
  const [wishText, setWishText] = useState('আগামীর প্রতিটি দিন হোক আনন্দ,\nসাফল্য ও সুস্বাস্থ্যে ভরপুর।');
  const [sender, setSender] = useState('শুভেচ্ছায়: আপনার নাম');
  const [photoSrc, setPhotoSrc] = useState('');

  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordPercent, setRecordPercent] = useState(0);

  const elapsedRef = useRef(0);
  const lastTsRef = useRef<number | null>(null);
  const theme = VIDEO_THEMES.find((t) => t.id === themeId) || VIDEO_THEMES[0];

  const width = 720;
  const height = aspect === 'story' ? 1280 : 720;

  useEffect(() => {
    void ensureFontsLoaded(['Galada', 'Anek Bangla', 'Hind Siliguri', 'Baloo Da 2']);
  }, []);

  useEffect(() => {
    if (!photoSrc) {
      photoImgRef.current = null;
      return;
    }
    const img = new Image();
    img.onload = () => {
      photoImgRef.current = img;
    };
    img.src = photoSrc;
  }, [photoSrc]);

  const drawFrame = useCallback(
    (ctx: CanvasRenderingContext2D, tSec: number) => {
      const W = width;
      const H = height;
      const isStory = aspect === 'story';

      // Background gradient
      const bg = ctx.createLinearGradient(0, 0, W * 0.4, H);
      bg.addColorStop(0, theme.bgTop);
      bg.addColorStop(1, theme.bgBottom);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Soft pulsing ambient glow
      const glowPulse = 0.16 + Math.sin(tSec * 2.2) * 0.05;
      const centerY = isStory ? H * 0.42 : H * 0.44;
      const radGrad = ctx.createRadialGradient(W / 2, centerY, 40, W / 2, centerY, W * 0.65);
      radGrad.addColorStop(0, `rgba(253, 224, 71, ${glowPulse})`);
      radGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = radGrad;
      ctx.fillRect(0, 0, W, H);

      // Floating balloons behind content
      balloonsRef.current.forEach((b) => {
        const travel = (b.yOffset + tSec * b.speed) % 1.35;
        const bx = b.x * W + Math.sin(tSec * 1.6 + b.sway) * 18;
        const by = H + 90 - travel * (H + 200);
        ctx.save();
        ctx.globalAlpha = 0.72;
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx, by + b.radius);
        ctx.quadraticCurveTo(bx + Math.sin(tSec * 3 + b.sway) * 8, by + b.radius + 32, bx, by + b.radius + 58);
        ctx.stroke();

        ctx.fillStyle = theme.balloonColors[b.colorIdx % theme.balloonColors.length];
        ctx.beginPath();
        ctx.ellipse(bx, by, b.radius * 0.86, b.radius, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.beginPath();
        ctx.ellipse(bx - b.radius * 0.28, by - b.radius * 0.3, b.radius * 0.16, b.radius * 0.28, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Decorative double frame border
      ctx.save();
      ctx.strokeStyle = theme.ringColor;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 4;
      ctx.strokeRect(22, 22, W - 44, H - 44);
      ctx.restore();

      // Animated headline (enters 0.15s – 1.0s)
      const headAlpha = Math.min(1, Math.max(0, (tSec - 0.1) / 0.55));
      const headScale = easeOutBack(Math.max(0, (tSec - 0.1) / 0.75));
      const headY = isStory ? 175 : 108;
      ctx.save();
      ctx.globalAlpha = headAlpha;
      ctx.translate(W / 2, headY);
      ctx.scale(headScale || 0.01, headScale || 0.01);
      ctx.font = `700 ${isStory ? 76 : 64}px "Galada", "Anek Bangla", sans-serif`;
      ctx.fillStyle = theme.headlineColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 16;
      ctx.fillText(headline, 0, 0, W - 80);
      ctx.restore();

      // Animated photo / cake emblem circle (enters 0.5s – 1.4s)
      const photoScale = easeOutBack(Math.max(0, (tSec - 0.4) / 0.8));
      const circleR = isStory ? 168 : 126;
      const circleY = isStory ? 470 : 300;
      ctx.save();
      ctx.translate(W / 2, circleY);
      ctx.scale(photoScale || 0.01, photoScale || 0.01);

      // Rotating dashed golden aura ring
      ctx.save();
      ctx.rotate(tSec * 0.45);
      ctx.strokeStyle = theme.ringColor;
      ctx.lineWidth = 5;
      ctx.setLineDash([16, 12]);
      ctx.beginPath();
      ctx.arc(0, 0, circleR + 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Solid inner ring
      ctx.beginPath();
      ctx.arc(0, 0, circleR + 5, 0, Math.PI * 2);
      ctx.fillStyle = theme.ringColor;
      ctx.fill();

      // Photo or animated birthday cake
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, circleR, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-circleR, -circleR, circleR * 2, circleR * 2);

      const pImg = photoImgRef.current;
      if (pImg) {
        const ratio = Math.max((circleR * 2) / pImg.width, (circleR * 2) / pImg.height);
        const dw = pImg.width * ratio;
        const dh = pImg.height * ratio;
        ctx.drawImage(pImg, -dw / 2, -dh / 2, dw, dh);
      } else {
        // Draw festive animated cake inside frame
        ctx.fillStyle = theme.bgBottom;
        ctx.fillRect(-circleR, -circleR, circleR * 2, circleR * 2);

        const flicker = Math.sin(tSec * 16) * 2.5;
        // Cake base
        ctx.fillStyle = '#EC4899';
        ctx.fillRect(-66, 2, 132, 62);
        ctx.fillStyle = '#FDF2F8';
        ctx.fillRect(-66, 2, 132, 14);
        ctx.fillStyle = '#F472B6';
        ctx.fillRect(-48, -34, 96, 38);
        // Candles
        [-24, 0, 24].forEach((cx, i) => {
          ctx.fillStyle = ['#FACC15', '#38BDF8', '#34D399'][i];
          ctx.fillRect(cx - 5, -68, 10, 34);
          // Flame
          ctx.fillStyle = '#FDE047';
          ctx.beginPath();
          ctx.ellipse(cx + (i === 1 ? flicker * 0.4 : -flicker * 0.3), -80, 6, 11 + Math.sin(tSec * 14 + i) * 2, 0, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      ctx.restore();
      ctx.restore();

      // Recipient name (enters 1.0s – 1.8s)
      const nameP = easeOutCubic(Math.max(0, (tSec - 0.95) / 0.7));
      const nameY = isStory ? 745 : 490;
      ctx.save();
      ctx.globalAlpha = nameP;
      ctx.translate(W / 2, nameY + (1 - nameP) * 28);
      ctx.font = `800 ${isStory ? 54 : 44}px "Anek Bangla", "Hind Siliguri", sans-serif`;
      ctx.fillStyle = theme.nameColor;
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0,0,0,0.3)';
      ctx.shadowBlur = 10;
      ctx.fillText(recipient, 0, 0, W - 80);
      ctx.restore();

      // Wish text (enters 1.5s – 2.3s)
      const msgP = easeOutCubic(Math.max(0, (tSec - 1.45) / 0.75));
      const msgStartY = isStory ? 840 : 548;
      ctx.save();
      ctx.globalAlpha = msgP;
      ctx.font = `600 ${isStory ? 34 : 27}px "Hind Siliguri", sans-serif`;
      ctx.fillStyle = theme.bodyColor;
      ctx.textAlign = 'center';
      wishText.split('\n').forEach((line, idx) => {
        ctx.fillText(line, W / 2, msgStartY + idx * (isStory ? 50 : 38) + (1 - msgP) * 18, W - 90);
      });
      ctx.restore();

      // Sender badge (enters 2.1s – 2.8s)
      const sendP = easeOutCubic(Math.max(0, (tSec - 2.05) / 0.7));
      const sendY = isStory ? 1085 : 646;
      ctx.save();
      ctx.globalAlpha = sendP;
      ctx.fillStyle = theme.ringColor;
      const pillW = Math.min(W - 120, Math.max(260, ctx.measureText(sender).width + 90));
      ctx.beginPath();
      ctx.roundRect(W / 2 - pillW / 2, sendY - 26, pillW, 52, 26);
      ctx.fill();
      ctx.font = `700 ${isStory ? 26 : 22}px "Hind Siliguri", sans-serif`;
      ctx.fillStyle = '#0F172A';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sender, W / 2, sendY, pillW - 30);
      ctx.restore();

      // Falling confetti & sparkles on top
      particlesRef.current.forEach((p) => {
        const px = ((p.x + p.vx * tSec) % 1 + 1) % 1;
        const py = (p.y + p.vy * tSec) % 1.1;
        ctx.save();
        ctx.translate(px * W, py * H - 20);
        ctx.rotate(p.rot + p.vr * tSec);
        ctx.fillStyle = theme.confetti[p.colorIdx % theme.confetti.length];
        if (p.kind === 'spark') {
          ctx.globalAlpha = 0.65 + Math.sin(tSec * 8 + p.rot) * 0.35;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.52);
        }
        ctx.restore();
      });

      // Subtle watermark at bottom right
      ctx.save();
      ctx.font = '600 16px "Hind Siliguri", sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.textAlign = 'right';
      ctx.fillText('কার্ড স্টুডিও বিডি', W - 34, H - 30);
      ctx.restore();
    },
    [aspect, headline, height, recipient, sender, theme, width, wishText]
  );

  // Live animation loop
  useEffect(() => {
    let rafId = 0;
    const loop = (ts: number) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          if (lastTsRef.current !== null && isPlaying && !isRecording) {
            const dt = (ts - lastTsRef.current) / 1000;
            elapsedRef.current = (elapsedRef.current + dt) % durationSec;
            setProgress(elapsedRef.current / durationSec);
          }
          lastTsRef.current = ts;
          if (!isRecording) drawFrame(ctx, elapsedRef.current);
        }
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [drawFrame, durationSec, isPlaying, isRecording]);

  const handlePhotoUpload = async (file: File) => {
    try {
      const res = await compressImage(file, 800, 0.9);
      setPhotoSrc(res.src);
      showToast('ছবি ভিডিও ফ্রেমে যুক্ত হয়েছে!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'ছবি আপলোড করা যায়নি', 'error');
    }
  };

  /** Record animated canvas into a downloadable video (MP4/WebM) with optional birthday chime audio */
  const handleRecordAndDownload = async () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === 'undefined') {
      showToast('আপনার ব্রাউজারে সরাসরি ভিডিও রেকর্ডিং সমর্থিত নয়।', 'error');
      return;
    }

    await ensureFontsLoaded(['Galada', 'Anek Bangla', 'Hind Siliguri', 'Baloo Da 2']);
    setIsRecording(true);
    setRecordPercent(0);

    const stream = canvas.captureStream(30);
    let audioCtx: AudioContext | null = null;
    let stopMelody: (() => void) | null = null;

    if (withMusic && typeof AudioContext !== 'undefined') {
      try {
        audioCtx = new AudioContext();
        if (audioCtx.state === 'suspended') await audioCtx.resume();
        const dest = audioCtx.createMediaStreamDestination();
        stopMelody = scheduleBirthdayMelody(audioCtx, dest, durationSec);
        dest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
      } catch {
        // Record silently if browser blocks audio context
      }
    }

    const candidates = [
      'video/mp4;codecs=avc1,mp4a.40.2',
      'video/mp4',
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
    ];
    const mimeType = candidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
    const isMp4 = mimeType.includes('mp4');

    const chunks: BlobPart[] = [];
    const recorder = new MediaRecorder(
      stream,
      mimeType ? { mimeType, videoBitsPerSecond: 3_500_000 } : undefined
    );

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    const donePromise = new Promise<void>((resolve) => {
      recorder.onstop = () => resolve();
    });

    recorder.start(150);
    const ctx = canvas.getContext('2d')!;
    const startTs = performance.now();

    await new Promise<void>((resolve) => {
      const step = (nowTs: number) => {
        const tSec = (nowTs - startTs) / 1000;
        drawFrame(ctx, Math.min(tSec, durationSec));
        setRecordPercent(Math.min(99, Math.round((tSec / durationSec) * 100)));
        if (tSec >= durationSec) {
          resolve();
        } else {
          requestAnimationFrame(step);
        }
      };
      requestAnimationFrame(step);
    });

    recorder.stop();
    await donePromise;
    if (stopMelody) stopMelody();
    if (audioCtx) void audioCtx.close().catch(() => {});
    stream.getTracks().forEach((tr) => tr.stop());

    const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeName = recipient.trim().replace(/\s+/g, '-') || 'birthday-wish';
    a.download = `${safeName}.${isMp4 ? 'mp4' : 'webm'}`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 5000);

    setRecordPercent(100);
    setIsRecording(false);
    elapsedRef.current = 0;
    showToast(
      `জন্মদিনের ভিডিও (${isMp4 ? 'MP4' : 'WebM'}) ডাউনলোড হয়েছে!`,
      'success'
    );
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 md:px-6 py-8 md:py-10 min-h-[75vh] animate-fade-up">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-[#831843] via-[#9D174D] to-[#0A3F2B] text-white p-6 md:p-9 mb-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-lg">
        <div className="space-y-2.5 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold">
            <Sparkles className="w-3.5 h-3.5" />
            নতুন · অ্যানিমেটেড ভিডিও উইশ
          </span>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold leading-snug">
            জন্মদিনের উইশ ভিডিও মেকার
          </h1>
          <p className="text-pink-100 text-sm md:text-base leading-relaxed">
            কনফেটি, ভাসমান বেলুন, প্রিয়জনের ছবি ও মিউজিকসহ অ্যানিমেটেড জন্মদিনের শুভেচ্ছা ভিডিও তৈরি
            করুন এবং সরাসরি ডাউনলোড করে ফেসবুক, রিলস বা হোয়াটসঅ্যাপে পাঠান।
          </p>
        </div>

        <button
          type="button"
          disabled={isRecording}
          onClick={() => void handleRecordAndDownload()}
          className="tap-pop inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-amber-400 text-slate-950 font-extrabold text-sm sm:text-base hover:bg-amber-300 shadow-lg shrink-0 disabled:opacity-70"
        >
          <Download className="w-5 h-5" />
          {isRecording
            ? `ভিডিও তৈরি হচ্ছে... ${toBanglaNumber(recordPercent)}%`
            : 'ভিডিও ডাউনলোড করুন'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Controls */}
        <div className="lg:col-span-6 space-y-5">
          {/* Theme Picker */}
          <div className="bg-white dark:bg-[#101C16] rounded-3xl p-5 md:p-6 border border-slate-200 dark:border-emerald-950 space-y-4">
            <h2 className="text-lg font-extrabold text-[#0F172A] dark:text-white">
              ভিডিও থিম নির্বাচন
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {VIDEO_THEMES.map((t) => {
                const active = t.id === themeId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    disabled={isRecording}
                    onClick={() => {
                      setThemeId(t.id);
                      elapsedRef.current = 0;
                    }}
                    className={`tap-pop text-left rounded-2xl p-3 border transition-all ${
                      active
                        ? 'border-[#DB2777] ring-2 ring-[#DB2777]/25 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 hover:border-[#DB2777]/50'
                    }`}
                  >
                    <div
                      className="h-10 rounded-xl mb-2 flex items-center justify-between px-3"
                      style={{ background: `linear-gradient(135deg, ${t.bgTop}, ${t.bgBottom})` }}
                    >
                      <span className="w-9 h-2 rounded-full" style={{ backgroundColor: t.headlineColor }} />
                      <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: t.ringColor }} />
                    </div>
                    <p className="text-xs font-extrabold text-[#0F172A] dark:text-white truncate">
                      {t.name}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Text & Photo Inputs */}
          <div className="bg-white dark:bg-[#101C16] rounded-3xl p-5 md:p-6 border border-slate-200 dark:border-emerald-950 space-y-4">
            <h2 className="text-lg font-extrabold text-[#0F172A] dark:text-white">
              উইশ বার্তা ও ছবি
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  শিরোনাম
                </label>
                <input
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  যাকে উইশ করবেন (নাম)
                </label>
                <input
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-bold"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  শুভেচ্ছা বার্তা
                </label>
                <textarea
                  rows={2}
                  value={wishText}
                  onChange={(e) => setWishText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  প্রেরকের নাম
                </label>
                <input
                  value={sender}
                  onChange={(e) => setSender(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                disabled={isRecording}
                onClick={() => fileRef.current?.click()}
                className="tap-pop inline-flex items-center gap-2 px-4 py-2.5 rounded-xl brand-gradient text-white text-xs font-bold"
              >
                <ImagePlus className="w-4 h-4" />
                {photoSrc ? 'ছবি পরিবর্তন করুন' : 'প্রিয়জনের ছবি আপলোড করুন'}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handlePhotoUpload(f);
                  e.target.value = '';
                }}
              />
              {photoSrc && (
                <button
                  type="button"
                  onClick={() => setPhotoSrc('')}
                  className="tap-pop inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50"
                >
                  <X className="w-4 h-4" />
                  ছবি সরান
                </button>
              )}
            </div>
          </div>

          {/* Aspect, Duration & Music */}
          <div className="bg-white dark:bg-[#101C16] rounded-3xl p-5 md:p-6 border border-slate-200 dark:border-emerald-950 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">
                  ভিডিওর সাইজ
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={isRecording}
                    onClick={() => setAspect('square')}
                    className={`tap-pop py-2 rounded-xl text-xs font-bold border ${
                      aspect === 'square'
                        ? 'bg-[#0A3F2B] text-white border-[#0A3F2B]'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    স্কয়ার (১:১)
                  </button>
                  <button
                    type="button"
                    disabled={isRecording}
                    onClick={() => setAspect('story')}
                    className={`tap-pop py-2 rounded-xl text-xs font-bold border ${
                      aspect === 'story'
                        ? 'bg-[#0A3F2B] text-white border-[#0A3F2B]'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    রিলস / স্টোরি (৯:১৬)
                  </button>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">
                  ভিডিওর দৈর্ঘ্য
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {([6, 8, 12] as const).map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      disabled={isRecording}
                      onClick={() => {
                        setDurationSec(sec);
                        elapsedRef.current = 0;
                      }}
                      className={`tap-pop py-2 rounded-xl text-xs font-bold border ${
                        durationSec === sec
                          ? 'bg-[#0A3F2B] text-white border-[#0A3F2B]'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {toBanglaNumber(sec)} সে.
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={isRecording}
              onClick={() => setWithMusic((prev) => !prev)}
              className={`tap-pop w-full py-2.5 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 ${
                withMusic
                  ? 'bg-emerald-50 dark:bg-emerald-950/70 border-[#0F6A44] text-[#0A3F2B] dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-500'
              }`}
            >
              {withMusic ? <Music className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              {withMusic
                ? 'মিউজিক চালু আছে (ভিডিওতে জন্মদিনের সুর যোগ হবে)'
                : 'মিউজিক বন্ধ আছে (সাইলেন্ট ভিডিও)'}
            </button>
          </div>
        </div>

        {/* Right Live Video Canvas Preview */}
        <div className="lg:col-span-6 lg:sticky lg:top-[92px] flex flex-col items-center gap-4">
          <div
            className={`relative rounded-3xl overflow-hidden shadow-2xl ring-4 ring-white/80 dark:ring-emerald-950 bg-slate-950 ${
              aspect === 'story' ? 'w-full max-w-[330px]' : 'w-full max-w-[500px]'
            }`}
          >
            <canvas
              ref={canvasRef}
              width={width}
              height={height}
              className="w-full h-auto block"
            />
            {isRecording && (
              <div className="absolute inset-x-4 bottom-4 bg-slate-950/85 backdrop-blur-md rounded-2xl p-3 text-white space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <span>ভিডিও রেকর্ড হচ্ছে...</span>
                  <span>{toBanglaNumber(recordPercent)}%</span>
                </div>
                <div className="h-2 rounded-full bg-white/20 overflow-hidden">
                  <div
                    className="h-full bg-amber-400 transition-all duration-150"
                    style={{ width: `${recordPercent}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Playback Controls */}
          <div className="w-full max-w-[500px] bg-white dark:bg-[#101C16] rounded-2xl p-3.5 border border-slate-200 dark:border-emerald-950 flex items-center gap-3">
            <button
              type="button"
              disabled={isRecording}
              onClick={() => setIsPlaying((p) => !p)}
              className="tap-pop w-10 h-10 rounded-xl brand-gradient text-white flex items-center justify-center shrink-0"
              aria-label={isPlaying ? 'বিরতি' : 'চালু করুন'}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              type="button"
              disabled={isRecording}
              onClick={() => {
                elapsedRef.current = 0;
                setProgress(0);
                setIsPlaying(true);
              }}
              className="tap-pop w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0"
              aria-label="শুরু থেকে দেখুন"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <div className="flex-1 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-[#0F6A44] rounded-full"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
              {toBanglaNumber(durationSec)} সে.
            </span>
          </div>

          <button
            type="button"
            disabled={isRecording}
            onClick={() => void handleRecordAndDownload()}
            className="tap-pop w-full max-w-[500px] py-3.5 rounded-xl bg-gradient-to-r from-[#DB2777] to-[#9333EA] text-white font-extrabold text-sm shadow-lg hover:brightness-110 flex items-center justify-center gap-2 disabled:opacity-70"
          >
            <Download className="w-4 h-4" />
            {isRecording
              ? `ভিডিও তৈরি হচ্ছে... ${toBanglaNumber(recordPercent)}%`
              : 'অ্যানিমেটেড ভিডিও ডাউনলোড করুন'}
          </button>
        </div>
      </div>
    </div>
  );
}
