import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Lock, Sparkles } from 'lucide-react';
import { useStoryStore } from '../store/useStoryStore';
import { audioEngine } from '../engines/audioEngine';

const TYPING_LINES = [
  'Establishing secure connection...',
  'Searching for someone special...',
  'Target located.',
  'Delivering confidential message...',
];

export function InvitationChapter() {
  const config = useStoryStore((s) => s.config);
  const nextChapter = useStoryStore((s) => s.nextChapter);
  const [lineIndex, setLineIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [completedLines, setCompletedLines] = useState<string[]>([]);
  const [showEnvelope, setShowEnvelope] = useState(false);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    if (lineIndex >= TYPING_LINES.length) {
      const t = window.setTimeout(() => setShowEnvelope(true), 420);
      return () => window.clearTimeout(t);
    }

    const current = TYPING_LINES[lineIndex];
    if (charIndex < current.length) {
      const t = window.setTimeout(() => setCharIndex((c) => c + 1), 36);
      return () => window.clearTimeout(t);
    }

    const t = window.setTimeout(() => {
      setCompletedLines((prev) => [...prev, current]);
      setLineIndex((l) => l + 1);
      setCharIndex(0);
    }, 520);
    return () => window.clearTimeout(t);
  }, [lineIndex, charIndex]);

  const handleOpen = () => {
    if (opening) return;
    audioEngine.unlock();
    audioEngine.playSfx('wax-break');
    setOpening(true);
    window.setTimeout(() => audioEngine.playSfx('envelope-open'), 280);
    window.setTimeout(() => audioEngine.playSfx('sparkle'), 540);
    window.setTimeout(() => nextChapter(), 1350);
  };

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#0a0609] px-5 py-10 text-cream">
      {/* Subtle radial glow behind envelope */}
      <motion.div
        animate={{ opacity: showEnvelope ? 0.55 : 0.1, scale: opening ? 2.4 : 1 }}
        transition={{ duration: 1.1 }}
        className="pointer-events-none absolute h-[380px] w-[380px] rounded-full bg-rose-pink/35 blur-[100px]"
      />

      {/* Skip typing helper on tap */}
      {!showEnvelope && (
        <button
          type="button"
          onClick={() => {
            setCompletedLines(TYPING_LINES);
            setLineIndex(TYPING_LINES.length);
            setShowEnvelope(true);
          }}
          className="fixed right-4 bottom-4 z-20 font-mono text-[11px] tracking-widest text-cream/40 uppercase hover:text-cream/80"
        >
          skip intro
        </button>
      )}

      {/* Terminal typing sequence */}
      <AnimatePresence>
        {!opening && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            className={`z-10 mb-8 w-full max-w-md space-y-2 font-mono text-xs sm:text-sm ${
              showEnvelope ? 'opacity-65' : 'opacity-100'
            }`}
          >
            {completedLines.map((line, i) => (
              <p key={i} className="flex items-center gap-2 text-rose-pink/85">
                <span className="text-mint-green">&gt;</span>
                <span>{line}</span>
              </p>
            ))}
            {lineIndex < TYPING_LINES.length && (
              <p className="flex items-center gap-2 text-cream">
                <span className="text-mint-green">&gt;</span>
                <span>
                  {TYPING_LINES[lineIndex].slice(0, charIndex)}
                  <span className="ml-0.5 inline-block h-4 w-2 animate-blink bg-rose-pink align-middle" />
                </span>
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Glowing confidential envelope */}
      <AnimatePresence>
        {showEnvelope && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 24 }}
            animate={{ opacity: 1, scale: opening ? 1.08 : 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="relative z-10 flex w-full max-w-sm flex-col items-center gap-6"
          >
            <div className="relative w-full">
              {/* Envelope body */}
              <div className="relative mx-auto aspect-[1.55/1] w-full max-w-[330px] overflow-visible rounded-2xl border border-soft-pink/40 bg-gradient-to-br from-[#fff5eb] via-[#ffe8ee] to-[#ffd6e0] shadow-[0_24px_60px_rgba(255,143,171,0.35)]">
                {/* Envelope bottom triangles */}
                <svg viewBox="0 0 330 212" className="absolute inset-0 h-full w-full rounded-2xl">
                  <polygon points="0,212 165,108 330,212" fill="#f9d5df" />
                  <polygon points="0,0 165,112 0,212" fill="#fde3ea" opacity="0.7" />
                  <polygon points="330,0 165,112 330,212" fill="#f6c7d5" opacity="0.7" />
                </svg>

                {/* Letter peeking out when opening */}
                <motion.div
                  initial={{ y: 0, opacity: 0 }}
                  animate={opening ? { y: -72, opacity: 1 } : { y: 0, opacity: 0 }}
                  transition={{ duration: 0.7, delay: 0.25, ease: 'easeOut' }}
                  className="absolute inset-x-5 top-5 bottom-4 flex flex-col items-center justify-center rounded-xl border border-chocolate/15 bg-cream p-3 text-center text-chocolate shadow-lg"
                >
                  <Sparkles className="mb-1 h-5 w-5 text-warm-gold" />
                  <p className="font-hand text-xl">Secret mission unlocked…</p>
                </motion.div>

                {/* Animated top flap */}
                <motion.div
                  style={{ transformOrigin: 'top center', perspective: 600 }}
                  animate={{ rotateX: opening ? 165 : 0 }}
                  transition={{ duration: 0.65, ease: 'easeInOut' }}
                  className="absolute inset-x-0 top-0 z-10 h-[58%]"
                >
                  <svg viewBox="0 0 330 124" className="h-full w-full drop-shadow-md">
                    <polygon points="0,0 330,0 165,120" fill="#fff0e6" stroke="#e8bac7" strokeWidth="1.5" />
                  </svg>
                </motion.div>

                {/* Confidential badge & recipient */}
                <motion.div
                  animate={{ opacity: opening ? 0 : 1 }}
                  className="relative z-20 flex h-full flex-col items-center justify-end pb-5 text-center text-chocolate"
                >
                  <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-cherry-red/10 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.2em] text-cherry-red uppercase">
                    <Lock className="h-2.5 w-2.5" /> Confidential
                  </span>
                  <p className="font-hand text-2xl font-bold text-chocolate">
                    For {config.recipientName} only
                  </p>
                  <p className="mt-0.5 text-xs text-chocolate/70">
                    Someone has something important to tell you.
                  </p>
                </motion.div>

                {/* Red heart wax seal */}
                <motion.button
                  type="button"
                  onClick={handleOpen}
                  animate={
                    opening
                      ? { scale: [1, 1.35, 0], rotate: [0, 18, -25], opacity: [1, 1, 0] }
                      : { scale: [1, 1.06, 1] }
                  }
                  transition={opening ? { duration: 0.45 } : { repeat: Infinity, duration: 2.2 }}
                  className="absolute top-[49%] left-1/2 z-30 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#ffb3c1]/50 bg-gradient-to-br from-romantic-red to-cherry-red shadow-[0_6px_18px_rgba(185,28,60,0.65)]"
                  aria-label="Break wax seal and open envelope"
                >
                  <Heart className="h-7 w-7 fill-soft-pink text-soft-pink" />
                </motion.button>
              </div>

              {/* Burst particles when opened */}
              {opening && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  {Array.from({ length: 20 }).map((_, i) => {
                    const angle = (i / 20) * Math.PI * 2;
                    const dist = 110 + (i % 3) * 45;
                    return (
                      <motion.span
                        key={i}
                        initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                        animate={{
                          x: Math.cos(angle) * dist,
                          y: Math.sin(angle) * dist - 30,
                          scale: 0,
                          opacity: 0,
                        }}
                        transition={{ duration: 0.95, ease: 'easeOut' }}
                        className="absolute h-2.5 w-2.5 rounded-full"
                        style={{
                          backgroundColor:
                            i % 3 === 0 ? '#FFD700' : i % 2 === 0 ? '#FF8FAB' : '#FFF5EB',
                        }}
                      />
                    );
                  })}
                </div>
              )}
            </div>

            {!opening && (
              <motion.button
                type="button"
                onClick={handleOpen}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="btn-kawaii-yes px-8 py-3.5 text-lg"
              >
                Open the secret
              </motion.button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cream wipe transition into Chapter 01 */}
      <AnimatePresence>
        {opening && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 18, opacity: 1 }}
            transition={{ duration: 0.85, delay: 0.55, ease: 'easeIn' }}
            className="pointer-events-none fixed top-1/2 left-1/2 z-50 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cream"
          />
        )}
      </AnimatePresence>
    </div>
  );
}
