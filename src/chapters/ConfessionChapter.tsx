import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChapterShell } from '../components/transitions/ChapterShell';
import { Mochi } from '../characters/Mochi/Mochi';
import { FloatingAmbient } from '../components/particles/FloatingAmbient';
import { useStoryStore } from '../store/useStoryStore';
import { formatText } from '../utils/personalize';

export function ConfessionChapter() {
  const config = useStoryStore((s) => s.config);
  const nextChapter = useStoryStore((s) => s.nextChapter);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setRevealed(true), 2400);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <ChapterShell background="bg-gradient-to-b from-[#fff8f0] via-[#ffeef2] to-[#fff5eb]">
      <FloatingAmbient variant="petals" count={10} />

      <Mochi
        costume="none"
        expression={revealed ? 'blush' : 'nervous'}
        animation="carry-envelope"
        size={165}
        holdingEnvelope
      />

      {!revealed ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-3 text-center font-hand text-2xl text-chocolate sm:text-3xl"
        >
          <p>Okay…</p>
          <p>I&apos;ve been keeping this secret for long enough.</p>
          <p className="text-cherry-red">And that someone is…</p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7 }}
          className="diary-paper relative w-full max-w-lg rounded-3xl border border-chocolate/15 px-7 py-8 text-center"
        >
          <span className="font-mono text-[11px] font-bold tracking-[0.25em] text-rose-pink uppercase">
            From someone who cares
          </span>
          <h2 className="mt-2 font-display text-5xl font-bold text-cherry-red">
            {config.recipientName}
          </h2>
          <p className="mt-0.5 font-serif text-sm italic text-chocolate/65">
            from {config.senderName}
          </p>

          <div className="mt-5 space-y-4 text-left font-hand text-xl leading-relaxed text-chocolate sm:text-2xl">
            {config.confessionParagraphs.map((para, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 + i * 0.35 }}
              >
                {formatText(para, config)}
              </motion.p>
            ))}
          </div>

          <div className="mt-7">
            <button
              type="button"
              onClick={nextChapter}
              className="btn-kawaii-yes px-8 py-3.5 text-lg"
            >
              Read the question…
            </button>
          </div>
        </motion.div>
      )}
    </ChapterShell>
  );
}
