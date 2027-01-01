import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface ChapterShellProps {
  children: ReactNode;
  background?: string;
  className?: string;
  centered?: boolean;
  dark?: boolean;
}

export function ChapterShell({
  children,
  background = 'bg-cream',
  className = '',
  centered = true,
  dark = false,
}: ChapterShellProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className={`relative flex min-h-[100dvh] w-full flex-col overflow-x-hidden px-4 pt-16 pb-10 sm:px-6 ${background} ${
        dark ? 'text-cream' : 'text-chocolate paper-grain'
      } ${centered ? 'items-center justify-center' : 'items-center justify-start'} ${className}`}
      style={{ paddingBottom: 'max(2.5rem, env(safe-area-inset-bottom))' }}
    >
      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center gap-6">
        {children}
      </div>
    </motion.section>
  );
}
