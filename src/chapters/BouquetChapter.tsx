import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Maximize2, Minimize2, RotateCcw, Sparkles } from 'lucide-react';
import { BouquetEngine } from '../flowers/animation/BouquetEngine';
import { FallbackCanvas } from '../flowers/FallbackCanvas';
import { BouquetNameFormation } from '../flowers/BouquetNameFormation';
import { useStoryStore } from '../store/useStoryStore';
import { RenderMode } from '../types';
import { audioEngine } from '../engines/audioEngine';
import { resolveBouquetPalette, speciesToBouquetType } from '../utils/personalize';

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

export function BouquetChapter() {
  const config = useStoryStore((s) => s.config);
  const nextChapter = useStoryStore((s) => s.nextChapter);
  const discoverEasterEgg = useStoryStore((s) => s.discoverEasterEgg);

  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<BouquetEngine | null>(null);
  const [webglOk, setWebglOk] = useState(true);
  const [renderMode, setRenderMode] = useState<RenderMode>('ascii');
  const [formed, setFormed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [flowerTaps, setFlowerTaps] = useState(0);

  const resolvedPalette = useMemo(() => resolveBouquetPalette(config), [config]);
  const bouquetType = speciesToBouquetType(config.bouquetCustomization.species);
  const bouquetScale = config.bouquetCustomization.size ?? 1.0;

  const handleTelemetry = useCallback(() => {
    // Keep telemetry silent on recipient-facing screen
  }, []);

  const handleFormationComplete = useCallback(() => {
    setFormed(true);
    audioEngine.playSfx('sparkle');
  }, []);

  useEffect(() => {
    if (!hasWebGL()) {
      setWebglOk(false);
      return;
    }
    const container = containerRef.current;
    if (!container) return;

    try {
      const engine = new BouquetEngine(
        container,
        config.palette,
        bouquetType,
        {
          onTelemetry: handleTelemetry,
          onFormationComplete: handleFormationComplete,
          onFlowerTap: () => {
            audioEngine.playSfx('sparkle');
            setFlowerTaps((c) => {
              const next = c + 1;
              if (next === 3) {
                discoverEasterEgg(
                  'bouquet-butterfly',
                  'A flutter of glowing butterflies lifted gently off the petals.'
                );
              }
              return next;
            });
          },
          onDoubleBloom: () => audioEngine.playSfx('magic'),
        },
        resolvedPalette,
        bouquetScale
      );
      engineRef.current = engine;
      return () => {
        engine.dispose();
        engineRef.current = null;
      };
    } catch {
      setWebglOk(false);
    }
  }, [
    bouquetScale,
    bouquetType,
    config.palette,
    discoverEasterEgg,
    handleFormationComplete,
    handleTelemetry,
    resolvedPalette,
  ]);

  const toggleMode = () => {
    const next: RenderMode = renderMode === 'ascii' ? 'particles' : 'ascii';
    setRenderMode(next);
    engineRef.current?.setRenderMode(next);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const handleReplay = () => {
    setFormed(false);
    engineRef.current?.playFormation();
  };

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-black text-cream">
      {/* 3D ASCII Bouquet Canvas or 2D fallback */}
      {webglOk ? (
        <div ref={containerRef} className="h-full w-full" />
      ) : (
        <FallbackCanvas paletteId={config.palette} onComplete={handleFormationComplete} />
      )}

      {/* Personalised Recipient Name Formation floating above the blossomed bouquet */}
      <div className="pointer-events-none fixed inset-x-0 top-14 z-20 flex justify-center px-4 sm:top-16">
        <BouquetNameFormation
          name={config.recipientName}
          style={config.bouquetCustomization.nameStyle}
          color={config.bouquetCustomization.nameColor}
          active={formed}
        />
      </div>

      {/* Gentle butterflies drifting around the flowers after bloom */}
      {formed &&
        [0, 1, 2, 3].map((b) => (
          <motion.svg
            key={b}
            viewBox="0 0 24 24"
            className="pointer-events-none fixed h-5 w-5 text-soft-pink/85 drop-shadow-[0_0_8px_rgba(255,143,171,0.9)]"
            initial={{ x: b % 2 === 0 ? '18vw' : '78vw', y: '62vh', opacity: 0 }}
            animate={{
              x: [
                b % 2 === 0 ? '16vw' : '76vw',
                b % 2 === 0 ? '38vw' : '58vw',
                b % 2 === 0 ? '24vw' : '74vw',
              ],
              y: ['64vh', '30vh', '54vh'],
              opacity: [0, 0.92, 0.8],
            }}
            transition={{ repeat: Infinity, duration: 9 + b * 2.2, ease: 'easeInOut' }}
          >
            <path
              fill="currentColor"
              d="M12 12 C8 5 2 6 3 12 C2 16 7 18 12 13 C17 18 22 16 21 12 C22 6 16 5 12 12 Z"
            />
          </motion.svg>
        ))}

      {/* Minimal utility controls */}
      <div className="fixed bottom-5 right-4 z-30 flex items-center gap-2">
        <button
          type="button"
          onClick={toggleMode}
          className="rounded-full border border-white/20 bg-black/55 px-3 py-2 text-[11px] font-medium tracking-wider text-cream/85 backdrop-blur-md hover:bg-black/80"
        >
          {renderMode === 'ascii' ? 'ASCII' : 'Petals'}
        </button>
        <button
          type="button"
          onClick={handleReplay}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/55 text-cream/85 backdrop-blur-md hover:bg-black/80"
          aria-label="Replay bloom"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={toggleFullscreen}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/55 text-cream/85 backdrop-blur-md hover:bg-black/80"
          aria-label="Toggle fullscreen"
        >
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>
      </div>

      {/* Subtle reveal shortcut during opening bloom */}
      {!formed && (
        <button
          type="button"
          onClick={() => engineRef.current?.skipToComplete()}
          className="fixed bottom-6 left-5 z-30 text-xs tracking-wider text-cream/55 hover:text-cream"
        >
          Reveal now
        </button>
      )}

      {/* Intimate poetic overlay once bouquet blooms */}
      <AnimatePresence>
        {formed && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.0, delay: 0.4 }}
            className="pointer-events-none fixed inset-x-0 bottom-14 z-20 flex flex-col items-center px-6 text-center sm:bottom-10"
          >
            <div className="pointer-events-auto max-w-md space-y-1.5 rounded-3xl border border-white/10 bg-black/45 px-6 py-4 backdrop-blur-md">
              <p className="font-hand text-xl text-cream/95 sm:text-2xl">
                Real flowers may wilt someday…
              </p>
              <p className="font-hand text-xl text-soft-pink sm:text-2xl">
                So here are some that stay for you, always.
              </p>
              <p className="text-[11px] text-cream/50">
                Drag to turn · Pinch to zoom · Tap the blooms
              </p>
              <button
                type="button"
                onClick={nextChapter}
                className="btn-kawaii-yes mt-2.5 px-7 py-2.5 text-sm"
              >
                <Sparkles className="h-4 w-4" /> One last moment
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
