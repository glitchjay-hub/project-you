import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { ChapterShell } from '../components/transitions/ChapterShell';
import { Mochi } from '../characters/Mochi/Mochi';
import { DialogueBox } from '../components/dialogues/DialogueBox';
import { PlayfulButtonPair } from '../engines/PlayfulButtonEngine';
import { useStoryStore } from '../store/useStoryStore';
import { formatText } from '../utils/personalize';
import { audioEngine } from '../engines/audioEngine';

export function MagicMirrorChapter() {
  const config = useStoryStore((s) => s.config);
  const nextChapter = useStoryStore((s) => s.nextChapter);

  const [step, setStep] = useState(0); // 0=covered, 1=reveal main, 2+=compliments
  const [reaction, setReaction] = useState<string | null>(null);
  const [hammer, setHammer] = useState(false);

  const handleTouchMirror = () => {
    audioEngine.playSfx('sparkle');
    setStep((s) => Math.min(config.compliments.length + 1, s + 1));
  };

  const completed = step >= 2;
  const activeText =
    step === 0
      ? 'Tap the mirror to polish away the mist…'
      : step === 1
      ? 'The person looking at this screen.'
      : formatText(config.compliments[Math.min(config.compliments.length - 1, step - 2)], config);

  return (
    <ChapterShell background="bg-gradient-to-b from-[#f3e7fa] via-[#ffeef5] to-cream">
      {/* Ornate magical mirror (NO camera access!) */}
      <motion.button
        type="button"
        onClick={handleTouchMirror}
        whileTap={{ scale: 0.97 }}
        className="relative flex h-[280px] w-[220px] flex-col items-center justify-center rounded-[110px] border-[10px] border-[#d4a64c] bg-gradient-to-br from-[#fff5eb] via-[#e8f4ff] to-[#ffd6e0] p-6 text-center shadow-[0_24px_50px_rgba(99,45,56,0.22),inset_0_0_32px_rgba(255,255,255,0.9)]"
        aria-label="Touch magic mirror"
      >
        {/* Decorative top jewel */}
        <span className="absolute -top-4 h-7 w-7 rounded-full border-2 border-white bg-rose-pink shadow-md" />

        {/* Glossy shimmer diagonal */}
        <div className="pointer-events-none absolute inset-4 rounded-[96px] border border-white/80" />

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.35 }}
            className="relative z-10 flex flex-col items-center gap-3"
          >
            <Sparkles className="h-6 w-6 text-warm-gold" />
            <p className="font-hand text-2xl leading-snug text-chocolate">{activeText}</p>
            {step > 0 && step <= config.compliments.length && (
              <span className="font-mono text-[10px] tracking-widest text-chocolate/55 uppercase">
                Tap for another ({step}/{config.compliments.length + 1})
              </span>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.button>

      <Mochi
        costume="magician"
        expression={hammer ? 'mischievous' : step > 0 ? 'blush' : 'happy'}
        animation={step > 0 ? 'wave' : 'idle'}
        size={145}
        holdingHammer={hammer}
      />

      <DialogueBox
        lines={
          reaction
            ? [reaction]
            : step === 0
            ? ['Do you want to see something beautiful?']
            : ['Mirror never lies. (And no, we never turn on your camera!)']
        }
      />

      {completed && (
        <PlayfulButtonPair
          mode={config.buttonModes['magic-mirror'] ?? 'ice-freeze'}
          yesLabel="Open the treasure!"
          noLabel="Nope"
          onYes={nextChapter}
          onPlayfulReaction={(_, msg) => {
            setHammer(true);
            setReaction(msg);
          }}
        />
      )}
    </ChapterShell>
  );
}
