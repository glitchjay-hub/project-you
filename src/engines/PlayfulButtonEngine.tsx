import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PlayfulButtonMode } from '../types';
import { audioEngine } from './audioEngine';

interface PlayfulButtonProps {
  mode: PlayfulButtonMode;
  yesLabel?: string;
  noLabel?: string;
  onYes: () => void;
  onPlayfulReaction?: (count: number, stageLabel: string) => void;
  /** After playful attempts conclude, should a subtle real decline/leave option appear? */
  allowGracefulExit?: boolean;
  onExit?: () => void;
  className?: string;
}

interface Shard {
  id: number;
  x: number;
  y: number;
  r: number;
  size: number;
  color: string;
}

const MODE_META: Record<
  PlayfulButtonMode,
  { reaction: string; transformedLabel?: string; maxAttempts: number }
> = {
  'random-displacement': { reaction: 'Hey! Where are you going?', maxAttempts: 4 },
  'cursor-avoidance': { reaction: "You're not even a little curious?", maxAttempts: 4 },
  'progressive-shrink': { reaction: 'Notice anything changing? Hehe.', maxAttempts: 4 },
  'opposite-enlarge': { reaction: 'YES is feeling pretty confident today.', maxAttempts: 4 },
  'glass-shatter': { reaction: 'Oops... definitely an accident.', maxAttempts: 2 },
  'pixel-disintegrate': { reaction: 'ERROR: Button dissolved into pixels!', maxAttempts: 1 },
  'magical-transform': {
    reaction: 'Abracadabra! Fixed it for you.',
    transformedLabel: 'Continue the mystery ✨',
    maxAttempts: 1,
  },
  'black-hole': { reaction: 'Whoa! A tiny black hole ate that button!', maxAttempts: 1 },
  'gravity-reversal': { reaction: 'Oh no! Gravity broke! Catch it!', maxAttempts: 1 },
  'balloon-float': { reaction: 'Up, up, and away!', maxAttempts: 1 },
  'mascot-steal': { reaction: 'Yoink! This button belongs to Mochi now.', maxAttempts: 1 },
  'mascot-eat': { reaction: 'Sorry… I thought it was a cookie.', maxAttempts: 3 },
  'portal-teleport': { reaction: 'It jumped through a portal!', maxAttempts: 2 },
  'ice-freeze': { reaction: 'Brrr! Frozen solid… *bonk!*', maxAttempts: 2 },
  'rocket-launch': { reaction: '3… 2… 1… liftoff!', maxAttempts: 1 },
  'system-malfunction': { reaction: 'System override: hearts deployed.', maxAttempts: 1 },
  'elastic-bounce': { reaction: 'Boing! Super bouncy button!', maxAttempts: 3 },
  'dramatic-zoom': { reaction: 'Wait—why did it run toward the camera?', maxAttempts: 2 },
  'earthquake-shake': { reaction: 'Earthquake! Hold on!', maxAttempts: 2 },
  'floor-fall': { reaction: 'Whoops, trapdoor!', maxAttempts: 1 },
  'split-mini': { reaction: 'Oh no, it multiplied!', maxAttempts: 2 },
  butterflies: { reaction: 'It turned into butterflies!', maxAttempts: 1 },
  'paper-airplane': { reaction: 'Folded and flown away!', maxAttempts: 1 },
  'wheel-roll': { reaction: 'See ya! Rolling right out of here!', maxAttempts: 1 },
  'tail-carry': { reaction: 'Mochi swept it away with his tail!', maxAttempts: 1 },
};

export function PlayfulButtonPair({
  mode,
  yesLabel = 'Yes!',
  noLabel = 'No',
  onYes,
  onPlayfulReaction,
  allowGracefulExit = false,
  onExit,
  className = '',
}: PlayfulButtonProps) {
  const [attempts, setAttempts] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [noScale, setNoScale] = useState(1);
  const [yesScale, setYesScale] = useState(1);
  const [cracked, setCracked] = useState(false);
  const [frozen, setFrozen] = useState(false);
  const [gone, setGone] = useState(false);
  const [transformed, setTransformed] = useState(false);
  const [shards, setShards] = useState<Shard[]>([]);
  const [miniButtons, setMiniButtons] = useState<number[]>([]);
  const [portalFlash, setPortalFlash] = useState(false);
  const [cookieBites, setCookieBites] = useState(0);
  const lockRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const meta = MODE_META[mode];

  // Reset state when mode changes
  useEffect(() => {
    setAttempts(0);
    setOffset({ x: 0, y: 0 });
    setNoScale(1);
    setYesScale(1);
    setCracked(false);
    setFrozen(false);
    setGone(false);
    setTransformed(false);
    setShards([]);
    setMiniButtons([]);
    setPortalFlash(false);
    setCookieBites(0);
    lockRef.current = false;
  }, [mode]);

  const spawnShards = useCallback((color: string, count = 14) => {
    setShards(
      Array.from({ length: count }).map((_, i) => ({
        id: Date.now() + i,
        x: (Math.random() - 0.5) * 200,
        y: (Math.random() - 0.25) * 180 + 40,
        r: (Math.random() - 0.5) * 320,
        size: 6 + Math.random() * 12,
        color,
      }))
    );
    window.setTimeout(() => setShards([]), 1200);
  }, []);

  const pickSafeOffset = useCallback(() => {
    const maxW = Math.min(130, (containerRef.current?.clientWidth ?? 300) * 0.34);
    const x = (Math.random() > 0.5 ? 1 : -1) * (40 + Math.random() * Math.max(40, maxW - 40));
    const y = (Math.random() - 0.5) * 76;
    return { x, y };
  }, []);

  const triggerPlayful = useCallback(
    (e?: React.MouseEvent | React.TouchEvent) => {
      if (e) e.preventDefault();
      if (lockRef.current || gone) return;
      if (transformed) {
        onYes();
        return;
      }

      lockRef.current = true;
      window.setTimeout(() => {
        lockRef.current = false;
      }, 240);

      const nextCount = attempts + 1;
      setAttempts(nextCount);
      onPlayfulReaction?.(nextCount, meta.reaction);

      switch (mode) {
        case 'random-displacement':
        case 'cursor-avoidance':
        case 'elastic-bounce':
          audioEngine.playSfx('boing');
          setOffset(pickSafeOffset());
          break;

        case 'progressive-shrink':
        case 'opposite-enlarge':
          audioEngine.playSfx('click');
          setNoScale((s) => Math.max(0.45, s - 0.16));
          setYesScale((s) => Math.min(1.55, s + 0.14));
          break;

        case 'glass-shatter':
          if (!cracked) {
            setCracked(true);
            audioEngine.playSfx('cookie-crack');
          } else {
            audioEngine.playSfx('shatter');
            spawnShards('#FFF5EB', 16);
            setGone(true);
          }
          break;

        case 'ice-freeze':
          if (!frozen) {
            setFrozen(true);
            audioEngine.playSfx('ice-break');
          } else {
            audioEngine.playSfx('ice-break');
            spawnShards('#B8ECFF', 18);
            setGone(true);
          }
          break;

        case 'pixel-disintegrate':
          audioEngine.playSfx('glitch');
          spawnShards('#FF8FAB', 28);
          setGone(true);
          break;

        case 'magical-transform':
          audioEngine.playSfx('magic');
          spawnShards('#FFD700', 14);
          setTransformed(true);
          break;

        case 'mascot-eat': {
          audioEngine.playSfx('cookie-crack');
          const nextBites = cookieBites + 1;
          setCookieBites(nextBites);
          spawnShards('#D9A066', 6);
          if (nextBites >= 3) {
            setGone(true);
          }
          break;
        }

        case 'portal-teleport':
          audioEngine.playSfx('magic');
          setPortalFlash(true);
          setTimeout(() => {
            setOffset(pickSafeOffset());
            setPortalFlash(false);
          }, 260);
          break;

        case 'black-hole':
        case 'gravity-reversal':
        case 'balloon-float':
        case 'mascot-steal':
        case 'rocket-launch':
        case 'floor-fall':
        case 'paper-airplane':
        case 'wheel-roll':
        case 'tail-carry':
        case 'butterflies':
        case 'dramatic-zoom':
        case 'system-malfunction':
          audioEngine.playSfx(
            mode === 'rocket-launch'
              ? 'rocket'
              : mode === 'system-malfunction'
              ? 'glitch'
              : 'magic'
          );
          if (mode === 'butterflies') {
            spawnShards('#CDB4DB', 12);
          }
          setGone(true);
          break;

        case 'earthquake-shake':
          audioEngine.playSfx('boing');
          if (nextCount >= 2) setGone(true);
          break;

        case 'split-mini':
          audioEngine.playSfx('boing');
          if (nextCount === 1) {
            setMiniButtons([1, 2, 3]);
          } else {
            setMiniButtons([]);
            setGone(true);
          }
          break;
      }
    },
    [
      attempts,
      cookieBites,
      cracked,
      frozen,
      gone,
      meta.reaction,
      mode,
      onPlayfulReaction,
      onYes,
      pickSafeOffset,
      spawnShards,
      transformed,
    ]
  );

  // Special hover avoidance only on non-touch desktop hover for cursor-avoidance mode
  const handlePointerEnter = () => {
    if (mode === 'cursor-avoidance' && attempts < 3 && !gone) {
      triggerPlayful();
    }
  };

  const getExitAnimation = () => {
    switch (mode) {
      case 'gravity-reversal':
      case 'balloon-float':
        return { y: -260, rotate: -18, opacity: 0, transition: { duration: 1.0, ease: 'easeIn' } };
      case 'rocket-launch':
        return { y: -420, scale: 0.5, rotate: -5, opacity: 0, transition: { duration: 0.85, ease: 'easeIn' } };
      case 'black-hole':
        return { scale: 0, rotate: 720, opacity: 0, transition: { duration: 0.75, ease: 'easeIn' } };
      case 'mascot-steal':
      case 'tail-carry':
        return { x: 260, rotate: 24, opacity: 0, transition: { duration: 0.7, ease: 'easeIn' } };
      case 'floor-fall':
        return { y: 260, rotate: 42, opacity: 0, transition: { duration: 0.7, ease: 'easeIn' } };
      case 'wheel-roll':
        return { x: 280, rotate: 540, opacity: 0, transition: { duration: 0.85, ease: 'easeInOut' } };
      case 'paper-airplane':
        return { x: 280, y: -140, rotate: -22, scale: 0.3, opacity: 0, transition: { duration: 0.8, ease: 'easeOut' } };
      default:
        return { scale: 0.2, opacity: 0, transition: { duration: 0.4 } };
    }
  };

  return (
    <div ref={containerRef} className={`relative flex w-full flex-col items-center gap-4 ${className}`}>
      <div className="relative flex min-h-[76px] w-full flex-wrap items-center justify-center gap-4 overflow-visible px-2">
        {/* Primary YES Button */}
        <motion.button
          type="button"
          onClick={() => {
            audioEngine.playSfx('click');
            onYes();
          }}
          animate={{ scale: yesScale }}
          whileHover={{ scale: yesScale * 1.05 }}
          whileTap={{ scale: yesScale * 0.95 }}
          transition={{ type: 'spring', stiffness: 320, damping: 18 }}
          className="btn-kawaii-yes z-10 min-h-[48px] px-8 py-3 text-lg"
        >
          {yesLabel}
        </motion.button>

        {/* Playful Secondary Button */}
        <AnimatePresence>
          {!gone && miniButtons.length === 0 && (
            <motion.button
              type="button"
              onClick={triggerPlayful}
              onPointerEnter={handlePointerEnter}
              animate={{
                x: offset.x,
                y: offset.y,
                scale: portalFlash ? 0.1 : noScale,
                opacity: portalFlash ? 0 : 1,
                rotate: mode === 'earthquake-shake' && attempts > 0 ? [-6, 6, -5, 5, 0] : 0,
              }}
              exit={getExitAnimation()}
              transition={{ type: 'spring', stiffness: 360, damping: 20 }}
              style={{
                clipPath:
                  cookieBites === 1
                    ? 'polygon(0 0, 82% 0, 74% 32%, 100% 42%, 100% 100%, 0 100%)'
                    : cookieBites === 2
                    ? 'polygon(0 0, 56% 0, 48% 42%, 68% 60%, 54% 100%, 0 100%)'
                    : undefined,
              }}
              className={`relative min-h-[48px] px-7 py-3 text-base ${
                transformed
                  ? 'btn-kawaii bg-mint-green text-chocolate'
                  : frozen
                  ? 'btn-kawaii border-2 border-sky-300 bg-sky-100/90 text-sky-900 shadow-[0_0_20px_rgba(125,211,252,0.8)]'
                  : 'btn-kawaii-no'
              }`}
            >
              {transformed ? meta.transformedLabel : noLabel}
              {cracked && (
                <svg
                  viewBox="0 0 100 40"
                  className="pointer-events-none absolute inset-0 h-full w-full text-chocolate/70"
                  aria-hidden="true"
                >
                  <path
                    d="M35 0 L42 15 L36 28 L44 40 M42 15 L58 18 M66 0 L58 18 L63 34"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                </svg>
              )}
              {portalFlash && (
                <span className="pointer-events-none absolute -inset-3 rounded-full border-4 border-lavender animate-ping" />
              )}
            </motion.button>
          )}
        </AnimatePresence>

        {/* Mini split buttons */}
        {miniButtons.length > 0 && (
          <div className="flex gap-2">
            {miniButtons.map((id) => (
              <motion.button
                key={id}
                type="button"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                whileTap={{ scale: 0.8 }}
                onClick={triggerPlayful}
                className="btn-kawaii-no px-3 py-1.5 text-xs"
              >
                {noLabel}?
              </motion.button>
            ))}
          </div>
        )}

        {/* Animated shatter / pixel / crumb / butterfly shards */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible">
          {shards.map((s) => (
            <motion.span
              key={s.id}
              initial={{ x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }}
              animate={{ x: s.x, y: s.y, opacity: 0, scale: 0.3, rotate: s.r }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
              className="absolute block rounded-sm border border-chocolate/20"
              style={{ width: s.size, height: s.size, backgroundColor: s.color }}
            />
          ))}
        </div>
      </div>

      {/* Optional respectful exit link (never trapped!) */}
      {allowGracefulExit && attempts >= 2 && onExit && (
        <button
          type="button"
          onClick={onExit}
          className="text-xs font-medium text-chocolate/55 underline underline-offset-4 transition-colors hover:text-chocolate"
        >
          No really, take a break for now
        </button>
      )}
    </div>
  );
}
