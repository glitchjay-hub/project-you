import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flower2, Mail, RotateCcw } from 'lucide-react';
import { Mochi } from '../characters/Mochi/Mochi';
import { FloatingAmbient } from '../components/particles/FloatingAmbient';
import { BouquetEngine } from '../flowers/animation/BouquetEngine';
import { BouquetNameFormation } from '../flowers/BouquetNameFormation';
import { useStoryStore } from '../store/useStoryStore';
import { formatText, resolveBouquetPalette, speciesToBouquetType } from '../utils/personalize';

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export function EndingChapter() {
  const config = useStoryStore((s) => s.config);
  const goToChapter = useStoryStore((s) => s.goToChapter);
  const replayExperience = useStoryStore((s) => s.replayExperience);

  const bgRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [rosePlaced, setRosePlaced] = useState(false);
  const [butterfliesReleased, setButterfliesReleased] = useState(false);

  const resolvedPalette = useMemo(() => resolveBouquetPalette(config), [config]);
  const bouquetType = speciesToBouquetType(config.bouquetCustomization.species);

  // Keep the persistent 3D bouquet glowing gently behind the final message
  useEffect(() => {
    if (!hasWebGL() || !bgRef.current) return;
    let engine: BouquetEngine | null = null;
    try {
      engine = new BouquetEngine(
        bgRef.current,
        config.palette,
        bouquetType,
        {
          onTelemetry: () => {},
          onFormationComplete: () => {},
          onFlowerTap: () => {},
          onDoubleBloom: () => {},
        },
        resolvedPalette,
        config.bouquetCustomization.size * 0.92
      );
      engine.skipToComplete();
    } catch {
      engine = null;
    }
    return () => {
      engine?.dispose();
    };
  }, [bouquetType, config.bouquetCustomization.size, config.palette, resolvedPalette]);

  // Choreographed Mochi goodbye -> place rose -> wave -> dissolve into glowing butterflies
  useEffect(() => {
    const lines = config.mochiFinalLines;
    const timers = lines.map((_, i) =>
      window.setTimeout(() => setStep(i + 1), 900 + i * 1850)
    );
    const totalLineTime = 900 + lines.length * 1850;
    const roseTimer = window.setTimeout(() => setRosePlaced(true), totalLineTime + 600);
    const butterflyTimer = window.setTimeout(
      () => setButterfliesReleased(true),
      totalLineTime + 2000
    );
    return () => {
      timers.forEach(window.clearTimeout);
      window.clearTimeout(roseTimer);
      window.clearTimeout(butterflyTimer);
    };
  }, [config.mochiFinalLines]);

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-black px-5 py-16 text-cream">
      {/* Persistent gentle 3D bouquet backdrop */}
      <div
        ref={bgRef}
        className="pointer-events-none fixed inset-0 opacity-45"
        aria-hidden="true"
      />
      {/* Soft warm vignette */}
      <div
        className="pointer-events-none fixed inset-0 bg-gradient-to-b from-black/65 via-black/35 to-black/80"
        aria-hidden="true"
      />

      <FloatingAmbient variant="petals" count={12} />

      {/* Personalised glowing name high above the bouquet */}
      <div className="pointer-events-none relative z-10 mb-3 w-full max-w-xl">
        <BouquetNameFormation
          name={config.recipientName}
          style={config.bouquetCustomization.nameStyle}
          color={config.bouquetCustomization.nameColor}
          active
          compact
        />
      </div>

      {/* Mochi walking in with a small rose, waving, then disappearing into glowing butterflies */}
      <div className="relative z-10 flex min-h-[195px] flex-col items-center justify-end">
        <AnimatePresence>
          {!butterfliesReleased && (
            <motion.div
              initial={{ x: -90, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ opacity: 0, scale: 0.75, y: -16 }}
              transition={{ duration: 1.6, ease: 'easeInOut' }}
            >
              <Mochi
                costume={rosePlaced ? 'none' : 'gentleman'}
                expression="happy"
                animation={rosePlaced ? 'wave' : 'offer-flower'}
                size={165}
                interactive={false}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* The small rose Mochi leaves beside the bouquet */}
        {rosePlaced && (
          <motion.svg
            initial={{ opacity: 0, y: -12, scale: 0.6 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7 }}
            viewBox="0 0 60 60"
            className="mt-1 h-12 w-12 drop-shadow-[0_0_16px_rgba(255,143,171,0.75)]"
            aria-label="A rose left beside the bouquet"
          >
            <path d="M30 28 L30 54" stroke="#3d8f56" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M30 42 Q18 36 16 30 Q24 32 30 40 Z" fill="#4BA36E" />
            <circle cx="30" cy="20" r="11" fill="#E63946" />
            <path d="M24 20 Q30 12 36 20 Q30 26 25 22" fill="none" stroke="#FFD6E0" strokeWidth="1.6" strokeLinecap="round" />
          </motion.svg>
        )}

        {/* Glowing butterflies rising where Mochi stood */}
        {butterfliesReleased &&
          Array.from({ length: 12 }).map((_, i) => (
            <motion.svg
              key={i}
              viewBox="0 0 24 24"
              initial={{ x: (i - 5.5) * 8, y: -40, opacity: 1, scale: 0.8 }}
              animate={{
                x: (i - 5.5) * 34 + Math.sin(i) * 45,
                y: -220 - (i % 4) * 36,
                opacity: 0,
                scale: 1.25,
                rotate: (i % 2 === 0 ? 1 : -1) * 32,
              }}
              transition={{ duration: 3.4, delay: i * 0.08, ease: 'easeOut' }}
              className="pointer-events-none absolute bottom-12 h-6 w-6 text-soft-pink drop-shadow-[0_0_10px_rgba(255,143,171,0.95)]"
            >
              <path
                fill="currentColor"
                d="M12 12 C8 5 2 6 3 12 C2 16 7 18 12 13 C17 18 22 16 21 12 C22 6 16 5 12 12 Z"
              />
            </motion.svg>
          ))}
      </div>

      {/* Mochi's quiet goodbye dialogue */}
      <AnimatePresence mode="wait">
        {!butterfliesReleased && (
          <motion.div
            key="mochi-lines"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -12 }}
            className="relative z-10 mt-4 max-w-md space-y-2 text-center font-hand text-xl leading-relaxed text-cream/95 sm:text-2xl"
          >
            {config.mochiFinalLines.slice(0, step).map((line, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={i === 3 ? 'text-soft-pink' : ''}
              >
                {formatText(line, config)}
              </motion.p>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Final romantic handwritten message (no developer references or technical UI!) */}
      <AnimatePresence>
        {butterfliesReleased && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.4, ease: 'easeOut' }}
            className="relative z-10 mt-5 w-full max-w-lg space-y-3 rounded-3xl border border-soft-pink/25 bg-black/45 px-7 py-8 text-center backdrop-blur-md"
          >
            {config.finalMessageLines.map((line, i) => {
              const isTitle = i === 0;
              const isClosing = i === config.finalMessageLines.length - 1;
              return (
                <motion.p
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.45 }}
                  className={
                    isTitle
                      ? 'font-display text-4xl font-bold text-soft-pink sm:text-5xl'
                      : isClosing
                      ? 'pt-3 font-serif text-lg italic text-warm-gold/95'
                      : 'font-hand text-xl leading-relaxed text-cream/95 sm:text-2xl'
                  }
                >
                  {formatText(line, config)}
                </motion.p>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle timeless controls */}
      <div className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => goToChapter('bouquet')}
          className="btn-kawaii border border-white/25 bg-black/50 px-5 py-2.5 text-sm text-cream backdrop-blur-md hover:bg-black/75"
        >
          <Flower2 className="h-4 w-4 text-soft-pink" /> View bouquet
        </button>
        <button
          type="button"
          onClick={() => goToChapter('letters')}
          className="btn-kawaii border border-white/20 bg-black/45 px-5 py-2.5 text-sm text-cream/90 backdrop-blur-md hover:bg-black/75"
        >
          <Mail className="h-4 w-4" /> Open letters
        </button>
        <button
          type="button"
          onClick={replayExperience}
          className="btn-kawaii border border-white/15 bg-transparent px-5 py-2.5 text-sm text-cream/75 hover:bg-white/10"
        >
          <RotateCcw className="h-4 w-4" /> Replay
        </button>
      </div>
    </div>
  );
}
