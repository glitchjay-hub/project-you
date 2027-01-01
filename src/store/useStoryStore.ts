import { create } from 'zustand';
import {
  AudioMood,
  ChapterId,
  ProposalConfig,
  ProposalResponse,
} from '../types';
import { DEFAULT_PROPOSAL_CONFIG } from '../config/proposal.config';
import { audioEngine } from '../engines/audioEngine';

const STORAGE_CONFIG_KEY = 'project_you_config_v1';
const STORAGE_PROGRESS_KEY = 'project_you_progress_v1';

const CHAPTER_MOODS: Record<ChapterId, AudioMood> = {
  invitation: 'mystery',
  'meet-mochi': 'playful',
  investigation: 'mystery',
  'scratch-card': 'playful',
  chemistry: 'magical',
  captcha: 'playful',
  'fortune-cookie': 'playful',
  'magic-doors': 'magical',
  'heart-catcher': 'playful',
  'magic-mirror': 'magical',
  treasure: 'magical',
  'system-error': 'mystery',
  universe: 'bouquet',
  photograph: 'romantic',
  confession: 'romantic',
  proposal: 'romantic',
  celebration: 'celebration',
  letters: 'romantic',
  reasons: 'romantic',
  gallery: 'romantic',
  future: 'magical',
  bouquet: 'bouquet',
  ending: 'romantic',
};

function loadSavedConfig(): ProposalConfig {
  if (typeof window === 'undefined') return DEFAULT_PROPOSAL_CONFIG;
  try {
    const raw = window.localStorage.getItem(STORAGE_CONFIG_KEY);
    if (!raw) return DEFAULT_PROPOSAL_CONFIG;
    const parsed = JSON.parse(raw) as Partial<ProposalConfig>;
    return {
      ...DEFAULT_PROPOSAL_CONFIG,
      ...parsed,
      theme: { ...DEFAULT_PROPOSAL_CONFIG.theme, ...(parsed.theme ?? {}) },
      audio: { ...DEFAULT_PROPOSAL_CONFIG.audio, ...(parsed.audio ?? {}) },
      enabledChapters: {
        ...DEFAULT_PROPOSAL_CONFIG.enabledChapters,
        ...(parsed.enabledChapters ?? {}),
      },
      buttonModes: {
        ...DEFAULT_PROPOSAL_CONFIG.buttonModes,
        ...(parsed.buttonModes ?? {}),
      },
      easterEggs: {
        ...DEFAULT_PROPOSAL_CONFIG.easterEggs,
        ...(parsed.easterEggs ?? {}),
      },
      bouquetCustomization: {
        ...DEFAULT_PROPOSAL_CONFIG.bouquetCustomization,
        ...(parsed.bouquetCustomization ?? {}),
      },
    };
  } catch {
    return DEFAULT_PROPOSAL_CONFIG;
  }
}

interface ProgressSnapshot {
  heartsCollected: number;
  openedLetters: string[];
  easterEggsFound: string[];
}

function loadProgress(): ProgressSnapshot {
  if (typeof window === 'undefined') {
    return { heartsCollected: 0, openedLetters: [], easterEggsFound: [] };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_PROGRESS_KEY);
    if (!raw) return { heartsCollected: 0, openedLetters: [], easterEggsFound: [] };
    const parsed = JSON.parse(raw) as Partial<ProgressSnapshot>;
    return {
      heartsCollected: typeof parsed.heartsCollected === 'number' ? parsed.heartsCollected : 0,
      openedLetters: Array.isArray(parsed.openedLetters) ? parsed.openedLetters : [],
      easterEggsFound: Array.isArray(parsed.easterEggsFound) ? parsed.easterEggsFound : [],
    };
  } catch {
    return { heartsCollected: 0, openedLetters: [], easterEggsFound: [] };
  }
}

function saveProgress(snap: ProgressSnapshot) {
  try {
    window.localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(snap));
  } catch {
    // ignore storage quota errors
  }
}

interface StoryState {
  config: ProposalConfig;
  currentChapter: ChapterId;
  completedChapters: ChapterId[];
  heartsCollected: number; // 0..3 mystery keys
  openedLetters: string[];
  easterEggsFound: string[];
  proposalResponse: ProposalResponse;
  exitedEarly: boolean;
  muted: boolean;
  volume: number;
  toastMessage: string | null;
  creatorOpen: boolean;

  // Actions
  goToChapter: (chapter: ChapterId) => void;
  nextChapter: () => void;
  prevChapter: () => void;
  markCompleted: (chapter: ChapterId) => void;
  collectHeart: (amount?: number) => void;
  markLetterOpened: (id: string) => void;
  discoverEasterEgg: (id: string, message: string) => void;
  setProposalResponse: (response: ProposalResponse) => void;
  setExitedEarly: (exited: boolean) => void;
  toggleMute: () => void;
  setVolume: (v: number) => void;
  showToast: (msg: string | null) => void;
  setCreatorOpen: (open: boolean) => void;
  updateConfig: (patch: Partial<ProposalConfig>) => void;
  resetConfig: () => void;
  replayExperience: () => void;
  getActiveSequence: () => ChapterId[];
}

const initialProgress = loadProgress();
const initialConfig = loadSavedConfig();

export const useStoryStore = create<StoryState>((set, get) => ({
  config: initialConfig,
  currentChapter: 'invitation',
  completedChapters: [],
  heartsCollected: initialProgress.heartsCollected,
  openedLetters: initialProgress.openedLetters,
  easterEggsFound: initialProgress.easterEggsFound,
  proposalResponse: 'pending',
  exitedEarly: false,
  muted: false,
  volume: initialConfig.audio.volume,
  toastMessage: null,
  creatorOpen: false,

  getActiveSequence: () => {
    const { config } = get();
    return config.chapterOrder.filter((id) => {
      if (!config.enabledChapters[id]) return false;
      // Only skip empty memory gallery gracefully if sender hasn't added photos
      return true;
    });
  },

  goToChapter: (chapter) => {
    const mood = CHAPTER_MOODS[chapter];
    audioEngine.setMood(mood);
    set({ currentChapter: chapter, exitedEarly: false });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  },

  nextChapter: () => {
    const { currentChapter, completedChapters, getActiveSequence, proposalResponse } = get();
    const seq = getActiveSequence();
    const idx = seq.indexOf(currentChapter);
    const updatedCompleted = completedChapters.includes(currentChapter)
      ? completedChapters
      : [...completedChapters, currentChapter];

    let nextIdx = idx + 1;
    // Skip celebration if user didn't accept
    if (seq[nextIdx] === 'celebration' && proposalResponse !== 'accepted') {
      nextIdx++;
    }
    const next = seq[nextIdx] ?? 'ending';
    audioEngine.setMood(CHAPTER_MOODS[next]);
    set({
      currentChapter: next,
      completedChapters: updatedCompleted,
      exitedEarly: false,
    });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  },

  prevChapter: () => {
    const { currentChapter, getActiveSequence } = get();
    const seq = getActiveSequence();
    const idx = seq.indexOf(currentChapter);
    if (idx > 0) {
      const prev = seq[idx - 1];
      audioEngine.setMood(CHAPTER_MOODS[prev]);
      set({ currentChapter: prev });
    }
  },

  markCompleted: (chapter) => {
    const { completedChapters } = get();
    if (!completedChapters.includes(chapter)) {
      set({ completedChapters: [...completedChapters, chapter] });
    }
  },

  collectHeart: () => {
    const { heartsCollected, openedLetters, easterEggsFound } = get();
    const next = Math.min(3, heartsCollected + 1);
    audioEngine.playSfx('heart-collect');
    set({ heartsCollected: next });
    saveProgress({ heartsCollected: next, openedLetters, easterEggsFound });
  },

  markLetterOpened: (id) => {
    const { openedLetters, heartsCollected, easterEggsFound } = get();
    if (openedLetters.includes(id)) return;
    const next = [...openedLetters, id];
    set({ openedLetters: next });
    saveProgress({ heartsCollected, openedLetters: next, easterEggsFound });
  },

  discoverEasterEgg: (id, message) => {
    const { easterEggsFound, heartsCollected, openedLetters } = get();
    const isNew = !easterEggsFound.includes(id);
    const next = isNew ? [...easterEggsFound, id] : easterEggsFound;
    if (isNew) {
      audioEngine.playSfx('sparkle');
      saveProgress({ heartsCollected, openedLetters, easterEggsFound: next });
    }
    set({ easterEggsFound: next, toastMessage: message });
    window.setTimeout(() => {
      if (get().toastMessage === message) {
        set({ toastMessage: null });
      }
    }, 3600);
  },

  setProposalResponse: (response) => {
    set({ proposalResponse: response });
    if (response === 'accepted') {
      audioEngine.playSfx('celebrate');
      audioEngine.setMood('celebration');
    }
  },

  setExitedEarly: (exited) => set({ exitedEarly: exited }),

  toggleMute: () => {
    const next = !get().muted;
    audioEngine.unlock();
    audioEngine.setMuted(next);
    set({ muted: next });
  },

  setVolume: (v) => {
    audioEngine.setVolume(v);
    set({ volume: v });
  },

  showToast: (msg) => {
    set({ toastMessage: msg });
    if (msg) {
      window.setTimeout(() => {
        if (get().toastMessage === msg) set({ toastMessage: null });
      }, 3200);
    }
  },

  setCreatorOpen: (open) => set({ creatorOpen: open }),

  updateConfig: (patch) => {
    const next = {
      ...get().config,
      ...patch,
    };
    set({ config: next });
    try {
      window.localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
    if (patch.audio?.customMusicUrl !== undefined) {
      audioEngine.setCustomMusic(patch.audio.customMusicUrl);
    }
  },

  resetConfig: () => {
    set({ config: DEFAULT_PROPOSAL_CONFIG });
    try {
      window.localStorage.removeItem(STORAGE_CONFIG_KEY);
    } catch {
      // ignore
    }
  },

  replayExperience: () => {
    audioEngine.setMood('mystery');
    set({
      currentChapter: 'invitation',
      completedChapters: [],
      heartsCollected: 0,
      openedLetters: [],
      proposalResponse: 'pending',
      exitedEarly: false,
    });
    saveProgress({ heartsCollected: 0, openedLetters: [], easterEggsFound: get().easterEggsFound });
  },
}));
