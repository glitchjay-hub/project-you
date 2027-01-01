import { useEffect, useRef, useState } from 'react';
import { Heart, Play, RotateCcw } from 'lucide-react';
import { ChapterShell } from '../components/transitions/ChapterShell';
import { Mochi } from '../characters/Mochi/Mochi';
import { DialogueBox } from '../components/dialogues/DialogueBox';
import { PlayfulButtonPair } from '../engines/PlayfulButtonEngine';
import { useStoryStore } from '../store/useStoryStore';
import { audioEngine } from '../engines/audioEngine';
import { HINGLISH_OVERRIDES } from '../config/proposal.config';

interface FallingHeart {
  id: number;
  x: number; // % 8..92
  y: number; // % 0..100
  speed: number;
  size: number;
  color: string;
}

const GAME_DURATION = 18; // seconds

export function HeartCatcherChapter() {
  const config = useStoryStore((s) => s.config);
  const nextChapter = useStoryStore((s) => s.nextChapter);

  const [status, setStatus] = useState<'ready' | 'playing' | 'done'>('ready');
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [score, setScore] = useState(0);
  const [mochiX, setMochiX] = useState(50);
  const [hearts, setHearts] = useState<FallingHeart[]>([]);
  const [reaction, setReaction] = useState<string | null>(null);

  const mochiXRef = useRef(50);
  const arenaRef = useRef<HTMLDivElement>(null);
  const nextIdRef = useRef(1);

  useEffect(() => {
    mochiXRef.current = mochiX;
  }, [mochiX]);

  // Countdown timer
  useEffect(() => {
    if (status !== 'playing') return;
    const timer = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setStatus('done');
          audioEngine.playSfx('celebrate');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [status]);

  // Heart spawning & physics loop
  useEffect(() => {
    if (status !== 'playing') return;
    let spawnAcc = 0;
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      spawnAcc += dt;

      const spawnInterval = Math.max(0.45, 0.85 - ((GAME_DURATION - timeLeft) / GAME_DURATION) * 0.25);

      setHearts((prev) => {
        let updated = prev.map((h) => ({ ...h, y: h.y + h.speed * dt * 100 }));
        let caughtCount = 0;

        updated = updated.filter((h) => {
          if (h.y >= 78 && h.y <= 93 && Math.abs(h.x - mochiXRef.current) < 14) {
            caughtCount++;
            return false;
          }
          return h.y < 106;
        });

        if (caughtCount > 0) {
          audioEngine.playSfx('heart-collect');
          setScore((s) => s + caughtCount);
        }

        if (spawnAcc >= spawnInterval) {
          spawnAcc = 0;
          updated.push({
            id: nextIdRef.current++,
            x: 10 + Math.random() * 80,
            y: -6,
            speed: 0.28 + Math.random() * 0.16,
            size: 18 + Math.floor(Math.random() * 14),
            color: Math.random() > 0.3 ? '#E63946' : '#FF8FAB',
          });
        }

        return updated;
      });

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [status, timeLeft]);

  const startGame = () => {
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setHearts([]);
    setReaction(null);
    setStatus('playing');
    audioEngine.playSfx('click');
  };

  const handleMove = (clientX: number) => {
    if (!arenaRef.current) return;
    const rect = arenaRef.current.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setMochiX(Math.max(10, Math.min(90, pct)));
  };

  return (
    <ChapterShell background="bg-gradient-to-b from-[#ffe5ec] via-cream to-[#ffedf2]">
      <div className="flex w-full items-center justify-between px-1 text-xs font-bold">
        <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 shadow-sm">
          <Heart className="h-3.5 w-3.5 fill-romantic-red text-romantic-red" />
          Caught: {score}
        </span>
        <span className="rounded-full bg-white px-3 py-1 font-mono shadow-sm">
          {timeLeft}s
        </span>
      </div>

      {/* Play arena */}
      <div
        ref={arenaRef}
        onPointerMove={(e) => status === 'playing' && handleMove(e.clientX)}
        onPointerDown={(e) => status === 'playing' && handleMove(e.clientX)}
        className="relative h-[320px] w-full max-w-md touch-none overflow-hidden rounded-3xl border-4 border-white bg-gradient-to-b from-[#fff0f6] to-[#ffd6e0]/70 shadow-paper sm:h-[360px]"
      >
        {hearts.map((h) => (
          <Heart
            key={h.id}
            style={{
              left: `${h.x}%`,
              top: `${h.y}%`,
              width: h.size,
              height: h.size,
              color: h.color,
              fill: h.color,
              transform: 'translate(-50%, -50%)',
            }}
            className="pointer-events-none absolute drop-shadow-sm"
          />
        ))}

        {/* Player Mochi with basket */}
        <div
          className="pointer-events-none absolute bottom-1 -translate-x-1/2 transition-transform duration-75"
          style={{ left: `${mochiX}%` }}
        >
          <Mochi
            costume="none"
            expression={status === 'done' ? 'celebrating' : 'happy'}
            animation={status === 'playing' ? 'idle' : 'wave'}
            size={104}
            holdingBasket
            interactive={false}
          />
        </div>

        {status === 'ready' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-cream/75 backdrop-blur-[2px]">
            <p className="font-hand text-2xl text-chocolate">Slide Mochi to catch falling hearts!</p>
            <button type="button" onClick={startGame} className="btn-kawaii-yes px-7 py-3 text-base">
              <Play className="h-4 w-4 fill-current" /> Start ({GAME_DURATION}s)
            </button>
            <button
              type="button"
              onClick={() => setStatus('done')}
              className="text-xs underline underline-offset-4 opacity-60 hover:opacity-100"
            >
              Skip mini-game
            </button>
          </div>
        )}
      </div>

      <DialogueBox
        lines={
          reaction
            ? [reaction]
            : status === 'done'
            ? config.language === 'hinglish'
              ? [HINGLISH_OVERRIDES.caughtFeelings!]
              : [
                  `You caught ${score} falling hearts…`,
                  'But someone already caught feelings for you.',
                ]
            : ['Move your finger or mouse left and right inside the pink box!']
        }
      />

      {status === 'done' && (
        <div className="flex w-full flex-col items-center gap-3">
          <PlayfulButtonPair
            mode={config.buttonModes['heart-catcher'] ?? 'gravity-reversal'}
            yesLabel="Next surprise!"
            noLabel="No"
            onYes={nextChapter}
            onPlayfulReaction={(_, msg) => setReaction(msg)}
          />
          <button
            type="button"
            onClick={startGame}
            className="inline-flex items-center gap-1 text-xs font-semibold text-chocolate/65 underline underline-offset-4 hover:text-chocolate"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Play again
          </button>
        </div>
      )}
    </ChapterShell>
  );
}
