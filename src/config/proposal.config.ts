import { ChapterId, ProposalConfig } from '../types';

export const DEFAULT_CHAPTER_ORDER: ChapterId[] = [
  'invitation',
  'meet-mochi',
  'investigation',
  'scratch-card',
  'chemistry',
  'captcha',
  'fortune-cookie',
  'magic-doors',
  'heart-catcher',
  'magic-mirror',
  'treasure',
  'system-error',
  'universe',
  'photograph',
  'confession',
  'proposal',
  'celebration',
  'letters',
  'reasons',
  'gallery',
  'future',
  'bouquet',
  'ending',
];

export const CHAPTER_LABELS: Record<ChapterId, string> = {
  invitation: '00 · Confidential Invitation',
  'meet-mochi': '01 · Meet Mochi',
  investigation: '02 · Secret Admirer Case',
  'scratch-card': '03 · Secret Scratch Card',
  chemistry: '04 · Love Chemistry Lab',
  captcha: '05 · Romantic CAPTCHA',
  'fortune-cookie': '06 · Fortune Cookies',
  'magic-doors': '07 · Three Magic Doors',
  'heart-catcher': '08 · Heart Catcher',
  'magic-mirror': '09 · Magic Mirror',
  treasure: '10 · Locked Treasure Chest',
  'system-error': '11 · ERROR 143 Diagnostics',
  universe: '12 · Our Little Universe',
  photograph: '13 · Mystery Photograph',
  confession: '14 · The Final Secret',
  proposal: '15 · The Proposal',
  celebration: '16 · Mission Successful!',
  letters: '17 · Open When Letters',
  reasons: '18 · Reasons I Like You',
  gallery: '19 · Scrapbook Corner',
  future: '20 · Note From the Future',
  bouquet: '21 · Flowers That Never Wilt',
  ending: "22 · Mochi's Goodbye",
};

/**
 * Central personalisation configuration.
 * Edit values here OR visually in Creator Mode (Ctrl+Shift+E or ?creator=1).
 * Dynamic tokens supported: [Recipient Name], [Recipient Nickname], [Sender Name],
 * [Sender Nickname], [Initials], [Signature].
 */
export const DEFAULT_PROPOSAL_CONFIG: ProposalConfig = {
  senderName: 'Sid',
  senderNickname: 'Sid',
  recipientName: 'Jiya',
  recipientNickname: 'Jiya',
  senderInitial: 'S',
  recipientInitial: 'J',
  signature: 'Always yours, Sid',
  language: 'en',

  proposalQuestion: '[Recipient Name], is it illegal if I call you my girlfriend now?',
  proposalAltQuestion: 'Would you give me a chance to be someone special in your life?',

  confessionParagraphs: [
    "I don't know the exact moment it happened, but somewhere between our conversations, your little habits, and the way ordinary moments suddenly felt lighter around you… I realised that I really like you, [Recipient Nickname].",
    'I wanted to tell you in a way that felt different. Not just a quick text sent at midnight, but something handcrafted you could smile at and remember.',
    "And there's one question I've been holding close for a while…",
  ],

  clues: [
    {
      id: 'clue-1',
      title: 'Evidence #01',
      note: 'Someone genuinely smiles every single time [Recipient Nickname]\'s notification pops up.',
      tag: 'Verified',
    },
    {
      id: 'clue-2',
      title: 'Evidence #02',
      note: 'Someone quietly remembers the tiny details and random stories [Recipient Name] tells.',
      tag: 'Confirmed',
    },
    {
      id: 'clue-3',
      title: 'Evidence #03',
      note: 'Someone spent quiet late nights putting together a secret surprise just for [Recipient Name].',
      tag: 'Classified',
    },
  ],

  scratchCardMessage: "Plot twist: You're the reason someone smiles at their phone, [Recipient Nickname].",

  fortunes: [
    'Someone is quietly hoping to become your favourite person, [Recipient Nickname].',
    'An unexpected confession is much closer than you think.',
    "Someone's favourite part of the day might be talking to you, [Recipient Name].",
  ],

  compliments: [
    'Your smile deserves its own fan club, [Recipient Nickname].',
    "You're more special than you realise.",
    "Someone's day genuinely gets better because of you.",
    "You don't have to be perfect to be someone's favourite person.",
  ],

  doorCompliments: [
    'Effortlessly cute',
    'Unreasonably good laugh',
    'Warmest energy in any room',
    'Impossible to forget',
    'Kind in the quietest ways',
    'Certified day-maker',
  ],

  doorSecret: 'Someone has probably rewritten this confession a hundred times in their head.',
  doorFutureHeadline: 'Breaking News: Two adorable people finally admit they like each other.',
  doorFutureBody:
    'Disclaimer: This completely fictional newspaper was printed by Mochi Press. Witnesses report excessive smiling, stolen glances, and terrible jokes that somehow still work.',

  fireflyMessageWords: ['You', 'make', 'the', 'ordinary', 'feel', 'magical'],

  puzzleCaption: 'Some moments are ordinary until the right person becomes part of them.',
  puzzleImageUrl: '',

  reasons: [
    'Your smile',
    'Your laugh',
    'Your kindness',
    'Your personality',
    'Your little habits',
    'The way you talk',
    'The way you make ordinary moments special',
    'The way you are simply yourself',
  ],

  letters: [
    {
      id: 'miss-me',
      title: 'Open when you miss me',
      sealColor: '#E63946',
      envelopeColor: '#FFD6E0',
      greeting: 'Hey, [Recipient Nickname],',
      body: "If you're reading this because you miss me a little, just know I'm probably thinking of you too. Close your eyes for three seconds, smile, and imagine me waving awkwardly from across the room.",
      closing: 'Always a message away,',
    },
    {
      id: 'sad',
      title: "Open when you're sad",
      sealColor: '#B91C3C',
      envelopeColor: '#FDE2E4',
      greeting: 'Dear [Recipient Name],',
      body: "Bad days are loud, but they're never forever. You don't have to pretend to be okay every minute. Take a soft breath, drink some water, and let yourself rest. You're cared for more than you know.",
      closing: 'Sending you a quiet hug,',
    },
    {
      id: 'insecure',
      title: 'Open when you feel insecure',
      sealColor: '#D64564',
      envelopeColor: '#FCE1E4',
      greeting: 'Hey [Recipient Nickname], read this closely,',
      body: 'If your brain is being unfair to you today, borrow my eyes for a second. I see someone genuinely wonderful, thoughtful, funny, and impossible not to admire — flaws and all.',
      closing: 'Never forget that,',
    },
    {
      id: 'think-of-us',
      title: 'Open when you think of us',
      sealColor: '#E63946',
      envelopeColor: '#FFE5EC',
      greeting: 'Hi [Recipient Nickname],',
      body: 'Every good story has a chapter that starts quietly before it becomes a favourite. Whatever our chapters look like ahead, I really love the pages we have right here.',
      closing: 'Grateful I met you,',
    },
    {
      id: 'cant-sleep',
      title: "Open when you can't sleep",
      sealColor: '#8C5E8A',
      envelopeColor: '#E7D8F5',
      greeting: 'Late night owl,',
      body: "Put your phone down in a minute, relax your shoulders, unclench your jaw. Let tonight's worries wait until morning — the stars have everything under control for now.",
      closing: 'Sweet dreams, [Recipient Nickname],',
    },
    {
      id: 'bad-day',
      title: "Open when you've had a bad day",
      sealColor: '#C84B59',
      envelopeColor: '#F9D5DA',
      greeting: 'Hey [Recipient Name],',
      body: "You survived today, and that's more than enough. Put on your comfiest clothes, grab something warm or sweet, and officially clock out from stressing. Tomorrow gets a fresh start.",
      closing: 'Proud of you,',
    },
    {
      id: 'need-smile',
      title: 'Open when you need a smile',
      sealColor: '#E63946',
      envelopeColor: '#FFCCD5',
      greeting: 'Emergency smile delivery for [Recipient Nickname]!',
      body: 'Friendly reminder that a tiny red panda literally ate a button earlier because he thought it was a cookie. Also: you look really cute when you try not to smile.',
      closing: 'With a goofy grin,',
    },
    {
      id: 'reminder',
      title: 'Open when you need a reminder',
      sealColor: '#D4A017',
      envelopeColor: '#FFF0D4',
      greeting: 'Just in case you forgot, [Recipient Name]:',
      body: "You matter. Your laugh matters. Your little dreams matter. And out of billions of people on a spinning rock in space, I'm ridiculously glad our paths crossed.",
      closing: 'With all my heart,',
    },
  ],

  memories: [],

  futureMessageTitle: 'A little imaginary message from the future…',
  futureMessageBody:
    "Dear present-day us, no promises about how the plot twists — but I like to imagine late-night drives, shared playlists, laughing over silly food experiments, and looking back at this little surprise with a huge grin. Just a hopeful daydream, written with a lot of heart.",

  mochiFinalLines: [
    'Hey, [Recipient Name]...',
    'Some surprises end when you close them.',
    'But I hope this one stays with you a little longer.',
    'These flowers are yours.',
    'And so is this little memory.',
  ],

  finalMessageLines: [
    'For you, [Recipient Name] ♡',
    'I could have given you flowers that would last a few days.',
    'But I wanted to give you something that would last a little longer.',
    'Something as special as you.',
    'With love, [Sender Name].',
  ],

  palette: 'stargazer',
  bouquetType: 'classic',

  bouquetCustomization: {
    species: 'lilies-and-roses',
    size: 1.0,
    nameStyle: 'ascii-particles',
    nameColor: '#ffd6e0',
    useCustomColors: false,
    flowerPrimaryColor: '#ff4f8b',
    flowerSecondaryColor: '#b91c3c',
    paperColor: '#f0b2c5',
    ribbonColor: '#fffafd',
  },

  theme: {
    cream: '#FFF5EB',
    softPink: '#FFD6E0',
    rosePink: '#FF8FAB',
    romanticRed: '#E63946',
    cherryRed: '#B91C3C',
    mintGreen: '#A8E6CF',
    chocolate: '#632D38',
    lavender: '#CDB4DB',
    warmGold: '#FFD700',
  },

  audio: {
    enabledByDefault: true,
    volume: 0.42,
    customMusicUrl: '',
  },

  enabledChapters: DEFAULT_CHAPTER_ORDER.reduce(
    (acc, id) => {
      acc[id] = true;
      return acc;
    },
    {} as Record<ChapterId, boolean>
  ),

  chapterOrder: [...DEFAULT_CHAPTER_ORDER],

  buttonModes: {
    'meet-mochi': 'cursor-avoidance',
    investigation: 'opposite-enlarge',
    'scratch-card': 'glass-shatter',
    chemistry: 'magical-transform',
    captcha: 'mascot-steal',
    'fortune-cookie': 'mascot-eat',
    'magic-doors': 'portal-teleport',
    'heart-catcher': 'gravity-reversal',
    'magic-mirror': 'ice-freeze',
    treasure: 'black-hole',
    'system-error': 'pixel-disintegrate',
    universe: 'rocket-launch',
  },

  easterEggs: {
    moonSecret: 'Even the moon whispers your name on quiet nights, [Recipient Nickname].',
    hatClue: 'Case note: Mochi suspects you already guessed who sent this.',
    cookieJoke: 'Fortune #404: Calories do not count inside love letters.',
    secretWhisper: 'A quiet promise: there will always be a smile waiting for you here.',
    hiddenHeartCompliment: 'Bonus secret: You just unlocked an extra invisible hug.',
  },

  animationSpeed: 1,
};

export const HINGLISH_OVERRIDES: Partial<Record<string, string>> = {
  mochiIntro1: 'Shhh... kisi ko batana mat.',
  mochiIntro2: 'Hey, [Recipient Nickname]! Main Mochi hoon, aur mujhe ek bahut important mission mila hai.',
  mochiIntro3: 'Kisi ne mujhe bheja hai kyunki woh khud thoda nervous hai.',
  mochiIntro4: 'Kya tum investigate karna chahogi?',
  heyWhereGoing: 'Arre! Kahan bhaag rahi ho?',
  notEvenCurious: 'Thodi si bhi curious nahi ho?',
  secretPrettyGood: 'Trust me, secret sach mein cute hai!',
  oopsAccident: 'Oops... pakka galti se hua tha.',
  caughtFeelings: 'Tumne saare hearts pakad liye… par kisi ne already feelings pakad li hain.',
  cookieSorry: 'Sorry… mujhe laga yeh cookie hai.',
  missionSuccess: 'MAIN JEET GAYA! SACH MEIN!',
};
