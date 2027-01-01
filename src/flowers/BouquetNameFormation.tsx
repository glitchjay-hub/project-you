import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { BouquetNameStyle } from '../types';

interface BouquetNameFormationProps {
  name: string;
  style: BouquetNameStyle;
  color: string;
  active: boolean;
  compact?: boolean;
  className?: string;
}

interface NamePoint {
  tx: number;
  ty: number;
  sx: number;
  sy: number;
  glyph: string;
  phase: number;
  size: number;
}

const ASCII_GLYPHS = ['.', ':', '*', '+', '#', '@', '0', '1', '♡'];

function sampleNamePoints(text: string, width: number, height: number, step: number): NamePoint[] {
  const off = document.createElement('canvas');
  off.width = width;
  off.height = height;
  const ctx = off.getContext('2d');
  if (!ctx) return [];

  const fontSize = Math.min(compactFont(width, text.length), height * 0.62);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${fontSize}px "Caveat", "Playfair Display", cursive`;
  ctx.fillText(text, width / 2, height / 2);

  const img = ctx.getImageData(0, 0, width, height).data;
  const pts: NamePoint[] = [];
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const alpha = img[(y * width + x) * 4 + 3];
      if (alpha > 130) {
        pts.push({
          tx: x,
          ty: y,
          sx: Math.random() * width,
          sy: Math.random() * height + height * 0.4,
          glyph: ASCII_GLYPHS[pts.length % ASCII_GLYPHS.length],
          phase: Math.random() * Math.PI * 2,
          size: step * 1.15,
        });
      }
    }
  }
  return pts;
}

function compactFont(width: number, len: number): number {
  const safeLen = Math.max(4, len);
  return Math.max(28, Math.min(92, (width * 0.86) / (safeLen * 0.56)));
}

/**
 * Renders the recipient's name above the bouquet in any of 7 romantic animation styles.
 */
export function BouquetNameFormation({
  name,
  style,
  color,
  active,
  compact = false,
  className = '',
}: BouquetNameFormationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const displayName = name.trim() || 'For You';

  const useCanvas =
    style === 'ascii-particles' ||
    style === 'rose-petals' ||
    style === 'star-constellation' ||
    style === 'butterflies' ||
    style === 'flower-letters';

  useEffect(() => {
    if (!useCanvas || !active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = compact ? 340 : Math.min(680, window.innerWidth - 24);
    const height = compact ? 96 : 150;
    canvas.width = width;
    canvas.height = height;

    const step =
      style === 'ascii-particles'
        ? compact
          ? 5
          : 7
        : style === 'butterflies'
        ? compact
          ? 12
          : 16
        : style === 'star-constellation'
        ? compact
          ? 10
          : 14
        : compact
        ? 8
        : 10;

    const pts = sampleNamePoints(displayName, width, height, step);
    const start = performance.now();
    let raf = 0;

    const draw = (now: number) => {
      const elapsed = (now - start) / 1000;
      const progress = Math.min(1, elapsed / 2.2);
      const ease = 1 - Math.pow(1 - progress, 3);

      ctx.clearRect(0, 0, width, height);

      // Subtle constellation lines
      if (style === 'star-constellation') {
        ctx.strokeStyle = color;
        ctx.lineWidth = 0.8;
        ctx.globalAlpha = ease * 0.42;
        for (let i = 1; i < pts.length; i += 2) {
          const a = pts[i - 1];
          const b = pts[i];
          const dist = Math.hypot(a.tx - b.tx, a.ty - b.ty);
          if (dist < step * 3.2) {
            ctx.beginPath();
            ctx.moveTo(a.sx + (a.tx - a.sx) * ease, a.sy + (a.ty - a.sy) * ease);
            ctx.lineTo(b.sx + (b.tx - b.sx) * ease, b.sy + (b.ty - b.sy) * ease);
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const driftX = Math.sin(elapsed * 1.4 + p.phase) * (style === 'butterflies' ? 2.4 : 0.7);
        const driftY = Math.cos(elapsed * 1.6 + p.phase) * (style === 'butterflies' ? 2.0 : 0.7);
        const x = p.sx + (p.tx - p.sx) * ease + driftX;
        const y = p.sy + (p.ty - p.sy) * ease + driftY;
        const twinkle = 0.65 + 0.35 * Math.sin(elapsed * 3.2 + p.phase);

        ctx.globalAlpha = Math.min(1, ease * twinkle + 0.15);
        ctx.fillStyle = color;

        if (style === 'ascii-particles') {
          ctx.font = `700 ${compact ? 7 : 9}px "JetBrains Mono", monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.shadowColor = color;
          ctx.shadowBlur = 8;
          ctx.fillText(p.glyph, x, y);
        } else if (style === 'rose-petals') {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(Math.sin(elapsed + p.phase) * 0.8 + p.phase);
          ctx.fillStyle = i % 3 === 0 ? '#fff0f5' : color;
          ctx.beginPath();
          ctx.ellipse(0, 0, compact ? 3.5 : 4.8, compact ? 1.8 : 2.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (style === 'star-constellation') {
          ctx.shadowColor = '#ffffff';
          ctx.shadowBlur = 10;
          ctx.fillStyle = i % 4 === 0 ? '#ffd700' : '#ffffff';
          ctx.beginPath();
          ctx.arc(x, y, compact ? 1.8 : 2.3, 0, Math.PI * 2);
          ctx.fill();
        } else if (style === 'butterflies') {
          const wing = 0.55 + 0.45 * Math.abs(Math.sin(elapsed * 7 + p.phase));
          ctx.save();
          ctx.translate(x, y);
          ctx.shadowColor = color;
          ctx.shadowBlur = 8;
          ctx.fillStyle = i % 3 === 0 ? '#ffd700' : color;
          ctx.beginPath();
          ctx.ellipse(-3 * wing, 0, 3.2 * wing, 2.2, -0.35, 0, Math.PI * 2);
          ctx.ellipse(3 * wing, 0, 3.2 * wing, 2.2, 0.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (style === 'flower-letters') {
          ctx.save();
          ctx.translate(x, y);
          const pr = compact ? 2.4 : 3.4;
          ctx.fillStyle = i % 4 === 0 ? '#fff6f9' : color;
          for (let pet = 0; pet < 5; pet++) {
            const ang = (pet / 5) * Math.PI * 2 + p.phase * 0.2;
            ctx.beginPath();
            ctx.arc(Math.cos(ang) * pr * 0.7, Math.sin(ang) * pr * 0.7, pr * 0.55, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#ffd700';
          ctx.beginPath();
          ctx.arc(0, 0, pr * 0.42, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [active, color, compact, displayName, style, useCanvas]);

  if (!active) return null;

  if (style === 'golden-handwritten') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
        className={`pointer-events-none select-none text-center ${className}`}
      >
        <p
          className={`font-display font-bold tracking-wide ${
            compact ? 'text-4xl' : 'text-5xl sm:text-7xl'
          }`}
          style={{
            color: color || '#FFD700',
            textShadow: `0 0 24px ${color || '#FFD700'}88, 0 2px 12px rgba(255,215,0,0.45)`,
          }}
        >
          {displayName}
        </p>
      </motion.div>
    );
  }

  if (style === 'pink-neon') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: [0.3, 1, 0.88, 1], scale: 1 }}
        transition={{ duration: 1.4 }}
        className={`pointer-events-none select-none text-center ${className}`}
      >
        <p
          className={`font-display font-bold tracking-wider ${
            compact ? 'text-4xl' : 'text-5xl sm:text-7xl'
          }`}
          style={{
            color: '#fff5fb',
            textShadow: `0 0 10px ${color}, 0 0 24px ${color}, 0 0 48px ${color}`,
          }}
        >
          {displayName}
        </p>
      </motion.div>
    );
  }

  return (
    <div className={`pointer-events-none flex items-center justify-center ${className}`}>
      <canvas ref={canvasRef} className="max-w-full" />
    </div>
  );
}
