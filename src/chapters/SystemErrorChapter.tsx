import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Terminal } from 'lucide-react';
import { ChapterShell } from '../components/transitions/ChapterShell';
import { Mochi } from '../characters/Mochi/Mochi';
import { DialogueBox } from '../components/dialogues/DialogueBox';
import { PlayfulButtonPair } from '../engines/PlayfulButtonEngine';
import { useStoryStore } from '../store/useStoryStore';
import { audioEngine } from '../engines/audioEngine';

const LOG_LINES = [
  'INITIALISING EMOTIONAL ANALYSIS...',
  'Checking smile compatibility... OK',
  'Checking personality compatibility... OK',
  'Checking ability to stop thinking about you... ERROR',
];

const METRICS = [
  { label: 'Attraction', value: '100%', color: 'text-rose-pink' },
  { label: 'Thinking about you', value: '99.9%', color: 'text-soft-pink' },
  { label: 'Cuteness overload', value: 'CRITICAL', color: 'text-warm-gold' },
  { label: 'Act normal around you', value: 'FAILED', color: 'text-romantic-red' },
  { label: 'Secret confession', value: 'READY', color: 'text-mint-green' },
];

export function SystemErrorChapter() {
  const config = useStoryStore((s) => s.config);
  const nextChapter = useStoryStore((s) => s.nextChapter);
  const [visibleLines, setVisibleLines] = useState(0);
  const [reaction, setReaction] = useState<string | null>(null);

  useEffect(() => {
    const timers = [
      window.setTimeout(() => setVisibleLines(1), 350),
      window.setTimeout(() => setVisibleLines(2), 950),
      window.setTimeout(() => setVisibleLines(3), 1550),
      window.setTimeout(() => {
        setVisibleLines(4);
        audioEngine.playSfx('glitch');
      }, 2200),
      window.setTimeout(() => setVisibleLines(5), 2700),
    ];
    return () => timers.forEach(window.clearTimeout);
  }, []);

  const ready = visibleLines >= 5;

  return (
    <ChapterShell background="bg-[#0d0a12]" dark>
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-rose-pink/35 bg-[#14101c] font-mono text-xs shadow-[0_0_40px_rgba(255,143,171,0.18)] sm:text-sm">
        <div className="flex items-center justify-between border-b border-white/10 bg-black/40 px-4 py-2.5 text-[11px] text-cream/70">
          <span className="inline-flex items-center gap-1.5">
            <Terminal className="h-3.5 w-3.5 text-mint-green" /> heart-diagnostics.exe
          </span>
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-romantic-red" />
            <span className="h-2.5 w-2.5 rounded-full bg-warm-gold" />
            <span className="h-2.5 w-2.5 rounded-full bg-mint-green" />
          </div>
        </div>

        <div className="space-y-2 p-5 text-left">
          {LOG_LINES.slice(0, visibleLines).map((line, i) => (
            <p key={i} className="text-mint-green/90">
              &gt; {line}
            </p>
          ))}

          {ready && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 space-y-1.5 border-t border-white/10 pt-4"
            >
              {METRICS.map((m) => (
                <div key={m.label} className="flex justify-between">
                  <span className="text-cream/75">{m.label}:</span>
                  <span className={`font-bold ${m.color}`}>{m.value}</span>
                </div>
              ))}
              <motion.p
                animate={{ opacity: [1, 0.55, 1] }}
                transition={{ repeat: Infinity, duration: 1.4 }}
                className="mt-4 rounded-xl border border-romantic-red/50 bg-romantic-red/15 px-3 py-2 text-center font-bold text-soft-pink"
              >
                ERROR 143 — Someone caught feelings.
              </motion.p>
            </motion.div>
          )}
        </div>
      </div>

      <Mochi
        costume="glasses"
        expression={ready ? 'shocked' : 'confused'}
        animation={ready ? 'facepalm' : 'idle'}
        size={150}
      />

      <DialogueBox
        tone="dark"
        lines={
          reaction
            ? [reaction]
            : ready
            ? ['I tried to debug it… and accidentally released a thousand hearts!']
            : ['Running totally scientific diagnostics…']
        }
      />

      {ready && (
        <PlayfulButtonPair
          mode={config.buttonModes['system-error'] ?? 'pixel-disintegrate'}
          yesLabel="Reboot to the stars"
          noLabel="Abort"
          onYes={nextChapter}
          onPlayfulReaction={(_, msg) => setReaction(msg)}
        />
      )}
    </ChapterShell>
  );
}
