import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useStoryStore } from '../store/useStoryStore';

export function EasterEggToast() {
  const toastMessage = useStoryStore((s) => s.toastMessage);
  const showToast = useStoryStore((s) => s.showToast);

  return (
    <AnimatePresence>
      {toastMessage && (
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          className="fixed bottom-6 left-1/2 z-[80] flex max-w-[90vw] -translate-x-1/2 cursor-pointer items-center gap-2 rounded-full border-2 border-warm-gold/70 bg-chocolate px-5 py-2.5 text-center font-hand text-base text-cream shadow-xl sm:text-lg"
          onClick={() => showToast(null)}
          role="status"
        >
          <Sparkles className="h-4 w-4 shrink-0 text-warm-gold" />
          <span>{toastMessage}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
