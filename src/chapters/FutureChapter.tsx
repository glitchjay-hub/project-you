import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { ChapterShell } from '../components/transitions/ChapterShell';
import { Mochi } from '../characters/Mochi/Mochi';
import { FloatingAmbient } from '../components/particles/FloatingAmbient';
import { useStoryStore } from '../store/useStoryStore';

export function FutureChapter() {
  const config = useStoryStore((s) => s.config);
  const nextChapter = useStoryStore((s) => s.nextChapter);

  return (
    <ChapterShell background="bg-gradient-to-b from-[#ede4f8] via-[#fff2f6] to-[#1a0f1d]">
      <FloatingAmbient variant="sparkles" count={14} />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg rounded-3xl border-2 border-lavender bg-cream/95 px-7 py-8 text-center shadow-paper"
      >
        <span className="inline-flex items-center gap-1 rounded-full bg-lavender/40 px-3 py-1 font-mono text-[10px] font-bold tracking-[0.2em] text-chocolate uppercase">
          <Sparkles className="h-3 w-3 text-warm-gold" /> Fictional Daydream
        </span>
        <h2 className="mt-3 font-display text-4xl font-bold text-cherry-red sm:text-5xl">
          {config.futureMessageTitle}
        </h2>
        <p className="mt-4 font-hand text-2xl leading-relaxed text-chocolate">
          {config.futureMessageBody}
        </p>
      </motion.div>

      <Mochi costume="sleepy" expression="happy" animation="wave" size={145} />

      <button
        type="button"
        onClick={nextChapter}
        className="btn-kawaii-yes px-8 py-3.5 text-lg"
      >
        Now, close your eyes for the finale ✨
      </button>
    </ChapterShell>
  );
}
