import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { ChapterShell } from '../components/transitions/ChapterShell';
import { Mochi } from '../characters/Mochi/Mochi';
import { DialogueBox } from '../components/dialogues/DialogueBox';
import { FloatingAmbient } from '../components/particles/FloatingAmbient';
import { PlayfulButtonPair } from '../engines/PlayfulButtonEngine';
import { useStoryStore } from '../store/useStoryStore';
import { formatText } from '../utils/personalize';
import { audioEngine } from '../engines/audioEngine';

const STAR_POINTS = [
  { id: 0, x: 24, y: 38 },
  { id: 1, x: 38, y: 24 },
  { id: 2, x: 56, y: 32 },
  { id: 3, x: 74, y: 22 },
  { id: 4, x: 64, y: 58 },
];

export function UniverseChapter() {
  const config = useStoryStore((s) => s.config);
  const nextChapter = useStoryStore((s) => s.nextChapter);
  const discoverEasterEgg = useStoryStore((s) => s.discoverEasterEgg);

  const [connected, setConnected] = useState<number[]>([]);
  const [caughtWords, setCaughtWords] = useState<number[]>([]);
  const [reaction, setReaction] = useState<string | null>(null);

  const constellationDone = connected.length === STAR_POINTS.length;
  const wordsDone = caughtWords.length === config.fireflyMessageWords.length;

  const connectStar = (id: number) => {
    if (connected.includes(id)) return;
    audioEngine.playSfx('sparkle');
    setConnected((prev) => [...prev, id]);
  };

  const catchFirefly = (idx: number) => {
    if (caughtWords.includes(idx)) return;
    audioEngine.playSfx('heart-collect');
    setCaughtWords((prev) => [...prev, idx]);
  };

  return (
    <ChapterShell
      background="bg-gradient-to-b from-[#090817] via-[#171235] to-[#2b1a40]"
      dark
    >
      <FloatingAmbient variant="stars" count={26} />

      {/* Clickable moon Easter egg */}
      <motion.button
        type="button"
        onClick={() => discoverEasterEgg('moon-secret', formatText(config.easterEggs.moonSecret, config))}
        whileHover={{ scale: 1.08 }}
        className="absolute top-16 right-6 h-16 w-16 rounded-full bg-gradient-to-br from-[#fff9db] to-[#ffd43b] shadow-[0_0_45px_rgba(255,224,102,0.55)] sm:right-12 sm:h-20 sm:w-20"
        aria-label="Glowing moon"
      />

      {/* Interactive Constellation Sky */}
      <div className="relative h-56 w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-black/25 backdrop-blur-[2px]">
        <svg viewBox="0 0 100 75" className="h-full w-full">
          {/* Connecting lines */}
          {connected.slice(1).map((id, i) => {
            const a = STAR_POINTS[connected[i]];
            const b = STAR_POINTS[id];
            return (
              <motion.path
                key={`${a.id}-${b.id}`}
                d={`M${a.x} ${a.y} L${b.x} ${b.y}`}
                stroke="#FFD700"
                strokeWidth="0.9"
                fill="none"
                strokeLinecap="round"
                initial={{ opacity: 0, strokeDasharray: 100, strokeDashoffset: 100 }}
                animate={{ opacity: 1, strokeDashoffset: 0 }}
                transition={{ duration: 0.45 }}
              />
            );
          })}

          {STAR_POINTS.map((p) => {
            const active = connected.includes(p.id);
            return (
              <g
                key={p.id}
                onClick={() => connectStar(p.id)}
                className="cursor-pointer"
              >
                <circle cx={p.x} cy={p.y} r="6" fill="transparent" />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={active ? 2.6 : 1.9}
                  fill={active ? '#FFD700' : '#FFFFFF'}
                />
              </g>
            );
          })}
        </svg>

        {constellationDone && (
          <motion.div
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-black/25"
          >
            <p className="font-display text-5xl text-warm-gold drop-shadow-[0_0_16px_rgba(255,215,0,0.8)]">
              {config.senderInitial} ♥ {config.recipientInitial}
            </p>
            <p className="mt-1 px-4 text-center font-hand text-lg text-cream">
              In a universe full of stars, you became the one someone noticed.
            </p>
          </motion.div>
        )}

        {!constellationDone && (
          <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 font-mono text-[10px] text-cream/70 uppercase tracking-widest">
            Tap all 5 glowing stars ({connected.length}/5)
          </span>
        )}
      </div>

      {/* Firefly word catchers */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        {config.fireflyMessageWords.map((word, idx) => {
          const caught = caughtWords.includes(idx);
          return (
            <motion.button
              key={idx}
              type="button"
              onClick={() => catchFirefly(idx)}
              animate={caught ? { y: 0 } : { y: [0, -6, 0] }}
              transition={{ repeat: caught ? 0 : Infinity, duration: 2 + idx * 0.25 }}
              className={`rounded-full border px-3.5 py-1.5 font-hand text-lg transition-all ${
                caught
                  ? 'border-warm-gold bg-warm-gold/25 text-cream'
                  : 'border-white/30 bg-white/10 text-warm-gold hover:bg-white/20'
              }`}
            >
              {caught ? word : <Sparkles className="h-4 w-4" />}
            </motion.button>
          );
        })}
      </div>

      <Mochi
        costume="astronaut"
        expression={constellationDone ? 'happy' : 'surprised'}
        animation="idle"
        size={155}
      />

      <DialogueBox
        tone="dark"
        lines={
          reaction
            ? [reaction]
            : constellationDone && wordsDone
            ? ['Everything in this little universe spells something sweet.']
            : ['Connect the stars and tap the fireflies! (Psst: try the moon too!)']
        }
      />

      {constellationDone && (
        <PlayfulButtonPair
          mode={config.buttonModes.universe ?? 'rocket-launch'}
          yesLabel="One more mystery…"
          noLabel="Stay in space"
          onYes={nextChapter}
          onPlayfulReaction={(_, msg) => setReaction(msg)}
        />
      )}
    </ChapterShell>
  );
}
