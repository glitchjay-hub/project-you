import { describe, expect, it, beforeEach } from 'vitest';
import { DEFAULT_CHAPTER_ORDER, DEFAULT_PROPOSAL_CONFIG } from '../config/proposal.config';
import { PALETTES } from '../utils/palettes';
import { formatText, resolveBouquetPalette, speciesToBouquetType } from '../utils/personalize';
import { useStoryStore } from '../store/useStoryStore';

describe('Proposal configuration & personalisation', () => {
  it('defines all 23 story chapters in order', () => {
    expect(DEFAULT_CHAPTER_ORDER.length).toBe(23);
    expect(DEFAULT_CHAPTER_ORDER[0]).toBe('invitation');
    expect(DEFAULT_CHAPTER_ORDER).toContain('proposal');
    expect(DEFAULT_CHAPTER_ORDER).toContain('bouquet');
    expect(DEFAULT_CHAPTER_ORDER[DEFAULT_CHAPTER_ORDER.length - 1]).toBe('ending');
  });

  it('includes 8 editable Open When letters', () => {
    expect(DEFAULT_PROPOSAL_CONFIG.letters).toHaveLength(8);
  });

  it('formats dynamic tokens with recipient and sender names', () => {
    const custom = {
      ...DEFAULT_PROPOSAL_CONFIG,
      recipientName: 'Ananya',
      recipientNickname: 'Annie',
      senderName: 'Jay',
      senderInitial: 'J',
      recipientInitial: 'A',
    };
    expect(formatText('Hey, [Recipient Nickname]! Love, [Sender Name] ([Initials]).', custom)).toBe(
      'Hey, Annie! Love, Jay (J ♥ A).'
    );
  });

  it('contains zero developer references in Mochi goodbye and final message', () => {
    const combined = [
      ...DEFAULT_PROPOSAL_CONFIG.mochiFinalLines,
      ...DEFAULT_PROPOSAL_CONFIG.finalMessageLines,
    ]
      .join(' ')
      .toLowerCase();
    expect(combined).not.toContain('code');
    expect(combined).not.toContain('developer');
    expect(combined).not.toContain('program');
  });

  it('resolves custom bouquet colours and species properly', () => {
    expect(speciesToBouquetType('velvet-roses')).toBe('crimson');
    expect(PALETTES.stargazer.swatch).toHaveLength(3);
    const resolved = resolveBouquetPalette({
      ...DEFAULT_PROPOSAL_CONFIG,
      bouquetCustomization: {
        ...DEFAULT_PROPOSAL_CONFIG.bouquetCustomization,
        useCustomColors: true,
        paperColor: '#abcdef',
        ribbonColor: '#fedcba',
      },
    });
    expect(resolved.paperMid).toBe('#abcdef');
    expect(resolved.ribbon).toBe('#fedcba');
  });
});

describe('Story controller store', () => {
  beforeEach(() => {
    useStoryStore.getState().replayExperience();
  });

  it('advances sequentially and skips celebration if proposal is declined', () => {
    const store = useStoryStore.getState();
    store.goToChapter('proposal');
    store.setProposalResponse('declined');
    store.nextChapter();
    expect(useStoryStore.getState().currentChapter).toBe('letters');
  });

  it('enters celebration when proposal is intentionally accepted', () => {
    const store = useStoryStore.getState();
    store.goToChapter('proposal');
    store.setProposalResponse('accepted');
    store.nextChapter();
    expect(useStoryStore.getState().currentChapter).toBe('celebration');
  });

  it('caps collectible key hearts at 3', () => {
    const store = useStoryStore.getState();
    store.collectHeart();
    store.collectHeart();
    store.collectHeart();
    store.collectHeart();
    expect(useStoryStore.getState().heartsCollected).toBe(3);
  });
});
