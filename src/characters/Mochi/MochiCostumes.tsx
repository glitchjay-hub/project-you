import { motion } from 'framer-motion';
import { MochiCostume } from '../../types';

interface MochiCostumeLayerProps {
  costume: MochiCostume;
  onHatClick?: () => void;
}

export function MochiCostumeBack({ costume }: { costume: MochiCostume }) {
  if (costume === 'astronaut') {
    return (
      <g>
        {/* Backpack oxygen pack */}
        <rect x="38" y="88" width="84" height="54" rx="14" fill="#F1EEF7" stroke="#632D38" strokeWidth="2.5" />
        <rect x="44" y="96" width="12" height="36" rx="5" fill="#CDB4DB" opacity="0.65" />
      </g>
    );
  }
  return null;
}

export function MochiCostumeBody({ costume }: { costume: MochiCostume }) {
  switch (costume) {
    case 'scientist':
      return (
        <g>
          {/* White lab coat over tummy */}
          <path
            d="M44 114 Q80 124 116 114 L122 152 Q80 160 38 152 Z"
            fill="#FFFFFF"
            stroke="#632D38"
            strokeWidth="2.2"
          />
          <path d="M72 118 L80 156 L88 118" fill="none" stroke="#A8E6CF" strokeWidth="3" />
          <path d="M62 116 L76 132 L68 136 L54 118 Z" fill="#E8F8F2" stroke="#632D38" strokeWidth="1.8" />
          <path d="M98 116 L84 132 L92 136 L106 118 Z" fill="#E8F8F2" stroke="#632D38" strokeWidth="1.8" />
          <rect x="92" y="132" width="16" height="14" rx="3" fill="#FFF5EB" stroke="#632D38" strokeWidth="1.5" />
          <circle cx="96" cy="135" r="2" fill="#FF8FAB" />
          <circle cx="102" cy="135" r="2" fill="#A8E6CF" />
        </g>
      );
    case 'chef':
      return (
        <g>
          {/* Apron */}
          <path
            d="M52 118 L108 118 L112 154 Q80 160 48 154 Z"
            fill="#FFFFFF"
            stroke="#632D38"
            strokeWidth="2.2"
          />
          <path d="M52 126 Q80 132 108 126" fill="none" stroke="#FF8FAB" strokeWidth="3" />
          <rect x="68" y="132" width="24" height="14" rx="4" fill="#FFF5EB" stroke="#FF8FAB" strokeWidth="1.6" />
        </g>
      );
    case 'gentleman':
      return (
        <g>
          {/* Crisp white shirt V */}
          <path d="M68 116 L80 144 L92 116 Z" fill="#FFFDF9" stroke="#632D38" strokeWidth="1.6" />
          {/* Bow tie */}
          <g transform="translate(80, 120)">
            <path d="M0 0 L-13 -7 L-13 7 Z" fill="#E63946" stroke="#632D38" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M0 0 L13 -7 L13 7 Z" fill="#E63946" stroke="#632D38" strokeWidth="1.8" strokeLinejoin="round" />
            <circle cx="0" cy="0" r="4" fill="#B91C3C" stroke="#632D38" strokeWidth="1.6" />
          </g>
          {/* Single red rose tucked in paw */}
          <g transform="translate(115, 118) rotate(22)">
            <path d="M0 0 L0 26" stroke="#2D7A4D" strokeWidth="3" strokeLinecap="round" />
            <path d="M0 14 Q-9 9 -8 4 Q-2 6 0 14 Z" fill="#4BA36E" stroke="#632D38" strokeWidth="1.1" />
            <circle cx="0" cy="-2" r="8" fill="#E63946" stroke="#632D38" strokeWidth="1.5" />
            <path d="M-4 -2 Q0 -7 4 -2 Q0 2 -3 -1" fill="none" stroke="#FFD6E0" strokeWidth="1.3" strokeLinecap="round" />
          </g>
        </g>
      );
    case 'messenger':
      return (
        <g>
          {/* Leather crossbody strap */}
          <path d="M52 110 L108 148" stroke="#632D38" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M52 110 L108 148" stroke="#8F5642" strokeWidth="3" strokeLinecap="round" />
          {/* Mail satchel */}
          <g transform="translate(94, 134) rotate(-8)">
            <rect x="0" y="0" width="24" height="19" rx="4" fill="#B56E4C" stroke="#632D38" strokeWidth="2" />
            {/* Tiny sealed letter peeking out */}
            <rect x="4" y="-7" width="16" height="11" rx="2" fill="#FFF5EB" stroke="#632D38" strokeWidth="1.3" />
            <path d="M4 -7 L12 -1 L20 -7" fill="none" stroke="#FF8FAB" strokeWidth="1.3" />
            <circle cx="12" cy="-1" r="2.2" fill="#E63946" />
            <path d="M0 4 L12 11 L24 4" fill="#C98463" stroke="#632D38" strokeWidth="1.6" />
          </g>
        </g>
      );
    case 'sleepy':
      return (
        <g>
          {/* Cozy pastel pyjama collar */}
          <path
            d="M46 116 Q80 128 114 116 L118 152 Q80 160 42 152 Z"
            fill="#CDB4DB"
            stroke="#632D38"
            strokeWidth="2"
          />
          <circle cx="64" cy="134" r="3" fill="#FFF5EB" opacity="0.8" />
          <circle cx="95" cy="138" r="2.5" fill="#FFF5EB" opacity="0.8" />
          <circle cx="80" cy="146" r="2.5" fill="#FFD700" opacity="0.8" />
        </g>
      );
    case 'astronaut':
      return (
        <g>
          {/* White space suit torso + neck ring */}
          <path
            d="M46 116 Q80 126 114 116 L118 152 Q80 160 42 152 Z"
            fill="#F8F6FC"
            stroke="#632D38"
            strokeWidth="2.2"
          />
          <rect x="65" y="128" width="30" height="14" rx="4" fill="#E6EAF2" stroke="#632D38" strokeWidth="1.6" />
          <circle cx="72" cy="135" r="2.5" fill="#FF8FAB" />
          <circle cx="80" cy="135" r="2.5" fill="#A8E6CF" />
          <circle cx="88" cy="135" r="2.5" fill="#FFD700" />
          <ellipse cx="80" cy="116" rx="34" ry="7" fill="#D4D9E6" stroke="#632D38" strokeWidth="2.2" />
        </g>
      );
    default:
      return null;
  }
}

export function MochiCostumeHead({ costume, onHatClick }: MochiCostumeLayerProps) {
  switch (costume) {
    case 'detective':
      return (
        <g
          className={onHatClick ? 'cursor-pointer' : undefined}
          onClick={(e) => {
            if (!onHatClick) return;
            e.stopPropagation();
            onHatClick();
          }}
        >
          {/* Deerstalker detective hat */}
          <path d="M40 50 Q80 18 120 50 Z" fill="#9E7354" stroke="#632D38" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M32 50 Q80 38 128 50 Q80 60 32 50 Z" fill="#7D563B" stroke="#632D38" strokeWidth="2.2" />
          <path d="M62 28 Q80 46 98 28" fill="none" stroke="#632D38" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.6" />
          <circle cx="80" cy="24" r="5" fill="#7D563B" stroke="#632D38" strokeWidth="2" />
          {/* Tiny magnifying glass */}
          <g transform="translate(120, 108) rotate(-25)">
            <line x1="0" y1="10" x2="0" y2="30" stroke="#632D38" strokeWidth="5" strokeLinecap="round" />
            <line x1="0" y1="10" x2="0" y2="30" stroke="#C98A5B" strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="0" cy="0" r="12" fill="rgba(168, 230, 207, 0.35)" stroke="#632D38" strokeWidth="3" />
            <circle cx="0" cy="0" r="10" fill="none" stroke="#FFD700" strokeWidth="1.5" />
            <path d="M-5 -4 Q-2 -7 2 -6" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          </g>
        </g>
      );
    case 'magician':
      return (
        <g>
          {/* Starry wizard hat */}
          <path d="M44 50 L80 2 L116 50 Z" fill="#6F4E9E" stroke="#632D38" strokeWidth="2.4" strokeLinejoin="round" />
          <ellipse cx="80" cy="50" rx="44" ry="9" fill="#5A3C85" stroke="#632D38" strokeWidth="2.4" />
          <path d="M52 44 Q80 39 108 44" fill="none" stroke="#FFD700" strokeWidth="3.5" />
          <circle cx="76" cy="26" r="2.6" fill="#FFD700" />
          <path d="M88 32 l1.5 3.5 l3.5 0.5 l-2.5 2.5 l0.5 3.5 l-3 -2 l-3 2 l0.5 -3.5 l-2.5 -2.5 l3.5 -0.5 z" fill="#FFD700" />
          {/* Magic wand */}
          <motion.g
            transform="translate(126, 98)"
            animate={{ rotate: [-18, -4, -18] }}
            transition={{ repeat: Infinity, duration: 2.1, ease: 'easeInOut' }}
            style={{ transformOrigin: '0px 26px' }}
          >
            <line x1="0" y1="0" x2="0" y2="30" stroke="#632D38" strokeWidth="4" strokeLinecap="round" />
            <line x1="0" y1="0" x2="0" y2="30" stroke="#8C5A3C" strokeWidth="2" strokeLinecap="round" />
            <path d="M0 -10 l2.5 5.5 l6 0.6 l-4.5 4 l1.3 6 l-5.3 -3 l-5.3 3 l1.3 -6 l-4.5 -4 l6 -0.6 z" fill="#FFD700" stroke="#632D38" strokeWidth="1.2" />
          </motion.g>
        </g>
      );
    case 'scientist':
      return (
        <g>
          {/* Safety goggles resting on forehead */}
          <rect x="44" y="42" width="72" height="10" rx="5" fill="#632D38" />
          <rect x="46" y="34" width="30" height="22" rx="10" fill="rgba(168, 230, 207, 0.55)" stroke="#632D38" strokeWidth="2.4" />
          <rect x="84" y="34" width="30" height="22" rx="10" fill="rgba(168, 230, 207, 0.55)" stroke="#632D38" strokeWidth="2.4" />
          <path d="M52 40 Q58 37 64 40" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
          <path d="M90 40 Q96 37 102 40" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
        </g>
      );
    case 'astronaut':
      return (
        <g>
          {/* Glass bubble helmet */}
          <circle cx="80" cy="80" r="49" fill="rgba(214, 240, 255, 0.16)" stroke="#B7C4D8" strokeWidth="3.5" />
          <circle cx="80" cy="80" r="49" fill="none" stroke="#632D38" strokeWidth="1.5" opacity="0.45" />
          <path d="M46 56 Q56 42 74 38" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.65" />
          <circle cx="43" cy="64" r="3" fill="#FFFFFF" opacity="0.7" />
        </g>
      );
    case 'chef':
      return (
        <g>
          {/* Puffy white chef toque */}
          <circle cx="62" cy="30" r="16" fill="#FFFFFF" stroke="#632D38" strokeWidth="2.2" />
          <circle cx="80" cy="22" r="18" fill="#FFFFFF" stroke="#632D38" strokeWidth="2.2" />
          <circle cx="98" cy="30" r="16" fill="#FFFFFF" stroke="#632D38" strokeWidth="2.2" />
          <rect x="52" y="34" width="56" height="18" rx="4" fill="#FFFFFF" stroke="#632D38" strokeWidth="2.2" />
          <rect x="52" y="45" width="56" height="7" rx="2" fill="#FFD6E0" stroke="#632D38" strokeWidth="1.5" />
        </g>
      );
    case 'thief':
      return (
        <g>
          {/* Playful black domino thief mask */}
          <path
            d="M44 74 Q62 63 80 73 Q98 63 116 74 Q118 89 102 90 Q86 90 80 81 Q74 90 58 90 Q42 89 44 74 Z"
            fill="#2B2127"
            stroke="#160E12"
            strokeWidth="2"
            opacity="0.92"
          />
          {/* Cutout eye holes so cute eyes shine through */}
          <ellipse cx="63" cy="78" rx="9" ry="7" fill="#FFF5EB" opacity="0.18" />
          <ellipse cx="97" cy="78" rx="9" ry="7" fill="#FFF5EB" opacity="0.18" />
        </g>
      );
    case 'sleepy':
      return (
        <g>
          {/* Sleeping cap */}
          <path d="M44 50 Q78 8 128 32 Q116 38 112 50 Z" fill="#CDB4DB" stroke="#632D38" strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M42 50 Q80 42 118 50 Q118 56 80 54 Q42 56 42 50 Z" fill="#FFF5EB" stroke="#632D38" strokeWidth="2" />
          <circle cx="130" cy="34" r="6" fill="#FFF5EB" stroke="#632D38" strokeWidth="2" />
        </g>
      );
    case 'celebration':
      return (
        <g>
          {/* Party hat */}
          <path d="M58 46 L80 4 L102 46 Z" fill="#FF8FAB" stroke="#632D38" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M64 34 L96 34" stroke="#FFD700" strokeWidth="3.5" />
          <path d="M70 22 L90 22" stroke="#A8E6CF" strokeWidth="3" />
          <circle cx="80" cy="4" r="6" fill="#FFD700" stroke="#632D38" strokeWidth="1.8" />
        </g>
      );
    case 'glasses':
      return (
        <g>
          {/* Round reading glasses */}
          <circle cx="62" cy="77" r="14" fill="rgba(255,255,255,0.22)" stroke="#632D38" strokeWidth="2.6" />
          <circle cx="98" cy="77" r="14" fill="rgba(255,255,255,0.22)" stroke="#632D38" strokeWidth="2.6" />
          <path d="M76 77 Q80 73 84 77" fill="none" stroke="#632D38" strokeWidth="2.6" />
          <path d="M53 71 Q58 67 63 69" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
          <path d="M89 71 Q94 67 99 69" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
        </g>
      );
    default:
      return null;
  }
}
