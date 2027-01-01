import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { ChapterShell } from '../components/transitions/ChapterShell';
import { FloatingAmbient } from '../components/particles/FloatingAmbient';
import { useStoryStore } from '../store/useStoryStore';
import { audioEngine } from '../engines/audioEngine';

export function ReasonsChapter() {
  const config = useStoryStore((s) => s.config);
  const nextChapter = useStoryStore((s) => s.nextChapter);
  const [revealed, setRevealed] = useState<number[]>([]);

  const allRevealed = revealed.length >= config.reasons.length;

  const reveal = (i: number) => {
    if (revealed.includes(i)) return;
    audioEngine.playSfx('heart-collect');
    setRevealed((prev) => [...prev, i]);
  };

  return (
    <ChapterShell background="bg-gradient-to-b from-[#fff5f8] via-cream to-soft-pink/45">
      <FloatingAmbient variant="sparkles" count={10} />

      <div className="text-center">
        <span className="inline-flex items-center gap-1 rounded-full bg-white px-4 py-1 text-xs font-bold tracking-widest text-romantic-red uppercase shadow-sm">
          <Sparkles className="h-3.5 w-3.5 text-warm-gold" /> Reasons Why I Like You
        </span>
        <p className="mt-2 text-xs text-chocolate/65">
          Tap each glowing heart ({revealed.length}/{config.reasons.length})
        </p>
      </div>

      <div className="grid w-full grid-cols-2 gap-3.5 sm:grid-cols-4">
        {config.reasons.map((reason, i) => {
          const open = revealed.includes(i);
          return (
            <motion.button
              key={i}
              type="button"
              onClick={() => reveal(i)}
              whileHover={{ scale: 1.06, y: -4 }}
              whileTap={{ scale: 0.94 }}
              className={`flex min-h-[112px] flex-col items-center justify-center rounded-3xl border-2 p-3 text-center shadow-paper transition-colors ${
                open ? 'border-rose-pink bg-white' : 'border-soft-pink bg-soft-pink/55'
              }`}
            >
              {open ? (
                <motion.p
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="font-hand text-lg leading-tight text-chocolate"
                >
                  {reason}
                </motion.p>
              ) : (
                <Heart className="h-8 w-8 fill-romantic-red text-romantic-red" />
              )}
            </motion.button>
          );
        })}
      </div>

      {allRevealed && (
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 150 }}
          className="flex max-w-md flex-col items-center gap-2 rounded-3xl border-2 border-warm-gold bg-white/95 px-6 py-5 text-center shadow-glow"
        >
          <Heart className="h-12 w-12 fill-warm-gold text-warm-gold drop-shadow-md" />
          <p className="font-hand text-2xl text-chocolate">
            &ldquo;And a thousand other reasons I haven&apos;t found the words for yet.&rdquo;
          </p>
        </motion.div>
      )}

      <button type="button" onClick={nextChapter} className="btn-kawaii-yes px-8 py-3 text-base">
        {allRevealed ? 'Next surprise →' : 'Continue →'}
      </button>
    </ChapterShell>
  );
}
