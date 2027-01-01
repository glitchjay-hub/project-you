import { useEffect, useRef } from 'react';
import { PaletteId } from '../types';
import { PALETTES } from '../utils/palettes';

interface FallbackCanvasProps {
  paletteId: PaletteId;
  onComplete: () => void;
}

export function FallbackCanvas({ paletteId, onComplete }: FallbackCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = PALETTES[paletteId];
    const glyphs = ['.', ':', ';', '+', '*', '#', '@', '0', '1', 'x', '%'];
    let raf = 0;
    const start = performance.now();
    let notified = false;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      if (t > 4.2 && !notified) {
        notified = true;
        onComplete();
      }
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const cx = canvas.width / 2;
      const cy = canvas.height / 2 - 20;
      const scale = Math.min(canvas.width, canvas.height) * 0.28;
      const bloom = Math.min(1, t / 3.8);

      ctx.font = '12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';

      const count = 880;
      for (let i = 0; i < count; i++) {
        const theta = (i / count) * Math.PI * 14 + t * 0.08;
        const r = Math.cos(3 * theta) * scale * (0.3 + 0.7 * bloom) * (0.65 + 0.35 * (i / count));
        const x = cx + Math.cos(theta) * r;
        const y = cy + Math.sin(theta) * r * 0.85;
        const g = glyphs[(i + Math.floor(t * 2)) % glyphs.length];
        ctx.fillStyle = i % 3 === 0 ? palette.lilyEdge : i % 2 === 0 ? palette.lilyMid : palette.lilyCore;
        ctx.globalAlpha = 0.25 + 0.65 * bloom;
        ctx.fillText(g, x, y);
      }

      ctx.fillStyle = palette.leafLight;
      for (let s = 0; s < 16; s++) {
        ctx.fillText(s % 2 === 0 ? '1' : '|', cx + Math.sin(s * 0.3 + t) * 4, cy + scale * 0.4 + s * 10);
      }

      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [paletteId, onComplete]);

  return (
    <div className="relative h-full w-full bg-black">
      <canvas ref={canvasRef} className="block h-full w-full" />
      <div className="pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 rounded-full border border-white/10 bg-black/70 px-3 py-1 font-mono text-[10px] tracking-widest text-white/50 uppercase">
        2D ASCII Fallback
      </div>
    </div>
  );
}
