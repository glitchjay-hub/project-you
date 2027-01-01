import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { MochiAnimation, MochiCostume, MochiExpression } from '../../types';
import { MochiFace } from './MochiFace';
import { MochiCostumeBack, MochiCostumeBody, MochiCostumeHead } from './MochiCostumes';
import { useStoryStore } from '../../store/useStoryStore';
import { audioEngine } from '../../engines/audioEngine';

interface MochiProps {
  expression?: MochiExpression;
  animation?: MochiAnimation;
  costume?: MochiCostume;
  size?: number;
  className?: string;
  holdingEnvelope?: boolean;
  holdingHammer?: boolean;
  holdingBasket?: boolean;
  onClick?: () => void;
  interactive?: boolean;
}

const ANIM_VARIANTS = {
  idle: {
    y: [0, -4, 0],
    rotate: [0, 0.8, 0, -0.8, 0],
    scaleY: [1, 1.02, 1],
    transition: { repeat: Infinity, duration: 3.4, ease: 'easeInOut' },
  },
  walk: {
    x: [-6, 6, -6],
    y: [0, -5, 0],
    rotate: [-3, 3, -3],
    transition: { repeat: Infinity, duration: 0.75, ease: 'easeInOut' },
  },
  run: {
    x: [-10, 10, -10],
    y: [0, -10, 0],
    rotate: [-8, 8, -8],
    transition: { repeat: Infinity, duration: 0.42, ease: 'easeInOut' },
  },
  jump: {
    y: [0, -24, 0],
    scaleY: [0.95, 1.08, 0.94, 1],
    transition: { repeat: Infinity, duration: 0.7, ease: 'easeOut' },
  },
  sit: {
    y: [4, 5, 4],
    scaleY: [0.96, 0.98, 0.96],
    transition: { repeat: Infinity, duration: 3, ease: 'easeInOut' },
  },
  sleep: {
    scaleY: [1, 1.04, 1],
    y: [6, 8, 6],
    rotate: [5, 6, 5],
    transition: { repeat: Infinity, duration: 3.2, ease: 'easeInOut' },
  },
  wave: {
    rotate: [-3, 4, -3],
    y: [0, -5, 0],
    transition: { repeat: Infinity, duration: 1.4, ease: 'easeInOut' },
  },
  laugh: {
    y: [0, -7, 0, -5, 0],
    scale: [1, 1.04, 0.98, 1.03, 1],
    transition: { repeat: Infinity, duration: 0.55, ease: 'easeInOut' },
  },
  blush: {
    rotate: [-2.5, 2.5, -2.5],
    scale: [1, 1.03, 1],
    transition: { repeat: Infinity, duration: 1.6, ease: 'easeInOut' },
  },
  cry: {
    x: [-2, 2, -2],
    y: [0, 3, 0],
    transition: { repeat: Infinity, duration: 0.35, ease: 'linear' },
  },
  confused: {
    rotate: [-8, -6, -8],
    transition: { repeat: Infinity, duration: 2.2, ease: 'easeInOut' },
  },
  suspicious: {
    x: [-4, 4, -4],
    rotate: [-2, 2, -2],
    transition: { repeat: Infinity, duration: 2.4, ease: 'easeInOut' },
  },
  surprised: {
    y: [0, -14, 0],
    scale: [1, 1.09, 1],
    transition: { duration: 0.45, ease: 'easeOut' },
  },
  mischievous: {
    rotate: [-3, 3, -3],
    y: [0, -3, 0],
    transition: { repeat: Infinity, duration: 1.2, ease: 'easeInOut' },
  },
  facepalm: {
    rotate: [4, 7, 4],
    y: [2, 4, 2],
    transition: { repeat: Infinity, duration: 2, ease: 'easeInOut' },
  },
  dance: {
    rotate: [-10, 10, -10],
    y: [0, -12, 0, -12, 0],
    scaleX: [1, -1, 1],
    transition: { repeat: Infinity, duration: 1.3, ease: 'easeInOut' },
  },
  celebrate: {
    y: [0, -22, 0],
    rotate: [-7, 7, -7],
    scale: [1, 1.07, 1],
    transition: { repeat: Infinity, duration: 0.65, ease: 'easeInOut' },
  },
  grab: {
    x: [0, 8, 0],
    rotate: [0, 8, 0],
    transition: { repeat: Infinity, duration: 0.8 },
  },
  push: {
    x: [0, 10, 0],
    rotate: [0, 10, 0],
    transition: { repeat: Infinity, duration: 1.0, ease: 'easeInOut' },
  },
  eat: {
    y: [0, 4, 0],
    scaleY: [1, 0.94, 1.02, 1],
    transition: { repeat: Infinity, duration: 0.55 },
  },
  'carry-envelope': {
    y: [0, -4, 0],
    rotate: [-1.5, 1.5, -1.5],
    transition: { repeat: Infinity, duration: 2.8, ease: 'easeInOut' },
  },
  'cast-spell': {
    y: [0, -9, 0],
    rotate: [-4, 5, -4],
    transition: { repeat: Infinity, duration: 1.1, ease: 'easeInOut' },
  },
  'offer-flower': {
    y: [0, -3, 0],
    rotate: [0, 3, 0],
    transition: { repeat: Infinity, duration: 2.6, ease: 'easeInOut' },
  },
  hide: {
    y: [46, 42, 46],
    transition: { repeat: Infinity, duration: 2.6, ease: 'easeInOut' },
  },
  peek: {
    y: [28, 18, 28],
    rotate: [-2, 2, -2],
    transition: { repeat: Infinity, duration: 2.6, ease: 'easeInOut' },
  },
};

export function Mochi({
  expression = 'idle',
  animation = 'idle',
  costume = 'none',
  size = 160,
  className = '',
  holdingEnvelope = false,
  holdingHammer = false,
  holdingBasket = false,
  onClick,
  interactive = true,
}: MochiProps) {
  const [blinking, setBlinking] = useState(false);
  const [tapCount, setTapCount] = useState(0);
  const [tailJump, setTailJump] = useState(false);
  const discoverEasterEgg = useStoryStore((s) => s.discoverEasterEgg);
  const config = useStoryStore((s) => s.config);

  // Natural blinking loop
  useEffect(() => {
    const schedule = () => {
      const delay = 2600 + Math.random() * 2800;
      return window.setTimeout(() => {
        setBlinking(true);
        window.setTimeout(() => setBlinking(false), 140);
        timer = schedule();
      }, delay);
    };
    let timer = schedule();
    return () => window.clearTimeout(timer);
  }, []);

  const handleTap = () => {
    if (!interactive) {
      onClick?.();
      return;
    }
    const next = tapCount + 1;
    setTapCount(next);
    audioEngine.playSfx('click');
    if (next === 3) {
      discoverEasterEgg('mochi-blush', 'Mochi: "H-hey! Stop poking me, I\'m blushing!"');
    } else if (next === 6) {
      discoverEasterEgg('mochi-secret', "Mochi: \"Shhh… don't tell anyone, but you're my favourite mission.\"");
      setTapCount(0);
    }
    onClick?.();
  };

  const handleTailClick = (e: React.MouseEvent) => {
    if (!interactive) return;
    e.stopPropagation();
    setTailJump(true);
    audioEngine.playSfx('boing');
    discoverEasterEgg('mochi-tail', 'Boing! You startled Mochi by touching his fluffy tail!');
    window.setTimeout(() => setTailJump(false), 550);
  };

  const effectiveExpression: MochiExpression = tapCount >= 3 ? 'blush' : expression;

  return (
    <motion.div
      className={`relative inline-flex select-none items-end justify-center ${interactive ? 'cursor-pointer' : ''} ${className}`}
      style={{ width: size, height: size }}
      animate={tailJump ? { y: [0, -34, 0], rotate: [0, -8, 6, 0] } : ANIM_VARIANTS[animation]}
      onClick={handleTap}
      role="img"
      aria-label={`Mochi the red panda wearing ${costume} costume looking ${effectiveExpression}`}
      whileTap={interactive ? { scale: 0.94 } : undefined}
    >
      <svg viewBox="0 0 170 170" className="h-full w-full overflow-visible drop-shadow-[0_12px_18px_rgba(99,45,56,0.22)]">
        {/* Fluffy striped tail (clickable Easter egg!) */}
        <motion.g
          transform="translate(36, 118)"
          animate={{ rotate: [-6, 12, -6] }}
          transition={{ repeat: Infinity, duration: animation === 'celebrate' || animation === 'dance' ? 0.45 : 2.1, ease: 'easeInOut' }}
          style={{ transformOrigin: '10px 10px' }}
          onClick={handleTailClick}
          className="cursor-pointer"
        >
          <path
            d="M8 12 C-22 24 -36 -6 -16 -24 C-2 -34 12 -14 14 6 Z"
            fill="#D96B38"
            stroke="#632D38"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Stripes */}
          <path d="M-16 8 Q-4 2 2 14" fill="none" stroke="#632D38" strokeWidth="6" strokeLinecap="round" opacity="0.82" />
          <path d="M-21 -7 Q-9 -12 -3 1" fill="none" stroke="#632D38" strokeWidth="5.5" strokeLinecap="round" opacity="0.82" />
          <path d="M-15 -22 Q-8 -25 -5 -18" fill="none" stroke="#FFF5EB" strokeWidth="5" strokeLinecap="round" opacity="0.92" />
        </motion.g>

        <MochiCostumeBack costume={costume} />

        {/* Little dark chocolate feet */}
        <ellipse cx="62" cy="153" rx="12" ry="7.5" fill="#632D38" />
        <ellipse cx="98" cy="153" rx="12" ry="7.5" fill="#632D38" />

        {/* Chubby rounded body */}
        <ellipse cx="80" cy="128" rx="37" ry="29" fill="#D96B38" stroke="#632D38" strokeWidth="2.6" />
        {/* Warm dark tummy patch */}
        <ellipse cx="80" cy="134" rx="22" ry="18" fill="#592832" opacity="0.88" />
        {/* Soft cream chest fluff */}
        <path d="M64 114 Q80 128 96 114 Q88 122 80 122 Q72 122 64 114 Z" fill="#FFF5EB" />

        <MochiCostumeBody costume={costume} />

        {/* Rounded red panda ears with cream fluff */}
        <g>
          <circle cx="48" cy="48" r="14" fill="#D96B38" stroke="#632D38" strokeWidth="2.6" />
          <circle cx="48" cy="48" r="8.5" fill="#FFF5EB" />
          <circle cx="48" cy="48" r="4.5" fill="#FF8FAB" opacity="0.55" />
          <circle cx="112" cy="48" r="14" fill="#D96B38" stroke="#632D38" strokeWidth="2.6" />
          <circle cx="112" cy="48" r="8.5" fill="#FFF5EB" />
          <circle cx="112" cy="48" r="4.5" fill="#FF8FAB" opacity="0.55" />
        </g>

        {/* Big adorable head */}
        <ellipse cx="80" cy="78" rx="43" ry="37" fill="#E07642" stroke="#632D38" strokeWidth="2.6" />
        {/* Cream face mask markings */}
        <path
          d="M42 78 C42 62 56 54 68 62 C74 66 86 66 92 62 C104 54 118 62 118 78 C118 98 100 109 80 109 C60 109 42 98 42 78 Z"
          fill="#FFF5EB"
          opacity="0.96"
        />
        {/* Cute red-brown teardrop cheek markings */}
        <path d="M46 84 Q53 96 58 104 Q49 102 44 92 Z" fill="#C9592C" opacity="0.72" />
        <path d="M114 84 Q107 96 102 104 Q111 102 116 92 Z" fill="#C9592C" opacity="0.72" />
        {/* Forehead cream eyebrow tufts */}
        <ellipse cx="64" cy="61" rx="6" ry="3.2" fill="#FFF5EB" />
        <ellipse cx="96" cy="61" rx="6" ry="3.2" fill="#FFF5EB" />

        {/* Expressive Face */}
        <MochiFace expression={effectiveExpression} blinking={blinking} extraBlush={tapCount >= 3 ? 2 : 0} />

        {/* Left Paw */}
        <motion.ellipse
          cx="44"
          cy={animation === 'wave' ? 104 : 122}
          rx="10"
          ry="13"
          fill="#632D38"
          animate={
            animation === 'wave'
              ? { rotate: [-28, 12, -28], y: [0, -8, 0] }
              : animation === 'celebrate'
              ? { y: [-12, -20, -12], rotate: [-25, -40, -25] }
              : animation === 'facepalm'
              ? { x: [0, 18], y: [0, -40] }
              : { rotate: [0, 6, 0] }
          }
          transition={{ repeat: Infinity, duration: animation === 'wave' ? 0.6 : 2.2, ease: 'easeInOut' }}
          style={{ transformOrigin: '44px 122px' }}
        />

        {/* Right Paw */}
        <motion.ellipse
          cx="116"
          cy={animation === 'celebrate' ? 104 : 122}
          rx="10"
          ry="13"
          fill="#632D38"
          animate={
            animation === 'celebrate'
              ? { y: [-12, -20, -12], rotate: [25, 40, 25] }
              : animation === 'push'
              ? { x: [0, 12, 0] }
              : { rotate: [0, -6, 0] }
          }
          transition={{ repeat: Infinity, duration: animation === 'celebrate' ? 0.6 : 2.2, ease: 'easeInOut' }}
          style={{ transformOrigin: '116px 122px' }}
        />

        {/* Optional prop: sealed envelope */}
        {holdingEnvelope && (
          <g transform="translate(56, 114) rotate(-6)">
            <rect x="0" y="0" width="48" height="30" rx="5" fill="#FFF5EB" stroke="#632D38" strokeWidth="2.2" />
            <path d="M2 2 L24 18 L46 2" fill="#FFD6E0" stroke="#632D38" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="24" cy="17" r="5" fill="#E63946" stroke="#632D38" strokeWidth="1.2" />
          </g>
        )}

        {/* Optional prop: tiny toy hammer */}
        {holdingHammer && (
          <motion.g
            transform="translate(114, 96)"
            animate={{ rotate: [-35, 25, -35] }}
            transition={{ repeat: Infinity, duration: 0.48 }}
            style={{ transformOrigin: '4px 30px' }}
          >
            <rect x="0" y="4" width="6" height="30" rx="3" fill="#B56E4C" stroke="#632D38" strokeWidth="1.6" />
            <rect x="-12" y="-8" width="30" height="16" rx="5" fill="#FF8FAB" stroke="#632D38" strokeWidth="2" />
          </motion.g>
        )}

        {/* Optional prop: woven basket */}
        {holdingBasket && (
          <g transform="translate(42, 118)">
            <path d="M4 12 Q38 -6 72 12" fill="none" stroke="#8C5A3C" strokeWidth="3.5" />
            <path d="M0 12 L76 12 L66 38 L10 38 Z" fill="#D9A066" stroke="#632D38" strokeWidth="2.2" strokeLinejoin="round" />
            <line x1="16" y1="12" x2="20" y2="38" stroke="#632D38" strokeWidth="1.2" opacity="0.45" />
            <line x1="38" y1="12" x2="38" y2="38" stroke="#632D38" strokeWidth="1.2" opacity="0.45" />
            <line x1="60" y1="12" x2="56" y2="38" stroke="#632D38" strokeWidth="1.2" opacity="0.45" />
          </g>
        )}

        {/* Costumes on head (with detective hat Easter egg) */}
        <MochiCostumeHead
          costume={costume}
          onHatClick={
            costume === 'detective'
              ? () => discoverEasterEgg('detective-hat', config.easterEggs.hatClue)
              : undefined
          }
        />

        {/* Sleepy floating Zzz */}
        {animation === 'sleep' && (
          <motion.g
            animate={{ y: [0, -14], opacity: [0, 1, 0] }}
            transition={{ repeat: Infinity, duration: 2.4 }}
          >
            <text x="116" y="42" fontSize="16" fontWeight="700" fill="#632D38" fontFamily="Caveat, cursive">
              z
            </text>
            <text x="128" y="30" fontSize="20" fontWeight="700" fill="#B91C3C" fontFamily="Caveat, cursive">
              Z
            </text>
          </motion.g>
        )}
      </svg>
    </motion.div>
  );
}
