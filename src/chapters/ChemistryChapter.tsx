import { useState } from 'react';
import { motion } from 'framer-motion';
import { FlaskConical, Sparkles } from 'lucide-react';
import { ChapterShell } from '../components/transitions/ChapterShell';
import { Mochi } from '../characters/Mochi/Mochi';
import { DialogueBox } from '../components/dialogues/DialogueBox';
import { PlayfulButtonPair } from '../engines/PlayfulButtonEngine';
import { useStoryStore } from '../store/useStoryStore';
import { audioEngine } from '../engines/audioEngine';

const INGREDIENTS = [
  { id: 'smile', label: 'Your smile', color: '#FF8FAB' },
  { id: 'personality', label: 'Your personality', color: '#A8E6CF' },
  { id: 'craziness', label: 'Your little craziness', color: '#CDB4DB' },
];

export function ChemistryChapter() {
  const config = useStoryStore((s) => s.config);
  const nextChapter = useStoryStore((s) => s.nextChapter);
  const collectHeart = useStoryStore((s) => s.collectHeart);

  const [added, setAdded] = useState<string[]>([]);
  const [casting, setCasting] = useState(false);
  const [reaction, setReaction] = useState<string | null>(null);
  const [heartGiven, setHeartGiven] = useState(false);

  const done = added.length === INGREDIENTS.length;
  const fillPercent = (added.length / INGREDIENTS.length) * 85;
  const potionColor =
    added.length === 0
      ? '#ffd6e0'
      : added.length === 1
      ? '#ff8fab'
      : added.length === 2
      ? '#cdb4db'
      : '#e63946';

  const addIngredient = (id: string) => {
    if (added.includes(id)) return;
    audioEngine.playSfx('magic');
    const next = [...added, id];
    setAdded(next);
    if (next.length === INGREDIENTS.length && !heartGiven) {
      setHeartGiven(true);
      window.setTimeout(() => {
        audioEngine.playSfx('sparkle');
        collectHeart();
      }, 450);
    }
  };

  return (
    <ChapterShell background="bg-gradient-to-b from-[#effbf6] via-[#f6f0fb] to-soft-pink/45">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-4 py-1 text-xs font-bold tracking-widest text-chocolate uppercase shadow-sm">
        <FlaskConical className="h-3.5 w-3.5 text-romantic-red" />
        Pastel Love Laboratory
      </span>

      {/* Ingredients row (supports both drag and tap for mobile!) */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        {INGREDIENTS.map((ing) => {
          const used = added.includes(ing.id);
          return (
            <motion.button
              key={ing.id}
              type="button"
              draggable={!used}
              onDragStart={(e) => {
                (e as unknown as React.DragEvent).dataTransfer?.setData('text/plain', ing.id);
              }}
              onClick={() => addIngredient(ing.id)}
              disabled={used}
              whileHover={!used ? { scale: 1.07, y: -4 } : undefined}
              whileTap={!used ? { scale: 0.92 } : undefined}
              className={`rounded-2xl border-2 px-4 py-2.5 text-sm font-bold shadow-sm transition-all ${
                used
                  ? 'border-chocolate/10 bg-white/40 text-chocolate/40 line-through'
                  : 'cursor-grab border-chocolate/20 bg-white text-chocolate active:cursor-grabbing'
              }`}
              style={{ borderBottomWidth: used ? 2 : 5, borderBottomColor: used ? undefined : ing.color }}
            >
              {ing.label}
            </motion.button>
          );
        })}
      </div>

      {/* Bubbling potion bottle drop target */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const id = e.dataTransfer.getData('text/plain');
          if (id) addIngredient(id);
        }}
        className="relative flex flex-col items-center"
      >
        <motion.div
          animate={done ? { scale: [1, 1.08, 1], rotate: [0, -3, 3, 0] } : {}}
          transition={{ duration: 0.6 }}
          className="relative h-48 w-36"
        >
          <svg viewBox="0 0 140 180" className="h-full w-full drop-shadow-xl">
            <defs>
              <clipPath id="flaskClip">
                <path d="M52 46 L52 72 L18 140 Q12 164 42 166 L98 166 Q128 164 122 140 L88 72 L88 46 Z" />
              </clipPath>
            </defs>
            {/* Cork */}
            <rect x="52" y="16" width="36" height="18" rx="4" fill="#c98a5b" stroke="#632D38" strokeWidth="3" />
            {/* Flask glass */}
            <path
              d="M48 34 L92 34 L92 70 L126 138 Q134 168 100 170 L40 170 Q6 168 14 138 L48 70 Z"
              fill="rgba(255,255,255,0.72)"
              stroke="#632D38"
              strokeWidth="3.5"
            />
            {/* Rising animated liquid */}
            <g clipPath="url(#flaskClip)">
              <motion.rect
                x="0"
                width="140"
                initial={{ y: 170, height: 0 }}
                animate={{
                  y: 168 - (fillPercent / 100) * 116,
                  height: (fillPercent / 100) * 124,
                  fill: potionColor,
                }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
              />
              {added.length > 0 &&
                [0, 1, 2, 3, 4].map((b) => (
                  <motion.circle
                    key={b}
                    cx={38 + b * 16}
                    cy={155}
                    r={4 + (b % 3) * 2}
                    fill="rgba(255,255,255,0.65)"
                    animate={{ y: [-4, -75 - b * 8], opacity: [0.9, 0] }}
                    transition={{ repeat: Infinity, duration: 1.8 + b * 0.25, delay: b * 0.2 }}
                  />
                ))}
            </g>
            {/* Glass shine */}
            <path d="M58 46 L58 70 L32 132" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
          </svg>

          {done && (
            <motion.div
              initial={{ scale: 0, opacity: 1 }}
              animate={{ scale: 1.8, opacity: 0 }}
              transition={{ duration: 0.9 }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <Sparkles className="h-20 w-20 text-warm-gold" />
            </motion.div>
          )}
        </motion.div>

        {done && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2 rounded-2xl border-2 border-romantic-red/30 bg-white/95 px-5 py-3 text-center shadow-paper"
          >
            <p className="font-mono text-xs font-bold text-romantic-red uppercase">
              Experiment Completed · Chemistry: 100%
            </p>
            <p className="mt-0.5 font-hand text-xl text-chocolate">
              Conclusion: Someone has fallen for you. ♥
            </p>
            <span className="mt-1 inline-block rounded-full bg-warm-gold/25 px-3 py-0.5 text-[11px] font-bold">
              Collectible Heart #2 Unlocked!
            </span>
          </motion.div>
        )}
      </div>

      <Mochi
        costume={casting ? 'magician' : 'scientist'}
        expression={done ? 'surprised' : 'happy'}
        animation={casting ? 'cast-spell' : done ? 'celebrate' : 'idle'}
        size={155}
      />

      <DialogueBox
        lines={
          reaction
            ? [reaction]
            : done
            ? ['Whoa! The beaker practically exploded with hearts!', 'Should we continue the experiment?']
            : ['Tap or drag all 3 ingredients into the potion flask!']
        }
      />

      {done && (
        <PlayfulButtonPair
          mode={config.buttonModes.chemistry ?? 'magical-transform'}
          yesLabel="Continue experiment"
          noLabel="End lab"
          onYes={nextChapter}
          onPlayfulReaction={(_, msg) => {
            setCasting(true);
            setReaction(msg);
          }}
        />
      )}
    </ChapterShell>
  );
}
