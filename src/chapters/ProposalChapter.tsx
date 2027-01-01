import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { ChapterShell } from '../components/transitions/ChapterShell';
import { Mochi } from '../characters/Mochi/Mochi';
import { DialogueBox } from '../components/dialogues/DialogueBox';
import { FloatingAmbient } from '../components/particles/FloatingAmbient';
import { useStoryStore } from '../store/useStoryStore';
import { formatText } from '../utils/personalize';
import { audioEngine } from '../engines/audioEngine';

export function ProposalChapter() {
  const config = useStoryStore((s) => s.config);
  const proposalResponse = useStoryStore((s) => s.proposalResponse);
  const setProposalResponse = useStoryStore((s) => s.setProposalResponse);
  const nextChapter = useStoryStore((s) => s.nextChapter);
  const goToChapter = useStoryStore((s) => s.goToChapter);

  const [teaseCount, setTeaseCount] = useState(0);
  const [decoyPos, setDecoyPos] = useState({ x: 0, y: 0 });
  const [yesScale, setYesScale] = useState(1);

  const teasingLines = [
    "Wait… was that the playful decoy button?",
    "Mochi gasped so loud he nearly dropped the rose!",
    "No pressure at all — take all the time you need. The real buttons are right below.",
  ];

  // Respectful, calm decline view with zero guilt and full dignity
  if (proposalResponse === 'declined') {
    return (
      <ChapterShell background="bg-gradient-to-b from-cream via-[#f7eef2] to-lavender/25">
        <Mochi costume="gentleman" expression="happy" animation="offer-flower" size={165} />
        <DialogueBox
          speaker={config.senderName}
          lines={[
            'Thank you for giving this little surprise your time.',
            'I truly hope it made you smile.',
          ]}
        />
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => goToChapter('bouquet')}
            className="btn-kawaii bg-rose-pink px-6 py-3 text-cream"
          >
            View the digital flowers
          </button>
          <button
            type="button"
            onClick={() => goToChapter('ending')}
            className="btn-kawaii-no px-6 py-3"
          >
            Close quietly
          </button>
        </div>
      </ChapterShell>
    );
  }

  const handleDecoyTease = () => {
    audioEngine.playSfx('boing');
    setTeaseCount((c) => c + 1);
    setYesScale((s) => Math.min(1.22, s + 0.06));
    setDecoyPos({
      x: (Math.random() > 0.5 ? 1 : -1) * (24 + Math.random() * 52),
      y: (Math.random() - 0.5) * 28,
    });
  };

  const handleAccept = () => {
    setProposalResponse('accepted');
    nextChapter();
  };

  return (
    <ChapterShell background="bg-gradient-to-b from-[#fff4f7] via-cream to-[#ffe4ec]">
      <FloatingAmbient variant="hearts" count={16} />

      <Mochi
        costume="gentleman"
        expression={teaseCount > 0 ? 'surprised' : 'blush'}
        animation="offer-flower"
        size={195}
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative w-full max-w-lg rounded-3xl border-2 border-rose-pink/40 bg-white/95 px-6 py-8 text-center shadow-paper"
      >
        <span className="inline-flex items-center gap-1 rounded-full bg-soft-pink/70 px-3 py-1 font-mono text-[10px] font-bold tracking-[0.2em] text-cherry-red uppercase">
          <Sparkles className="h-3 w-3 text-warm-gold" /> Final Question
        </span>
        <h2 className="mt-4 font-display text-4xl font-bold leading-tight text-cherry-red sm:text-5xl">
          {formatText(config.proposalQuestion, config)}
        </h2>
        <p className="mt-2 font-hand text-lg text-chocolate/70">
          {formatText(config.proposalAltQuestion, config)}
        </p>

        {/* Genuine primary YES & genuine stationary decline choice */}
        <div className="mt-7 flex flex-col items-center gap-4">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <motion.button
              type="button"
              onClick={handleAccept}
              animate={{ scale: yesScale }}
              whileHover={{ scale: yesScale * 1.05 }}
              whileTap={{ scale: yesScale * 0.95 }}
              className="btn-kawaii-yes min-h-[52px] px-9 py-3.5 text-xl"
            >
              <Heart className="h-5 w-5 fill-current" /> YES!
            </motion.button>

            {/* Optional playful decoy (clearly labeled playful so real decline is never obscured) */}
            <motion.button
              type="button"
              onClick={handleDecoyTease}
              animate={{ x: decoyPos.x, y: decoyPos.y }}
              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
              className="btn-kawaii-no min-h-[48px] px-5 py-2.5 text-sm"
              aria-label="Playful teasing button"
            >
              Hmm… tease me?
            </motion.button>
          </div>

          {/* Genuine, stationary, always-accessible decline option */}
          <button
            type="button"
            onClick={() => setProposalResponse('declined')}
            className="mt-2 rounded-full border border-chocolate/20 bg-cream/90 px-5 py-2 text-sm font-semibold text-chocolate/80 transition-colors hover:bg-soft-pink/40 hover:text-chocolate"
          >
            No, thank you — I prefer to be friends
          </button>
        </div>
      </motion.div>

      {teaseCount > 0 && (
        <DialogueBox
          lines={[teasingLines[Math.min(teasingLines.length - 1, teaseCount - 1)]]}
        />
      )}
    </ChapterShell>
  );
}
