import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChapterShell } from '../components/transitions/ChapterShell';
import { Mochi } from '../characters/Mochi/Mochi';
import { DialogueBox } from '../components/dialogues/DialogueBox';
import { FloatingAmbient } from '../components/particles/FloatingAmbient';
import { PlayfulButtonPair } from '../engines/PlayfulButtonEngine';
import { useStoryStore } from '../store/useStoryStore';
import { formatText } from '../utils/personalize';
import { HINGLISH_OVERRIDES } from '../config/proposal.config';
import { MochiAnimation, MochiExpression } from '../types';

export function MeetMochiChapter() {
  const config = useStoryStore((s) => s.config);
  const nextChapter = useStoryStore((s) => s.nextChapter);
  const setExitedEarly = useStoryStore((s) => s.setExitedEarly);
  const exitedEarly = useStoryStore((s) => s.exitedEarly);

  const [step, setStep] = useState(0);
  const [reaction, setReaction] = useState<string | null>(null);
  const [mochiExp, setMochiExp] = useState<MochiExpression>('suspicious');
  const [mochiAnim, setMochiAnim] = useState<MochiAnimation>('peek');

  const isHinglish = config.language === 'hinglish';

  const introLines = [
    isHinglish ? HINGLISH_OVERRIDES.mochiIntro1! : "Shhh… don't tell anyone.",
    isHinglish
      ? formatText(HINGLISH_OVERRIDES.mochiIntro2!, config)
      : formatText("Hey, [Recipient Nickname]! I'm Mochi, and I've been given a very important mission.", config),
    isHinglish
      ? HINGLISH_OVERRIDES.mochiIntro3!
      : "Someone sent me here because they're too nervous to tell you something themselves.",
    isHinglish ? HINGLISH_OVERRIDES.mochiIntro4! : 'Would you like to investigate?',
  ];

  useEffect(() => {
    const t1 = window.setTimeout(() => {
      setStep(1);
      setMochiAnim('wave');
      setMochiExp('happy');
    }, 1100);
    return () => window.clearTimeout(t1);
  }, []);

  if (exitedEarly) {
    return (
      <ChapterShell background="bg-gradient-to-b from-cream to-soft-pink/50">
        <Mochi costume="messenger" expression="happy" animation="wave" size={160} />
        <DialogueBox
          lines={[
            'No worries at all!',
            'Mochi will keep this secret safe until you feel curious.',
          ]}
        />
        <button
          type="button"
          onClick={() => setExitedEarly(false)}
          className="btn-kawaii-yes px-7 py-3"
        >
          Wait, I changed my mind!
        </button>
      </ChapterShell>
    );
  }

  const handlePlayful = (count: number) => {
    const quips = isHinglish
      ? [
          HINGLISH_OVERRIDES.heyWhereGoing!,
          HINGLISH_OVERRIDES.notEvenCurious!,
          HINGLISH_OVERRIDES.secretPrettyGood!,
        ]
      : [
          'Hey! Where are you going?',
          "You're not even a little curious?",
          'The secret is actually pretty good!',
        ];
    setReaction(quips[(count - 1) % quips.length]);
    setMochiExp(count % 2 === 0 ? 'mischievous' : 'surprised');
    setMochiAnim(count % 2 === 0 ? 'confused' : 'jump');
  };

  return (
    <ChapterShell background="bg-gradient-to-b from-cream via-[#fff0f4] to-soft-pink/55">
      <FloatingAmbient variant="hearts" count={12} />

      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 120, damping: 14 }}
        className="flex flex-col items-center gap-5"
      >
        <Mochi
          costume="messenger"
          expression={mochiExp}
          animation={mochiAnim}
          size={190}
          holdingEnvelope
        />

        <DialogueBox
          lines={
            reaction
              ? [reaction]
              : step === 0
              ? [introLines[0]]
              : introLines
          }
        />

        {step >= 1 && (
          <PlayfulButtonPair
            mode={config.buttonModes['meet-mochi'] ?? 'cursor-avoidance'}
            yesLabel="Yes, investigate!"
            noLabel="No"
            onYes={nextChapter}
            onPlayfulReaction={handlePlayful}
            allowGracefulExit
            onExit={() => setExitedEarly(true)}
          />
        )}
      </motion.div>
    </ChapterShell>
  );
}
