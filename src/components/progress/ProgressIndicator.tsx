import { Heart, Lock, Sparkles, Star, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'framer-motion';
import { useStoryStore } from '../../store/useStoryStore';

export function ProgressIndicator() {
  const currentChapter = useStoryStore((s) => s.currentChapter);
  const getActiveSequence = useStoryStore((s) => s.getActiveSequence);
  const heartsCollected = useStoryStore((s) => s.heartsCollected);
  const muted = useStoryStore((s) => s.muted);
  const toggleMute = useStoryStore((s) => s.toggleMute);
  const discoverEasterEgg = useStoryStore((s) => s.discoverEasterEgg);
  const config = useStoryStore((s) => s.config);

  const isDark =
    currentChapter === 'invitation' ||
    currentChapter === 'system-error' ||
    currentChapter === 'universe' ||
    currentChapter === 'bouquet' ||
    currentChapter === 'ending';

  const seq = getActiveSequence();
  const idx = Math.max(0, seq.indexOf(currentChapter));
  const totalMilestones = 6;
  const filledStars = Math.min(
    totalMilestones,
    Math.ceil(((idx + 1) / Math.max(1, seq.length)) * totalMilestones)
  );

  if (currentChapter === 'invitation') {
    return null;
  }

  return (
    <header
      className="pointer-events-none fixed top-0 right-0 left-0 z-50 flex items-center justify-between px-4 py-3 sm:px-6"
      style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}
    >
      {/* Mysterious star progress (no chapter list spoiler!) */}
      <div
        className={`pointer-events-auto flex items-center gap-1.5 rounded-full border px-3 py-1.5 backdrop-blur-md transition-colors ${
          isDark
            ? 'border-white/15 bg-black/45 text-cream'
            : 'border-chocolate/15 bg-cream/85 text-chocolate shadow-sm'
        }`}
        aria-label={`Progress: ${filledStars} of ${totalMilestones} milestones reached`}
      >
        {Array.from({ length: totalMilestones }).map((_, i) => {
          const unlocked = i < filledStars;
          return (
            <motion.span
              key={i}
              initial={false}
              animate={{ scale: unlocked ? [1, 1.25, 1] : 1 }}
              transition={{ duration: 0.35 }}
            >
              {unlocked ? (
                <Star className="h-3.5 w-3.5 fill-warm-gold text-warm-gold" />
              ) : (
                <Lock className="h-3 w-3 opacity-35" />
              )}
            </motion.span>
          );
        })}
      </div>

      {/* Right controls: 3 collectible key hearts + mute */}
      <div className="pointer-events-auto flex items-center gap-2">
        <button
          type="button"
          onClick={() => discoverEasterEgg('hidden-heart', config.easterEggs.hiddenHeartCompliment)}
          className={`flex items-center gap-1 rounded-full border px-2.5 py-1.5 backdrop-blur-md transition-transform active:scale-95 ${
            isDark
              ? 'border-white/15 bg-black/45 text-cream'
              : 'border-chocolate/15 bg-cream/85 text-chocolate shadow-sm'
          }`}
          title="Collectible hearts"
          aria-label={`${heartsCollected} of 3 collectible hearts`}
        >
          {[0, 1, 2].map((i) => (
            <Heart
              key={i}
              className={`h-3.5 w-3.5 transition-all ${
                i < heartsCollected
                  ? 'scale-110 fill-romantic-red text-romantic-red drop-shadow-[0_0_6px_rgba(230,57,70,0.6)]'
                  : 'opacity-30'
              }`}
            />
          ))}
          {heartsCollected === 3 && <Sparkles className="ml-0.5 h-3 w-3 text-warm-gold" />}
        </button>

        <button
          type="button"
          onClick={toggleMute}
          className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-transform active:scale-95 ${
            isDark
              ? 'border-white/15 bg-black/45 text-cream hover:bg-black/65'
              : 'border-chocolate/15 bg-cream/85 text-chocolate shadow-sm hover:bg-soft-pink/60'
          }`}
          aria-label={muted ? 'Unmute music' : 'Mute music'}
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
}
