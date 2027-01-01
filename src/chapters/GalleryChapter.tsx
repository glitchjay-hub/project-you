import { Camera, Heart } from 'lucide-react';
import { ChapterShell } from '../components/transitions/ChapterShell';
import { DialogueBox } from '../components/dialogues/DialogueBox';
import { useStoryStore } from '../store/useStoryStore';

export function GalleryChapter() {
  const config = useStoryStore((s) => s.config);
  const nextChapter = useStoryStore((s) => s.nextChapter);

  const hasMemories = config.memories.length > 0;

  return (
    <ChapterShell background="bg-gradient-to-b from-cream via-[#f9ede4] to-soft-pink/40">
      <div className="text-center">
        <span className="inline-flex items-center gap-1 rounded-full bg-white px-4 py-1 text-xs font-bold tracking-widest text-chocolate uppercase shadow-sm">
          <Camera className="h-3.5 w-3.5 text-rose-pink" /> Scrapbook Corner
        </span>
        <h2 className="mt-2 font-display text-4xl font-bold text-chocolate sm:text-5xl">
          {hasMemories ? 'Little Polaroid Moments' : 'Waiting for Real Moments'}
        </h2>
      </div>

      {hasMemories ? (
        <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2">
          {config.memories.map((mem, idx) => (
            <figure
              key={mem.id}
              className={`relative rounded-sm border border-chocolate/15 bg-white p-3 pb-5 shadow-paper ${
                idx % 2 === 0 ? '-rotate-1' : 'rotate-1'
              }`}
            >
              <span className="washi-tape absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 -rotate-2 rounded-sm" />
              <img
                src={mem.imageUrl}
                alt={mem.caption}
                className="aspect-[4/3] w-full rounded-sm object-cover"
              />
              <figcaption className="mt-3 text-center font-hand text-xl text-chocolate">
                {mem.caption}
              </figcaption>
              {mem.voiceUrl && (
                <audio controls src={mem.voiceUrl} className="mt-2 h-8 w-full" />
              )}
            </figure>
          ))}
        </div>
      ) : (
        <div className="relative w-full max-w-md rounded-sm border border-chocolate/15 bg-white p-6 text-center shadow-paper">
          <span className="washi-tape absolute -top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 rounded-sm" />
          <div className="flex aspect-[4/3] flex-col items-center justify-center rounded-sm border-2 border-dashed border-rose-pink/50 bg-cream/70 p-6">
            <Heart className="mb-3 h-10 w-10 fill-soft-pink text-rose-pink" />
            <p className="font-hand text-2xl text-chocolate">
              Blank polaroid space reserved for real memories.
            </p>
            <p className="mt-2 text-xs text-chocolate/60">
              Reserved for all the little moments still waiting to be captured.
            </p>
          </div>
        </div>
      )}

      <DialogueBox
        lines={
          hasMemories
            ? ['Every single polaroid here means the world.']
            : ['Best stories still have blank pages waiting to be filled!']
        }
      />

      <button type="button" onClick={nextChapter} className="btn-kawaii-yes px-8 py-3 text-base">
        A note from the future →
      </button>
    </ChapterShell>
  );
}
