export type Language = 'en' | 'hinglish';

export type ChapterId =
  | 'invitation'
  | 'meet-mochi'
  | 'investigation'
  | 'scratch-card'
  | 'chemistry'
  | 'captcha'
  | 'fortune-cookie'
  | 'magic-doors'
  | 'heart-catcher'
  | 'magic-mirror'
  | 'treasure'
  | 'system-error'
  | 'universe'
  | 'photograph'
  | 'confession'
  | 'proposal'
  | 'celebration'
  | 'letters'
  | 'reasons'
  | 'gallery'
  | 'future'
  | 'bouquet'
  | 'ending';

export type MochiExpression =
  | 'idle'
  | 'happy'
  | 'blush'
  | 'confused'
  | 'suspicious'
  | 'surprised'
  | 'mischievous'
  | 'crying'
  | 'laughing'
  | 'sleepy'
  | 'nervous'
  | 'celebrating'
  | 'determined'
  | 'shocked';

export type MochiAnimation =
  | 'idle'
  | 'walk'
  | 'run'
  | 'jump'
  | 'sit'
  | 'sleep'
  | 'wave'
  | 'laugh'
  | 'blush'
  | 'cry'
  | 'confused'
  | 'suspicious'
  | 'surprised'
  | 'mischievous'
  | 'facepalm'
  | 'dance'
  | 'celebrate'
  | 'grab'
  | 'push'
  | 'eat'
  | 'carry-envelope'
  | 'cast-spell'
  | 'offer-flower'
  | 'hide'
  | 'peek';

export type MochiCostume =
  | 'none'
  | 'detective'
  | 'magician'
  | 'scientist'
  | 'astronaut'
  | 'chef'
  | 'thief'
  | 'gentleman'
  | 'sleepy'
  | 'celebration'
  | 'messenger'
  | 'glasses';

export type PlayfulButtonMode =
  | 'random-displacement'
  | 'cursor-avoidance'
  | 'progressive-shrink'
  | 'opposite-enlarge'
  | 'glass-shatter'
  | 'pixel-disintegrate'
  | 'magical-transform'
  | 'black-hole'
  | 'gravity-reversal'
  | 'balloon-float'
  | 'mascot-steal'
  | 'mascot-eat'
  | 'portal-teleport'
  | 'ice-freeze'
  | 'rocket-launch'
  | 'system-malfunction'
  | 'elastic-bounce'
  | 'dramatic-zoom'
  | 'earthquake-shake'
  | 'floor-fall'
  | 'split-mini'
  | 'butterflies'
  | 'paper-airplane'
  | 'wheel-roll'
  | 'tail-carry';

export type BouquetType = 'classic' | 'crimson' | 'midnight' | 'pastel';

export type PaletteId = 'stargazer' | 'velvet' | 'champagne' | 'aurora' | 'sakura';

export type BouquetNameStyle =
  | 'ascii-particles'
  | 'rose-petals'
  | 'golden-handwritten'
  | 'pink-neon'
  | 'star-constellation'
  | 'butterflies'
  | 'flower-letters';

export type FlowerSpecies = 'lilies-and-roses' | 'velvet-roses' | 'stargazer-lilies' | 'pastel-garden';

export type RenderMode = 'ascii' | 'particles';

export type AudioMood =
  | 'mystery'
  | 'playful'
  | 'magical'
  | 'romantic'
  | 'celebration'
  | 'bouquet'
  | 'silent';

export interface PaletteColors {
  id: PaletteId;
  name: string;
  swatch: [string, string, string];
  lilyCore: string;
  lilyMid: string;
  lilyEdge: string;
  lilySpot: string;
  roseSoft: string;
  roseSoftEdge: string;
  roseDeep: string;
  roseDeepEdge: string;
  paperLight: string;
  paperMid: string;
  paperShadow: string;
  ribbon: string;
  accentFlower: string;
  accentCenter: string;
  stem: string;
  leafLight: string;
  leafDark: string;
  ambientA: string;
  ambientB: string;
}

export interface BouquetCustomization {
  species: FlowerSpecies;
  size: number; // 0.78 .. 1.25 scale multiplier
  nameStyle: BouquetNameStyle;
  nameColor: string;
  useCustomColors: boolean;
  flowerPrimaryColor: string;
  flowerSecondaryColor: string;
  paperColor: string;
  ribbonColor: string;
}

export interface TelemetryData {
  fps: number;
  particleCount: number;
  progress: number;
  elapsedSeconds: number;
  phase: string;
  renderMode: RenderMode;
  cameraDistance: number;
  isPlaying: boolean;
}

export interface FlowerCenterMeta {
  id: number;
  position: [number, number, number];
  radius: number;
  color: string;
  kind: 'lily' | 'rose' | 'babysbreath';
}

export const FORMATION_DURATION = 14.5;

export interface ClueItem {
  id: string;
  title: string;
  note: string;
  tag: string;
}

export interface OpenWhenLetter {
  id: string;
  title: string;
  sealColor: string;
  envelopeColor: string;
  greeting: string;
  body: string;
  closing: string;
}

export interface MemoryItem {
  id: string;
  imageUrl: string;
  caption: string;
  date?: string;
  voiceUrl?: string;
}

export interface ProposalConfig {
  senderName: string;
  senderNickname: string;
  recipientName: string;
  recipientNickname: string;
  senderInitial: string;
  recipientInitial: string;
  signature: string;
  language: Language;
  proposalQuestion: string;
  proposalAltQuestion: string;
  confessionParagraphs: string[];
  clues: ClueItem[];
  scratchCardMessage: string;
  fortunes: string[];
  compliments: string[];
  doorCompliments: string[];
  doorSecret: string;
  doorFutureHeadline: string;
  doorFutureBody: string;
  fireflyMessageWords: string[];
  puzzleCaption: string;
  puzzleImageUrl: string;
  reasons: string[];
  letters: OpenWhenLetter[];
  memories: MemoryItem[];
  futureMessageTitle: string;
  futureMessageBody: string;
  finalMessageLines: string[];
  mochiFinalLines: string[];
  palette: PaletteId;
  bouquetType: BouquetType;
  bouquetCustomization: BouquetCustomization;
  theme: {
    cream: string;
    softPink: string;
    rosePink: string;
    romanticRed: string;
    cherryRed: string;
    mintGreen: string;
    chocolate: string;
    lavender: string;
    warmGold: string;
  };
  audio: {
    enabledByDefault: boolean;
    volume: number;
    customMusicUrl?: string;
  };
  enabledChapters: Record<ChapterId, boolean>;
  chapterOrder: ChapterId[];
  buttonModes: Partial<Record<ChapterId, PlayfulButtonMode>>;
  easterEggs: {
    moonSecret: string;
    hatClue: string;
    cookieJoke: string;
    secretWhisper: string;
    hiddenHeartCompliment: string;
  };
  animationSpeed: number;
}

export type ProposalResponse = 'pending' | 'accepted' | 'declined';
