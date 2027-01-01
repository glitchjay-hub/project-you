import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, DoorOpen, Newspaper, Sparkles } from 'lucide-react';
import { ChapterShell } from '../components/transitions/ChapterShell';
import { Mochi } from '../characters/Mochi/Mochi';
import { DialogueBox } from '../components/dialogues/DialogueBox';
import { PlayfulButtonPair } from '../engines/PlayfulButtonEngine';
import { useStoryStore } from '../store/useStoryStore';
import { audioEngine } from '../engines/audioEngine';

type DoorId = 'compliments' | 'secrets' | 'future';

export function MagicDoorsChapter() {
  const config = useStoryStore((s) => s.config);
  const nextChapter = useStoryStore((s) => s.nextChapter);
  const collectHeart = useStoryStore((s) => s.collectHeart);

  const [opened, setOpened] = useState<DoorId[]>([]);
  const [activeDoor, setActiveDoor] = useState<DoorId | null>(null);
  const [reaction, setReaction] = useState<string | null>(null);
  const [heartGiven, setHeartGiven] = useState(false);

  const allOpened = opened.length === 3;

  const openDoor = (door: DoorId) => {
    audioEngine.playSfx('magic');
    setActiveDoor(door);
    if (!opened.includes(door)) {
      const next = [...opened, door];
      setOpened(next);
      if (next.length === 3 && !heartGiven) {
        setHeartGiven(true);
        collectHeart();
      }
    }
  };

  const doors: { id: DoorId; label: string; color: string }[] = [
    { id: 'compliments', label: 'Door of Compliments', color: '#FF8FAB' },
    { id: 'secrets', label: 'Door of Secrets', color: '#CDB4DB' },
    { id: 'future', label: 'Door of the Future', color: '#A8E6CF' },
  ];

  return (
    <ChapterShell background="bg-gradient-to-b from-[#f3e8ff] via-[#fff2f6] to-cream">
      <div className="flex flex-col items-center gap-1 text-center">
        <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-xs font-bold tracking-widest text-chocolate uppercase shadow-sm">
          <Sparkles className="h-3.5 w-3.5 text-warm-gold" />
          The Three Magic Doors
        </span>
      </div>

      {/* Three ornate arched doors */}
      <div className="grid w-full grid-cols-3 gap-3 sm:gap-5">
        {doors.map((d) => {
          const isOpen = opened.includes(d.id);
          const isActive = activeDoor === d.id;
          return (
            <motion.button
              key={d.id}
              type="button"
              onClick={() => openDoor(d.id)}
              whileHover={{ y: -6, scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              className={`relative flex aspect-[3/4.2] flex-col items-center justify-between rounded-t-full border-4 border-chocolate/20 p-3 shadow-paper transition-colors ${
                isActive ? 'ring-4 ring-warm-gold/70' : ''
              }`}
              style={{ backgroundColor: d.color }}
            >
              <span className="mt-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/80 text-chocolate">
                {isOpen ? <Check className="h-4 w-4 text-emerald-600" /> : <DoorOpen className="h-4 w-4" />}
              </span>
              <div className="h-3 w-3 rounded-full bg-warm-gold shadow" />
              <span className="font-hand text-sm font-bold leading-tight text-chocolate sm:text-base">
                {d.label}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Surprise panel */}
      <AnimatePresence mode="wait">
        {activeDoor === 'compliments' && (
          <motion.div
            key="compliments"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex w-full flex-wrap justify-center gap-2.5 rounded-3xl border-2 border-soft-pink bg-white/95 p-5 shadow-paper"
          >
            {config.doorCompliments.map((c, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.08 }}
                className="rounded-full bg-soft-pink/60 px-3.5 py-1.5 font-hand text-lg text-chocolate"
              >
                ✨ {c}
              </motion.span>
            ))}
          </motion.div>
        )}

        {activeDoor === 'secrets' && (
          <motion.div
            key="secrets"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="w-full rounded-3xl border-2 border-lavender bg-[#faf5ff] p-5 text-center shadow-paper"
          >
            <p className="font-mono text-[10px] tracking-[0.2em] text-purple-700 uppercase">
              Whispered Secret
            </p>
            <p className="mt-2 font-hand text-2xl text-chocolate">&ldquo;{config.doorSecret}&rdquo;</p>
          </motion.div>
        )}

        {activeDoor === 'future' && (
          <motion.div
            key="future"
            initial={{ opacity: 0, rotate: -2, y: 12 }}
            animate={{ opacity: 1, rotate: -0.6, y: 0 }}
            exit={{ opacity: 0 }}
            className="w-full rounded-sm border-2 border-chocolate/25 bg-[#fdf8ef] p-5 text-left shadow-paper"
          >
            <div className="flex items-center justify-between border-b-2 border-chocolate/30 pb-1.5">
              <span className="inline-flex items-center gap-1.5 font-serif text-xs font-bold uppercase tracking-wider">
                <Newspaper className="h-3.5 w-3.5" /> The Mochi Daily (Totally Fictional)
              </span>
              <span className="font-mono text-[10px] opacity-60">Future Ed.</span>
            </div>
            <h3 className="mt-3 font-serif text-xl font-bold leading-tight text-chocolate">
              {config.doorFutureHeadline}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-chocolate/75">
              {config.doorFutureBody}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <Mochi
        costume="magician"
        expression={allOpened ? 'celebrating' : 'happy'}
        animation={allOpened ? 'jump' : 'idle'}
        size={145}
      />

      <DialogueBox
        lines={
          reaction
            ? [reaction]
            : allOpened
            ? ['All 3 doors opened! Collectible Heart #3 unlocked! ♥', 'Ready for a little game?']
            : [`Open all 3 doors in any order (${opened.length}/3 explored).`]
        }
      />

      {allOpened && (
        <PlayfulButtonPair
          mode={config.buttonModes['magic-doors'] ?? 'portal-teleport'}
          yesLabel="Let's play!"
          noLabel="Skip ahead"
          onYes={nextChapter}
          onPlayfulReaction={(_, msg) => setReaction(msg)}
        />
      )}
    </ChapterShell>
  );
}
