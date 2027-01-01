import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Sparkles } from 'lucide-react';
import { ChapterShell } from '../components/transitions/ChapterShell';
import { Mochi } from '../characters/Mochi/Mochi';
import { DialogueBox } from '../components/dialogues/DialogueBox';
import { useStoryStore } from '../store/useStoryStore';
import { audioEngine } from '../engines/audioEngine';

function RomanticIllustrationPiece({ index, customUrl }: { index: number; customUrl?: string }) {
  const row = Math.floor(index / 2);
  const col = index % 2;

  if (customUrl) {
    return (
      <div
        className="h-full w-full bg-cover bg-no-repeat"
        style={{
          backgroundImage: `url(${customUrl})`,
          backgroundSize: '200% 200%',
          backgroundPosition: `${col * 100}% ${row * 100}%`,
        }}
      />
    );
  }

  return (
    <svg
      viewBox={`${col * 100} ${row * 100} 100 100`}
      className="h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sunsetSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#CDB4DB" />
          <stop offset="48%" stopColor="#FF8FAB" />
          <stop offset="100%" stopColor="#FFD6A5" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="200" height="200" fill="url(#sunsetSky)" />
      {/* Sun */}
      <circle cx="100" cy="108" r="34" fill="#FFF5EB" opacity="0.92" />
      {/* Soft clouds */}
      <ellipse cx="48" cy="54" rx="34" ry="12" fill="#FFF5EB" opacity="0.7" />
      <ellipse cx="152" cy="46" rx="38" ry="13" fill="#FFF5EB" opacity="0.65" />
      {/* Rolling pastel hills */}
      <path d="M0 142 Q55 112 115 140 T200 130 L200 200 L0 200 Z" fill="#8C5368" />
      <path d="M0 162 Q65 138 135 162 T200 152 L200 200 L0 200 Z" fill="#632D38" />
      {/* Little glowing heart in sky */}
      <path
        d="M100 72 C88 62 84 48 93 46 C97 45 100 50 100 50 C100 50 103 45 107 46 C116 48 112 62 100 72 Z"
        fill="#E63946"
      />
      {/* Sparkling stars */}
      <circle cx="32" cy="24" r="2.2" fill="#FFF5EB" />
      <circle cx="170" cy="28" r="2" fill="#FFF5EB" />
      <circle cx="122" cy="22" r="1.8" fill="#FFD700" />
    </svg>
  );
}

export function PhotographChapter() {
  const config = useStoryStore((s) => s.config);
  const nextChapter = useStoryStore((s) => s.nextChapter);

  const [order, setOrder] = useState<number[]>([2, 0, 3, 1]);
  const [selected, setSelected] = useState<number | null>(null);

  const solved = order.every((val, idx) => val === idx);

  const handleTap = (pos: number) => {
    if (solved) return;
    audioEngine.playSfx('click');
    if (selected === null) {
      setSelected(pos);
      return;
    }
    if (selected === pos) {
      setSelected(null);
      return;
    }
    const next = [...order];
    [next[selected], next[pos]] = [next[pos], next[selected]];
    setOrder(next);
    setSelected(null);
    if (next.every((v, i) => v === i)) {
      audioEngine.playSfx('unlock');
    }
  };

  return (
    <ChapterShell background="bg-gradient-to-b from-cream via-[#fff0f4] to-soft-pink/45">
      <span className="inline-flex items-center gap-1 rounded-full bg-white px-4 py-1 text-xs font-bold tracking-widest text-chocolate uppercase shadow-sm">
        <Sparkles className="h-3.5 w-3.5 text-warm-gold" />
        The Mystery Photograph
      </span>

      {/* Polaroid Puzzle Frame */}
      <div className="w-full max-w-[300px] rounded-sm border border-chocolate/15 bg-white p-3 pb-6 shadow-paper">
        <div className={`grid grid-cols-2 ${solved ? 'gap-0' : 'gap-1.5'} overflow-hidden rounded-sm bg-cream`}>
          {order.map((pieceId, pos) => (
            <motion.button
              key={pos}
              type="button"
              onClick={() => handleTap(pos)}
              whileTap={{ scale: 0.96 }}
              className={`relative aspect-square overflow-hidden transition-all ${
                selected === pos ? 'ring-4 ring-romantic-red z-10' : ''
              }`}
              aria-label={`Puzzle piece ${pos + 1}`}
            >
              <RomanticIllustrationPiece index={pieceId} customUrl={config.puzzleImageUrl} />
            </motion.button>
          ))}
        </div>
        <div className="mt-4 text-center font-hand text-lg leading-snug text-chocolate">
          {solved ? (
            <span className="inline-flex items-center gap-1 text-cherry-red">
              <Check className="h-4 w-4 text-emerald-600" /> {config.puzzleCaption}
            </span>
          ) : (
            'Tap two tiles to swap them back into place!'
          )}
        </div>
      </div>

      <Mochi
        costume="none"
        expression={solved ? 'blush' : 'happy'}
        animation={solved ? 'celebrate' : 'idle'}
        size={140}
      />

      <DialogueBox
        lines={
          solved
            ? ['Okay… take a deep breath.', 'I think it’s finally time to tell you the secret.']
            : ['Almost there! Piece it together (or tap skip if you prefer).']
        }
      />

      {solved ? (
        <button type="button" onClick={nextChapter} className="btn-kawaii-yes px-8 py-3.5 text-lg">
          Tell me the secret…
        </button>
      ) : (
        <button
          type="button"
          onClick={() => {
            setOrder([0, 1, 2, 3]);
            audioEngine.playSfx('sparkle');
          }}
          className="text-xs underline underline-offset-4 text-chocolate/60 hover:text-chocolate"
        >
          Auto-complete puzzle
        </button>
      )}
    </ChapterShell>
  );
}
