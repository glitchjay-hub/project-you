import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Sparkles, X } from 'lucide-react';
import { ChapterShell } from '../components/transitions/ChapterShell';
import { DialogueBox } from '../components/dialogues/DialogueBox';
import { useStoryStore } from '../store/useStoryStore';
import { formatText } from '../utils/personalize';
import { audioEngine } from '../engines/audioEngine';
import { OpenWhenLetter } from '../types';

export function LettersChapter() {
  const config = useStoryStore((s) => s.config);
  const openedLetters = useStoryStore((s) => s.openedLetters);
  const markLetterOpened = useStoryStore((s) => s.markLetterOpened);
  const nextChapter = useStoryStore((s) => s.nextChapter);

  const [active, setActive] = useState<OpenWhenLetter | null>(null);
  const [unfolded, setUnfolded] = useState(false);

  const allOpened = openedLetters.length >= config.letters.length;

  const openEnvelope = (letter: OpenWhenLetter) => {
    audioEngine.playSfx('wax-break');
    setActive(letter);
    setUnfolded(false);
    markLetterOpened(letter.id);
    window.setTimeout(() => {
      audioEngine.playSfx('envelope-open');
      setUnfolded(true);
    }, 360);
  };

  const closeEnvelope = () => {
    setUnfolded(false);
    window.setTimeout(() => setActive(null), 180);
  };

  return (
    <ChapterShell background="bg-gradient-to-b from-cream via-[#fff0f4] to-soft-pink/50" centered={false}>
      <div className="text-center">
        <span className="inline-flex items-center gap-1 rounded-full bg-white px-4 py-1 text-xs font-bold tracking-widest text-cherry-red uppercase shadow-sm">
          <Sparkles className="h-3.5 w-3.5 text-warm-gold" /> Open When…
        </span>
        <h2 className="mt-2 font-display text-4xl font-bold text-chocolate sm:text-5xl">
          Eight Little Secret Letters
        </h2>
        <p className="mt-1 text-xs text-chocolate/65">
          {openedLetters.length} / {config.letters.length} explored
          {allOpened && ' · Golden Heart Unlocked! ✨'}
        </p>
      </div>

      {/* Grid of physical envelopes */}
      <div className="grid w-full grid-cols-2 gap-4 sm:grid-cols-4">
        {config.letters.map((letter) => {
          const isOpen = openedLetters.includes(letter.id);
          return (
            <motion.button
              key={letter.id}
              type="button"
              onClick={() => openEnvelope(letter)}
              whileHover={{ y: -5, scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              className="group relative flex aspect-[1.25/1] flex-col items-center justify-end overflow-hidden rounded-2xl border-2 border-chocolate/15 p-3 text-center shadow-paper"
              style={{ backgroundColor: letter.envelopeColor }}
            >
              {/* Envelope flap crease SVG */}
              <svg viewBox="0 0 160 120" className="pointer-events-none absolute inset-0 h-full w-full">
                <polygon points="0,0 160,0 80,62" fill="rgba(255,255,255,0.45)" stroke="rgba(99,45,56,0.12)" strokeWidth="1.5" />
                <polygon points="0,120 80,58 160,120" fill="rgba(99,45,56,0.06)" />
              </svg>
              {/* Wax seal */}
              <span
                className={`absolute top-[42%] left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full shadow-md transition-transform group-hover:scale-110 ${
                  isOpen ? 'opacity-50' : ''
                }`}
                style={{ backgroundColor: letter.sealColor }}
              >
                <Heart className="h-4 w-4 fill-cream text-cream" />
              </span>
              <span className="relative z-10 font-hand text-sm font-bold leading-tight text-chocolate">
                {letter.title}
              </span>
            </motion.button>
          );
        })}
      </div>

      {allOpened && (
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="inline-flex items-center gap-2 rounded-full border-2 border-warm-gold bg-warm-gold/25 px-5 py-2 font-hand text-xl text-chocolate shadow-md"
        >
          <Heart className="h-5 w-5 fill-warm-gold text-warm-gold" /> Golden Heart Unlocked!
        </motion.div>
      )}

      <DialogueBox lines={['Tap any envelope to break the wax seal and unfold the letter inside.']} />

      <button type="button" onClick={nextChapter} className="btn-kawaii-yes px-8 py-3 text-base">
        Continue to more surprises
      </button>

      {/* Physical Unfolding Letter Overlay */}
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
            onClick={closeEnvelope}
          >
            <motion.div
              initial={{ scale: 0.72, y: 60, rotateX: 25 }}
              animate={{ scale: 1, y: 0, rotateX: 0 }}
              exit={{ scale: 0.82, y: 40, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 180, damping: 18 }}
              onClick={(e) => e.stopPropagation()}
              className="diary-paper relative w-full max-w-md rounded-2xl border-2 border-rose-pink/40 p-6 sm:p-8"
            >
              <button
                type="button"
                onClick={closeEnvelope}
                className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-soft-pink/60 text-chocolate hover:bg-soft-pink"
                aria-label="Close letter"
              >
                <X className="h-4 w-4" />
              </button>

              <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-cherry-red uppercase">
                {active.title}
              </p>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: unfolded ? 1 : 0, y: unfolded ? 0 : 12 }}
                transition={{ duration: 0.45 }}
                className="mt-4 space-y-3 font-hand text-xl leading-relaxed text-chocolate sm:text-2xl"
              >
                <p>{formatText(active.greeting, config)}</p>
                <p>{formatText(active.body, config)}</p>
                <p className="pt-3 text-right text-cherry-red">
                  {formatText(active.closing, config)}
                  <br />
                  <span className="font-bold">{config.signature || config.senderName}</span>
                </p>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </ChapterShell>
  );
}
