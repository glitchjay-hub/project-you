import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Lock, Sparkles } from 'lucide-react';
import { ChapterShell } from '../components/transitions/ChapterShell';
import { Mochi } from '../characters/Mochi/Mochi';
import { DialogueBox } from '../components/dialogues/DialogueBox';
import { PlayfulButtonPair } from '../engines/PlayfulButtonEngine';
import { useStoryStore } from '../store/useStoryStore';
import { audioEngine } from '../engines/audioEngine';

export function TreasureChapter() {
  const config = useStoryStore((s) => s.config);
  const nextChapter = useStoryStore((s) => s.nextChapter);
  const [locksOpened, setLocksOpened] = useState(0);
  const [chestOpen, setChestOpen] = useState(false);
  const [reaction, setReaction] = useState<string | null>(null);

  const insertHeart = () => {
    if (chestOpen) return;
    audioEngine.playSfx('unlock');
    const next = Math.min(3, locksOpened + 1);
    setLocksOpened(next);
    if (next === 3) {
      window.setTimeout(() => {
        audioEngine.playSfx('magic');
        setChestOpen(true);
      }, 450);
    }
  };

  return (
    <ChapterShell background="bg-gradient-to-b from-[#331a2c] via-[#592b3d] to-[#2e1624]" dark>
      <span className="inline-flex items-center gap-1 rounded-full border border-warm-gold/40 bg-black/30 px-4 py-1 text-xs font-bold tracking-widest text-warm-gold uppercase">
        <Sparkles className="h-3.5 w-3.5" /> The Locked Treasure Chest
      </span>

      {/* Three heart keys */}
      <div className="flex items-center gap-4">
        {[0, 1, 2].map((i) => {
          const used = i < locksOpened;
          return (
            <motion.button
              key={i}
              type="button"
              disabled={used}
              onClick={insertHeart}
              whileHover={!used ? { scale: 1.15, y: -4 } : undefined}
              animate={used ? { scale: 0.7, opacity: 0.3 } : { y: [0, -5, 0] }}
              transition={used ? { duration: 0.3 } : { repeat: Infinity, duration: 1.8, delay: i * 0.25 }}
              className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-warm-gold bg-romantic-red shadow-[0_0_20px_rgba(255,215,0,0.4)]"
              aria-label={`Use collectible heart key ${i + 1}`}
            >
              <Heart className="h-6 w-6 fill-soft-pink text-soft-pink" />
            </motion.button>
          );
        })}
      </div>

      {/* Ornate Treasure Chest SVG */}
      <motion.div
        animate={chestOpen ? { scale: [1, 1.06, 1] } : locksOpened > 0 ? { x: [-2, 2, 0] } : {}}
        className="relative flex flex-col items-center"
      >
        {chestOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 0.85, scale: 1.4 }}
            className="pointer-events-none absolute -top-10 h-36 w-56 rounded-full bg-warm-gold/45 blur-2xl"
          />
        )}

        <svg viewBox="0 0 240 165" className="relative z-10 h-44 w-64 drop-shadow-2xl">
          {/* Open lid behind */}
          <motion.path
            d="M20 75 Q120 12 220 75 L220 82 L20 82 Z"
            fill="#8C4A2F"
            stroke="#FFD700"
            strokeWidth="5"
            animate={{ y: chestOpen ? -28 : 0, scaleY: chestOpen ? -0.6 : 1 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            style={{ transformOrigin: '120px 78px' }}
          />
          {/* Body */}
          <rect x="20" y="76" width="200" height="76" rx="12" fill="#6F3822" stroke="#FFD700" strokeWidth="5" />
          <rect x="44" y="76" width="12" height="76" fill="#FFD700" opacity="0.85" />
          <rect x="184" y="76" width="12" height="76" fill="#FFD700" opacity="0.85" />
          {/* 3 golden locks */}
          {[76, 120, 164].map((cx, i) => (
            <g key={i}>
              <circle
                cx={cx}
                cy="92"
                r="12"
                fill={i < locksOpened ? '#E63946' : '#FFD700'}
                stroke="#3D1C22"
                strokeWidth="2.5"
              />
              {i < locksOpened ? (
                <Heart className="hidden" />
              ) : (
                <circle cx={cx} cy="92" r="3.5" fill="#3D1C22" />
              )}
            </g>
          ))}
        </svg>

        <AnimatePresence>
          {chestOpen && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="mt-2 max-w-sm rounded-2xl border-2 border-warm-gold bg-cream px-6 py-4 text-center text-chocolate shadow-2xl"
            >
              <p className="font-hand text-2xl">&ldquo;You&apos;re getting closer.&rdquo;</p>
              <p className="mt-1 font-hand text-xl text-cherry-red">
                &ldquo;But there&apos;s something I still haven&apos;t told you.&rdquo;
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <Mochi
        costume="messenger"
        expression={reaction ? 'shocked' : chestOpen ? 'surprised' : 'happy'}
        animation={chestOpen ? 'celebrate' : 'idle'}
        size={140}
      />

      <DialogueBox
        tone="dark"
        lines={
          reaction
            ? [reaction]
            : chestOpen
            ? ['Whoa… the chest is glowing! Ready for the next clue?']
            : [`Tap all 3 heart keys above to unlock the chest (${locksOpened}/3).`]
        }
      />

      {chestOpen && (
        <PlayfulButtonPair
          mode={config.buttonModes.treasure ?? 'black-hole'}
          yesLabel="Keep unlocking…"
          noLabel="Nope"
          onYes={nextChapter}
          onPlayfulReaction={(_, msg) => setReaction(msg)}
        />
      )}
    </ChapterShell>
  );
}
