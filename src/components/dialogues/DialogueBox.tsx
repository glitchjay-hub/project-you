import { motion, AnimatePresence } from 'framer-motion';

interface DialogueBoxProps {
  lines: string | string[];
  speaker?: string;
  tone?: 'warm' | 'dark' | 'mint' | 'lavender';
  className?: string;
}

const TONES = {
  warm: 'bg-cream/95 border-chocolate/15 text-chocolate shadow-paper',
  dark: 'bg-[#1a1016]/90 border-rose-pink/35 text-cream shadow-[0_12px_30px_rgba(0,0,0,0.45)]',
  mint: 'bg-[#f1fcf7]/95 border-mint-green text-chocolate shadow-paper',
  lavender: 'bg-[#f8f2fc]/95 border-lavender text-chocolate shadow-paper',
};

export function DialogueBox({
  lines,
  speaker = 'Mochi',
  tone = 'warm',
  className = '',
}: DialogueBoxProps) {
  const list = Array.isArray(lines) ? lines : [lines];
  const key = list.join('|');

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={key}
        initial={{ opacity: 0, y: 12, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -8, scale: 0.96 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className={`relative mx-auto w-full max-w-md rounded-3xl border-2 px-5 py-4 text-center backdrop-blur-sm ${TONES[tone]} ${className}`}
      >
        {speaker && (
          <span
            className={`absolute -top-3 left-6 rounded-full px-3 py-0.5 text-xs font-bold tracking-wide uppercase ${
              tone === 'dark' ? 'bg-rose-pink text-[#1a1016]' : 'bg-rose-pink text-cream'
            }`}
          >
            {speaker}
          </span>
        )}
        <div className="space-y-1.5 font-hand text-xl leading-snug sm:text-2xl">
          {list.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
