import { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { ChapterShell } from '../components/transitions/ChapterShell';
import { Mochi } from '../characters/Mochi/Mochi';
import { DialogueBox } from '../components/dialogues/DialogueBox';
import { FloatingAmbient } from '../components/particles/FloatingAmbient';
import { useStoryStore } from '../store/useStoryStore';
import { HINGLISH_OVERRIDES } from '../config/proposal.config';

export function CelebrationChapter() {
  const config = useStoryStore((s) => s.config);
  const nextChapter = useStoryStore((s) => s.nextChapter);

  useEffect(() => {
    const end = Date.now() + 3000;
    const colors = ['#FF8FAB', '#FFD6E0', '#E63946', '#FFD700', '#FFF5EB'];
    const frame = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 60,
        origin: { x: 0, y: 0.7 },
        colors,
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 60,
        origin: { x: 1, y: 0.7 },
        colors,
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    try {
      frame();
    } catch {
      // safe fallback in non-canvas environments
    }
  }, []);

  return (
    <ChapterShell background="bg-gradient-to-b from-[#ffe0eb] via-[#fff5eb] to-[#ffd6e0]">
      <FloatingAmbient variant="petals" count={18} />

      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 160, damping: 14 }}
        className="text-center"
      >
        <span className="inline-flex items-center gap-1 rounded-full bg-warm-gold/30 px-4 py-1 font-mono text-xs font-bold tracking-[0.2em] text-chocolate uppercase">
          <Sparkles className="h-3.5 w-3.5 text-warm-gold" /> Mission Successful!
        </span>
        <h1 className="mt-3 font-display text-6xl font-bold text-romantic-red drop-shadow-sm sm:text-7xl">
          You said yesss!
        </h1>
      </motion.div>

      <Mochi
        costume="celebration"
        expression="celebrating"
        animation="dance"
        size={200}
      />

      <DialogueBox
        lines={[
          config.language === 'hinglish'
            ? HINGLISH_OVERRIDES.missionSuccess!
            : 'I DID IT! I ACTUALLY DID IT!',
          "Wait… my mission isn't over yet.",
          'He prepared a few more surprises for you.',
        ]}
      />

      <button
        type="button"
        onClick={nextChapter}
        className="btn-kawaii-yes px-8 py-3.5 text-lg"
      >
        <Heart className="h-5 w-5 fill-current" /> Show me the surprises
      </button>
    </ChapterShell>
  );
}
