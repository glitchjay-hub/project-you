import { lazy, Suspense, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useStoryStore } from './store/useStoryStore';
import { ProgressIndicator } from './components/progress/ProgressIndicator';
import { EasterEggToast } from './components/EasterEggToast';
import { CreatorPanel } from './creator/CreatorPanel';
import { InvitationChapter } from './chapters/InvitationChapter';

// Lazy-load chapters & heavy Three.js bouquet so opening screen is instant
const MeetMochiChapter = lazy(() =>
  import('./chapters/MeetMochiChapter').then((m) => ({ default: m.MeetMochiChapter }))
);
const InvestigationChapter = lazy(() =>
  import('./chapters/InvestigationChapter').then((m) => ({ default: m.InvestigationChapter }))
);
const ScratchCardChapter = lazy(() =>
  import('./chapters/ScratchCardChapter').then((m) => ({ default: m.ScratchCardChapter }))
);
const ChemistryChapter = lazy(() =>
  import('./chapters/ChemistryChapter').then((m) => ({ default: m.ChemistryChapter }))
);
const CaptchaChapter = lazy(() =>
  import('./chapters/CaptchaChapter').then((m) => ({ default: m.CaptchaChapter }))
);
const FortuneCookieChapter = lazy(() =>
  import('./chapters/FortuneCookieChapter').then((m) => ({ default: m.FortuneCookieChapter }))
);
const MagicDoorsChapter = lazy(() =>
  import('./chapters/MagicDoorsChapter').then((m) => ({ default: m.MagicDoorsChapter }))
);
const HeartCatcherChapter = lazy(() =>
  import('./chapters/HeartCatcherChapter').then((m) => ({ default: m.HeartCatcherChapter }))
);
const MagicMirrorChapter = lazy(() =>
  import('./chapters/MagicMirrorChapter').then((m) => ({ default: m.MagicMirrorChapter }))
);
const TreasureChapter = lazy(() =>
  import('./chapters/TreasureChapter').then((m) => ({ default: m.TreasureChapter }))
);
const SystemErrorChapter = lazy(() =>
  import('./chapters/SystemErrorChapter').then((m) => ({ default: m.SystemErrorChapter }))
);
const UniverseChapter = lazy(() =>
  import('./chapters/UniverseChapter').then((m) => ({ default: m.UniverseChapter }))
);
const PhotographChapter = lazy(() =>
  import('./chapters/PhotographChapter').then((m) => ({ default: m.PhotographChapter }))
);
const ConfessionChapter = lazy(() =>
  import('./chapters/ConfessionChapter').then((m) => ({ default: m.ConfessionChapter }))
);
const ProposalChapter = lazy(() =>
  import('./chapters/ProposalChapter').then((m) => ({ default: m.ProposalChapter }))
);
const CelebrationChapter = lazy(() =>
  import('./chapters/CelebrationChapter').then((m) => ({ default: m.CelebrationChapter }))
);
const LettersChapter = lazy(() =>
  import('./chapters/LettersChapter').then((m) => ({ default: m.LettersChapter }))
);
const ReasonsChapter = lazy(() =>
  import('./chapters/ReasonsChapter').then((m) => ({ default: m.ReasonsChapter }))
);
const GalleryChapter = lazy(() =>
  import('./chapters/GalleryChapter').then((m) => ({ default: m.GalleryChapter }))
);
const FutureChapter = lazy(() =>
  import('./chapters/FutureChapter').then((m) => ({ default: m.FutureChapter }))
);
const BouquetChapter = lazy(() =>
  import('./chapters/BouquetChapter').then((m) => ({ default: m.BouquetChapter }))
);
const EndingChapter = lazy(() =>
  import('./chapters/EndingChapter').then((m) => ({ default: m.EndingChapter }))
);

function ChapterFallback() {
  return (
    <div className="flex min-h-[100dvh] w-full items-center justify-center bg-cream font-hand text-2xl text-chocolate/70">
      Preparing the next secret…
    </div>
  );
}

export default function App() {
  const currentChapter = useStoryStore((s) => s.currentChapter);
  const setCreatorOpen = useStoryStore((s) => s.setCreatorOpen);

  // Hidden Creator Mode shortcut: Ctrl+Shift+E or ?creator=1
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('creator') === '1') {
      setCreatorOpen(true);
    }
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        setCreatorOpen(!useStoryStore.getState().creatorOpen);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setCreatorOpen]);

  const renderChapter = () => {
    switch (currentChapter) {
      case 'invitation':
        return <InvitationChapter />;
      case 'meet-mochi':
        return <MeetMochiChapter />;
      case 'investigation':
        return <InvestigationChapter />;
      case 'scratch-card':
        return <ScratchCardChapter />;
      case 'chemistry':
        return <ChemistryChapter />;
      case 'captcha':
        return <CaptchaChapter />;
      case 'fortune-cookie':
        return <FortuneCookieChapter />;
      case 'magic-doors':
        return <MagicDoorsChapter />;
      case 'heart-catcher':
        return <HeartCatcherChapter />;
      case 'magic-mirror':
        return <MagicMirrorChapter />;
      case 'treasure':
        return <TreasureChapter />;
      case 'system-error':
        return <SystemErrorChapter />;
      case 'universe':
        return <UniverseChapter />;
      case 'photograph':
        return <PhotographChapter />;
      case 'confession':
        return <ConfessionChapter />;
      case 'proposal':
        return <ProposalChapter />;
      case 'celebration':
        return <CelebrationChapter />;
      case 'letters':
        return <LettersChapter />;
      case 'reasons':
        return <ReasonsChapter />;
      case 'gallery':
        return <GalleryChapter />;
      case 'future':
        return <FutureChapter />;
      case 'bouquet':
        return <BouquetChapter />;
      case 'ending':
        return <EndingChapter />;
      default:
        return <InvitationChapter />;
    }
  };

  return (
    <main className="relative min-h-[100dvh] w-full overflow-x-hidden">
      <ProgressIndicator />
      <Suspense fallback={<ChapterFallback />}>
        <AnimatePresence mode="wait">{renderChapter()}</AnimatePresence>
      </Suspense>
      <EasterEggToast />
      <CreatorPanel />
    </main>
  );
}
