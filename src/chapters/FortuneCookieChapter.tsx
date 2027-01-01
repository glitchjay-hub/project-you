import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChapterShell } from '../components/transitions/ChapterShell';
import { Mochi } from '../characters/Mochi/Mochi';
import { DialogueBox } from '../components/dialogues/DialogueBox';
import { PlayfulButtonPair } from '../engines/PlayfulButtonEngine';
import { useStoryStore } from '../store/useStoryStore';
import { formatText } from '../utils/personalize';
import { audioEngine } from '../engines/audioEngine';
import { HINGLISH_OVERRIDES } from '../config/proposal.config';

export function FortuneCookieChapter() {
  const config = useStoryStore((s) => s.config);
  const nextChapter = useStoryStore((s) => s.nextChapter);
  const discoverEasterEgg = useStoryStore((s) => s.discoverEasterEgg);

  const [chosen, setChosen] = useState<number | null>(null);
  const [taps, setTaps] = useState(0);
  const [cracked, setCracked] = useState(false);
  const [eating, setEating] = useState(false);
  const [reaction, setReaction] = useState<string | null>(null);

  const handleCookieTap = (idx: number) => {
    if (cracked) return;
    audioEngine.playSfx('cookie-crack');
    if (chosen !== idx) {
      setChosen(idx);
      setTaps(1);
      return;
    }
    const nextTaps = taps + 1;
    setTaps(nextTaps);
    if (nextTaps >= 3) {
      setCracked(true);
      audioEngine.playSfx('sparkle');
      if (idx === 2) {
        discoverEasterEgg('cookie-egg', config.easterEggs.cookieJoke);
      }
    }
  };

  return (
    <ChapterShell background="bg-gradient-to-b from-[#fff5e4] via-cream to-soft-pink/45">
      <Mochi
        costume="chef"
        expression={eating ? 'happy' : cracked ? 'celebrating' : 'happy'}
        animation={eating ? 'eat' : cracked ? 'jump' : 'idle'}
        size={155}
      />

      <DialogueBox
        lines={
          reaction
            ? [reaction]
            : cracked
            ? ['Ooh, read your fortune!', 'Want to see what waits behind the magic doors?']
            : ['Fresh out of Mochi\'s oven!', 'Pick a fortune cookie and tap it 3 times to crack it open.']
        }
      />

      {/* 3 interactive illustrated fortune cookies */}
      <div className="flex flex-wrap items-center justify-center gap-5">
        {config.fortunes.slice(0, 3).map((fortune, idx) => {
          const isChosen = chosen === idx;
          const isBroken = isChosen && cracked;
          return (
            <motion.button
              key={idx}
              type="button"
              onClick={() => handleCookieTap(idx)}
              whileHover={!cracked ? { scale: 1.08, y: -5 } : undefined}
              animate={
                isChosen && !cracked
                  ? { rotate: [-6, 6, -4, 4, 0], scale: 1.06 }
                  : { opacity: cracked && !isBroken ? 0.35 : 1 }
              }
              className="relative flex h-28 w-28 flex-col items-center justify-center rounded-3xl border-2 border-chocolate/15 bg-white/80 shadow-paper"
              aria-label={`Fortune cookie ${idx + 1}`}
            >
              <svg viewBox="0 0 100 80" className="h-20 w-24">
                {isBroken ? (
                  <>
                    <path d="M10 50 Q28 18 46 42 Q26 60 10 50 Z" fill="#F0B86E" stroke="#632D38" strokeWidth="2.5" />
                    <path d="M90 50 Q72 18 54 42 Q74 60 90 50 Z" fill="#E6A556" stroke="#632D38" strokeWidth="2.5" />
                    <rect x="34" y="28" width="32" height="16" rx="2" fill="#FFFDF7" stroke="#E63946" strokeWidth="1.5" />
                  </>
                ) : (
                  <>
                    <path
                      d="M12 52 C16 14 84 14 88 52 C74 68 58 64 50 48 C42 64 26 68 12 52 Z"
                      fill="#F4C27F"
                      stroke="#632D38"
                      strokeWidth="2.8"
                      strokeLinejoin="round"
                    />
                    <path d="M26 34 Q50 18 74 34" fill="none" stroke="#FFE3B3" strokeWidth="3.5" strokeLinecap="round" />
                  </>
                )}
              </svg>
              <span className="font-mono text-[10px] font-bold text-chocolate/65">
                {isBroken ? 'Opened!' : isChosen ? `${taps}/3 taps` : `Cookie #${idx + 1}`}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Handwritten paper slip */}
      {cracked && chosen !== null && (
        <motion.div
          initial={{ scale: 0.7, opacity: 0, rotate: -3 }}
          animate={{ scale: 1, opacity: 1, rotate: -1 }}
          className="relative w-full max-w-md rounded-sm border-2 border-dashed border-romantic-red/40 bg-[#fffdf7] px-6 py-4 text-center shadow-paper"
        >
          <p className="font-mono text-[10px] tracking-[0.2em] text-romantic-red uppercase">
            Fortune Slip
          </p>
          <p className="mt-1 font-hand text-2xl leading-snug text-chocolate">
            &ldquo;{formatText(config.fortunes[chosen], config)}&rdquo;
          </p>
        </motion.div>
      )}

      {cracked && (
        <PlayfulButtonPair
          mode={config.buttonModes['fortune-cookie'] ?? 'mascot-eat'}
          yesLabel="Open the magic doors!"
          noLabel="No thanks"
          onYes={nextChapter}
          onPlayfulReaction={(count) => {
            setEating(true);
            setReaction(
              count < 3
                ? '*cronch* *nom nom* — huh?'
                : config.language === 'hinglish'
                ? HINGLISH_OVERRIDES.cookieSorry!
                : 'Sorry. I thought it was a cookie.'
            );
          }}
        />
      )}
    </ChapterShell>
  );
}
