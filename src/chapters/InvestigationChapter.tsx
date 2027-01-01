import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Lock, Search } from 'lucide-react';
import { ChapterShell } from '../components/transitions/ChapterShell';
import { Mochi } from '../characters/Mochi/Mochi';
import { DialogueBox } from '../components/dialogues/DialogueBox';
import { PlayfulButtonPair } from '../engines/PlayfulButtonEngine';
import { useStoryStore } from '../store/useStoryStore';
import { formatText } from '../utils/personalize';
import { audioEngine } from '../engines/audioEngine';

export function InvestigationChapter() {
  const config = useStoryStore((s) => s.config);
  const nextChapter = useStoryStore((s) => s.nextChapter);
  const [unlocked, setUnlocked] = useState<string[]>([]);
  const [reaction, setReaction] = useState<string | null>(null);
  const [pushing, setPushing] = useState(false);

  const allUnlocked = unlocked.length === config.clues.length;

  const revealClue = (id: string) => {
    if (unlocked.includes(id)) return;
    audioEngine.playSfx('unlock');
    setUnlocked((prev) => [...prev, id]);
  };

  return (
    <ChapterShell
      background="bg-gradient-to-b from-[#7a5236] via-[#5c3c27] to-[#3f281a]"
      centered={false}
    >
      <div className="mb-1 flex items-center gap-2 rounded-full border border-warm-gold/40 bg-cream/95 px-4 py-1 text-xs font-bold tracking-widest text-chocolate uppercase shadow-md">
        <Search className="h-3.5 w-3.5 text-romantic-red" />
        Case File #143 · Top Secret
      </div>

      {/* Detective corkboard */}
      <div className="cork-surface relative w-full rounded-3xl border-8 border-[#5c3a21] p-4 shadow-[0_24px_50px_rgba(0,0,0,0.45)] sm:p-6">
        {/* Decorative red yarn string SVG connecting clues */}
        <svg
          viewBox="0 0 600 220"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-75"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M110 55 Q290 12 490 60 M110 55 Q240 185 300 160 M490 60 Q400 175 300 160"
            fill="none"
            stroke="#E63946"
            strokeWidth="2.5"
            strokeDasharray="6 4"
          />
        </svg>

        <div className="relative z-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {config.clues.map((clue, idx) => {
            const isOpen = unlocked.includes(clue.id);
            const rotate = idx === 0 ? '-2deg' : idx === 1 ? '1.8deg' : '-1.4deg';
            return (
              <motion.button
                key={clue.id}
                type="button"
                onClick={() => revealClue(clue.id)}
                whileHover={{ scale: 1.04, rotate: 0 }}
                whileTap={{ scale: 0.96 }}
                style={{ rotate }}
                className="relative flex min-h-[156px] flex-col items-center justify-center rounded-sm border border-chocolate/15 bg-[#fffdf7] p-4 text-center shadow-[0_10px_20px_rgba(40,20,10,0.35)]"
              >
                {/* Heart thumbtack */}
                <span className="absolute -top-2.5 left-1/2 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full bg-romantic-red text-[10px] text-white shadow">
                  ♥
                </span>
                {isOpen ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-2"
                  >
                    <span className="inline-flex items-center gap-1 rounded-full bg-mint-green/60 px-2 py-0.5 text-[10px] font-bold text-chocolate uppercase">
                      <Check className="h-3 w-3" /> {clue.tag}
                    </span>
                    <p className="font-hand text-lg leading-snug text-chocolate">{formatText(clue.note, config)}</p>
                  </motion.div>
                ) : (
                  <div className="flex flex-col items-center gap-2 text-chocolate/75">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-dashed border-romantic-red/50 bg-soft-pink/40">
                      <Lock className="h-5 w-5 text-romantic-red" />
                    </div>
                    <p className="font-mono text-[11px] font-bold uppercase tracking-wider">
                      {clue.title}
                    </p>
                    <span className="text-xs text-chocolate/55">Tap to inspect</span>
                  </div>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Detective Mochi */}
      <div className="flex flex-col items-center gap-4">
        <Mochi
          costume="detective"
          expression={allUnlocked ? 'mischievous' : 'suspicious'}
          animation={pushing ? 'push' : allUnlocked ? 'laugh' : 'idle'}
          size={165}
        />

        <DialogueBox
          lines={
            reaction
              ? [reaction]
              : allUnlocked
              ? [
                  'Hmmm… this looks like a serious case of having a crush.',
                  'Should we investigate further?',
                ]
              : [
                  `Tap all ${config.clues.length} pinned clues on the board (${unlocked.length}/${config.clues.length}).`,
                  'Psst… try tapping my detective hat too!',
                ]
          }
        />

        {allUnlocked && (
          <PlayfulButtonPair
            mode={config.buttonModes.investigation ?? 'opposite-enlarge'}
            yesLabel="Dig deeper!"
            noLabel="Drop the case"
            onYes={nextChapter}
            onPlayfulReaction={(_, msg) => {
              setPushing(true);
              setReaction(msg);
              window.setTimeout(() => setPushing(false), 700);
            }}
          />
        )}
      </div>
    </ChapterShell>
  );
}
