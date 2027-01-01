import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { ChapterShell } from '../components/transitions/ChapterShell';
import { Mochi } from '../characters/Mochi/Mochi';
import { DialogueBox } from '../components/dialogues/DialogueBox';
import { FloatingAmbient } from '../components/particles/FloatingAmbient';
import { PlayfulButtonPair } from '../engines/PlayfulButtonEngine';
import { useStoryStore } from '../store/useStoryStore';
import { formatText } from '../utils/personalize';
import { HINGLISH_OVERRIDES } from '../config/proposal.config';

export function ScratchCardChapter() {
  const config = useStoryStore((s) => s.config);
  const nextChapter = useStoryStore((s) => s.nextChapter);
  const collectHeart = useStoryStore((s) => s.collectHeart);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const [progress, setProgress] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [hammerMode, setHammerMode] = useState(false);
  const [reaction, setReaction] = useState<string | null>(null);
  const heartClaimedRef = useRef(false);

  const initScratchLayer = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#ff8fab');
    grad.addColorStop(0.5, '#ffd6e0');
    grad.addColorStop(1, '#cdb4db');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle diagonal shimmer stripes
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 10;
    for (let x = -h; x < w + h; x += 38) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h, h);
      ctx.stroke();
    }

    ctx.fillStyle = '#632D38';
    ctx.font = '700 22px "Patrick Hand", cursive';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Scratch here with your finger or mouse ✨', w / 2, h / 2);
  }, []);

  useEffect(() => {
    initScratchLayer();
  }, [initScratchLayer]);

  const checkProgress = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparent = 0;
    const total = data.length / 4;
    for (let i = 3; i < data.length; i += 16) {
      if (data[i] < 128) transparent++;
    }
    const ratio = transparent / (total / 4);
    setProgress(Math.min(100, Math.round(ratio * 100)));
    if (ratio > 0.42 && !heartClaimedRef.current) {
      heartClaimedRef.current = true;
      setRevealed(true);
      collectHeart();
    }
  }, [collectHeart]);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 28, 0, Math.PI * 2);
    ctx.fill();
  };

  return (
    <ChapterShell background="bg-gradient-to-br from-cream via-soft-pink/40 to-lavender/35">
      <FloatingAmbient variant="sparkles" count={10} />

      <div className="text-center">
        <span className="inline-flex items-center gap-1 rounded-full bg-cream px-3 py-1 text-xs font-bold tracking-widest text-romantic-red uppercase shadow-sm">
          <Sparkles className="h-3.5 w-3.5 text-warm-gold" />
          Secret Scratch Card
        </span>
      </div>

      {/* Scratch card container */}
      <div className="relative w-full max-w-[380px] overflow-hidden rounded-3xl border-4 border-white bg-cream shadow-paper">
        <div className="flex min-h-[190px] flex-col items-center justify-center p-6 text-center">
          <Heart className="mb-2 h-8 w-8 fill-romantic-red text-romantic-red" />
          <p className="font-hand text-2xl leading-snug text-chocolate sm:text-3xl">
            {formatText(config.scratchCardMessage, config)}
          </p>
          {revealed && (
            <motion.span
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-3 inline-flex items-center gap-1 rounded-full bg-warm-gold/25 px-3 py-1 text-xs font-bold text-chocolate"
            >
              ♥ Collectible Heart #1 Unlocked!
            </motion.span>
          )}
        </div>

        <motion.canvas
          ref={canvasRef}
          width={380}
          height={190}
          animate={{ opacity: revealed ? 0 : 1 }}
          transition={{ duration: 0.55 }}
          className={`absolute inset-0 h-full w-full touch-none ${
            revealed ? 'pointer-events-none' : 'cursor-pointer'
          }`}
          onPointerDown={(e) => {
            isDrawingRef.current = true;
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!isDrawingRef.current) return;
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerUp={() => {
            isDrawingRef.current = false;
            checkProgress();
          }}
          onPointerLeave={() => {
            if (isDrawingRef.current) {
              isDrawingRef.current = false;
              checkProgress();
            }
          }}
        />
      </div>

      {!revealed && (
        <div className="flex items-center gap-3 text-xs text-chocolate/65">
          <span>{progress}% revealed</span>
          <button
            type="button"
            onClick={() => {
              if (!heartClaimedRef.current) {
                heartClaimedRef.current = true;
                setRevealed(true);
                collectHeart();
              }
            }}
            className="underline underline-offset-4 hover:text-chocolate"
          >
            Auto-reveal
          </button>
        </div>
      )}

      <Mochi
        costume="messenger"
        expression={hammerMode ? 'mischievous' : revealed ? 'celebrating' : 'happy'}
        animation={hammerMode ? 'laugh' : revealed ? 'jump' : 'idle'}
        size={155}
        holdingHammer={hammerMode}
      />

      <DialogueBox
        lines={
          reaction
            ? [reaction]
            : revealed
            ? ['Ooh, you found the first secret heart!', 'Want another clue?']
            : ['Go on — scratch off that glittery pink card!']
        }
      />

      {revealed && (
        <PlayfulButtonPair
          mode={config.buttonModes['scratch-card'] ?? 'glass-shatter'}
          yesLabel="Yes, another clue!"
          noLabel="Nope"
          onYes={nextChapter}
          onPlayfulReaction={(count) => {
            setHammerMode(true);
            setReaction(
              count === 1
                ? 'Uh oh… tiny cracks appeared!'
                : config.language === 'hinglish'
                ? HINGLISH_OVERRIDES.oopsAccident!
                : 'Oops… definitely an accident.'
            );
          }}
        />
      )}
    </ChapterShell>
  );
}
