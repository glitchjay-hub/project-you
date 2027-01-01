import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, ShieldCheck } from 'lucide-react';
import { ChapterShell } from '../components/transitions/ChapterShell';
import { Mochi } from '../characters/Mochi/Mochi';
import { DialogueBox } from '../components/dialogues/DialogueBox';
import { PlayfulButtonPair } from '../engines/PlayfulButtonEngine';
import { useStoryStore } from '../store/useStoryStore';
import { audioEngine } from '../engines/audioEngine';

const TILES = [
  { id: 'smile', label: 'Your smile', color: '#FFD6E0', icon: 'smile' },
  { id: 'laugh', label: 'Your laugh', color: '#FFF0D4', icon: 'spark' },
  { id: 'messages', label: 'Your messages', color: '#E3F8F0', icon: 'letter' },
  { id: 'personality', label: 'Your personality', color: '#EDE0F7', icon: 'star' },
  { id: 'habits', label: 'Your little habits', color: '#FFE5EC', icon: 'coffee' },
  { id: 'presence', label: 'Your presence', color: '#FFE8D6', icon: 'heart' },
];

function CuteTileArt({ icon }: { icon: string }) {
  switch (icon) {
    case 'smile':
      return (
        <svg viewBox="0 0 60 60" className="h-10 w-10">
          <circle cx="30" cy="30" r="22" fill="#FF8FAB" opacity="0.28" />
          <circle cx="22" cy="25" r="3" fill="#632D38" />
          <circle cx="38" cy="25" r="3" fill="#632D38" />
          <path d="M18 33 Q30 46 42 33" fill="none" stroke="#E63946" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'letter':
      return (
        <svg viewBox="0 0 60 60" className="h-10 w-10">
          <rect x="8" y="16" width="44" height="30" rx="5" fill="#FFF5EB" stroke="#632D38" strokeWidth="2.5" />
          <path d="M10 18 L30 34 L50 18" fill="none" stroke="#E63946" strokeWidth="2.5" />
          <circle cx="30" cy="33" r="4.5" fill="#E63946" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 60 60" className="h-10 w-10">
          <path
            d="M30 8 l6.5 14 l15.5 2 l-11 10.5 l2.8 15 l-13.8 -7.5 l-13.8 7.5 l2.8 -15 l-11 -10.5 l15.5 -2 z"
            fill="#FFD700"
            stroke="#632D38"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'coffee':
      return (
        <svg viewBox="0 0 60 60" className="h-10 w-10">
          <rect x="14" y="22" width="28" height="24" rx="6" fill="#FFF5EB" stroke="#632D38" strokeWidth="2.5" />
          <path d="M42 26 Q52 26 52 34 Q52 40 42 40" fill="none" stroke="#632D38" strokeWidth="2.5" />
          <path d="M22 14 Q25 10 22 7 M32 14 Q35 10 32 7" fill="none" stroke="#FF8FAB" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'spark':
      return (
        <svg viewBox="0 0 60 60" className="h-10 w-10">
          <path d="M30 6 L36 24 L54 30 L36 36 L30 54 L24 36 L6 30 L24 24 Z" fill="#FF8FAB" stroke="#632D38" strokeWidth="2.2" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 60 60" className="h-10 w-10">
          <path
            d="M30 50 C10 36 8 18 20 15 C26 13 30 20 30 20 C30 20 34 13 40 15 C52 18 50 36 30 50 Z"
            fill="#E63946"
            stroke="#632D38"
            strokeWidth="2.2"
          />
        </svg>
      );
  }
}

export function CaptchaChapter() {
  const config = useStoryStore((s) => s.config);
  const nextChapter = useStoryStore((s) => s.nextChapter);
  const [selected, setSelected] = useState<string[]>([]);
  const [verified, setVerified] = useState(false);
  const [thiefMode, setThiefMode] = useState(false);
  const [reaction, setReaction] = useState<string | null>(null);

  const toggle = (id: string) => {
    if (verified) return;
    audioEngine.playSfx('click');
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleVerify = () => {
    if (selected.length < TILES.length) {
      setSelected(TILES.map((t) => t.id));
      setReaction('Trick question — literally ALL of them count!');
    }
    audioEngine.playSfx('unlock');
    setVerified(true);
  };

  return (
    <ChapterShell background="bg-gradient-to-b from-cream to-[#f4e4eb]">
      {/* Fictional CAPTCHA card */}
      <div className="w-full max-w-sm overflow-hidden rounded-3xl border-2 border-chocolate/15 bg-white shadow-paper">
        <div className="bg-romantic-red px-5 py-4 text-cream">
          <p className="font-mono text-[10px] tracking-[0.2em] uppercase opacity-90">
            Security Check · Heart-CAPTCHA
          </p>
          <p className="mt-1 font-hand text-xl leading-snug">
            Prove you&apos;re the special person we&apos;re looking for:
          </p>
          <p className="text-xs font-semibold opacity-95">
            Select everything that makes someone smile.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 p-4">
          {TILES.map((tile) => {
            const active = selected.includes(tile.id);
            return (
              <motion.button
                key={tile.id}
                type="button"
                onClick={() => toggle(tile.id)}
                whileTap={{ scale: 0.92 }}
                className={`relative flex aspect-square flex-col items-center justify-center rounded-2xl border-2 p-2 text-center transition-all ${
                  active ? 'border-romantic-red shadow-inner' : 'border-chocolate/10 hover:border-rose-pink'
                }`}
                style={{ backgroundColor: tile.color }}
              >
                <CuteTileArt icon={tile.icon} />
                <span className="mt-1 text-[10px] font-bold leading-tight text-chocolate">
                  {tile.label}
                </span>
                {active && (
                  <span className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-romantic-red text-white shadow">
                    <Check className="h-3 w-3" />
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>

        <div className="flex items-center justify-between border-t border-chocolate/10 bg-cream/60 px-4 py-3">
          {verified ? (
            <div className="flex items-center gap-2 text-xs font-bold text-cherry-red">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Verified · Warning: Excessive cuteness detected!
            </div>
          ) : (
            <>
              <span className="text-[11px] text-chocolate/60">{selected.length}/6 selected</span>
              <button type="button" onClick={handleVerify} className="btn-kawaii-yes px-5 py-2 text-sm">
                Verify
              </button>
            </>
          )}
        </div>
      </div>

      <Mochi
        costume={thiefMode ? 'thief' : 'messenger'}
        expression={thiefMode ? 'mischievous' : verified ? 'blush' : 'idle'}
        animation={thiefMode ? 'run' : verified ? 'laugh' : 'idle'}
        size={150}
      />

      <DialogueBox
        lines={
          reaction
            ? [reaction]
            : verified
            ? ['Verification successful!', 'Whoa, my cute-meter just broke!']
            : ['Tap the squares above and hit Verify!']
        }
      />

      {verified && (
        <PlayfulButtonPair
          mode={config.buttonModes.captcha ?? 'mascot-steal'}
          yesLabel="Keep going!"
          noLabel="Nope"
          onYes={nextChapter}
          onPlayfulReaction={(_, msg) => {
            setThiefMode(true);
            setReaction(msg);
          }}
        />
      )}
    </ChapterShell>
  );
}
