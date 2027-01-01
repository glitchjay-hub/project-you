import { BouquetType, FlowerSpecies, PaletteColors, ProposalConfig } from '../types';
import { PALETTES } from './palettes';

/**
 * Replaces dynamic name/nickname/initial/signature tokens cleanly throughout the story.
 */
export function formatText(template: string, config: ProposalConfig): string {
  const recName = config.recipientName.trim() || 'you';
  const recNick = config.recipientNickname.trim() || recName;
  const sndName = config.senderName.trim() || 'someone special';
  const sndNick = config.senderNickname.trim() || sndName;
  const sig = config.signature.trim() || sndName;

  return template
    .replace(/\[Recipient Name\]/gi, recName)
    .replace(/\[Recipient Nickname\]/gi, recNick)
    .replace(/\[Sender Name\]/gi, sndName)
    .replace(/\[Sender Nickname\]/gi, sndNick)
    .replace(/\[Initials\]/gi, `${config.senderInitial} ♥ ${config.recipientInitial}`)
    .replace(/\[Signature\]/gi, sig);
}

export function speciesToBouquetType(species: FlowerSpecies): BouquetType {
  switch (species) {
    case 'velvet-roses':
      return 'crimson';
    case 'stargazer-lilies':
      return 'midnight';
    case 'pastel-garden':
      return 'pastel';
    case 'lilies-and-roses':
    default:
      return 'classic';
  }
}

function shadeHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export function resolveBouquetPalette(config: ProposalConfig): PaletteColors {
  const base = PALETTES[config.palette] ?? PALETTES.stargazer;
  const custom = config.bouquetCustomization;
  if (!custom?.useCustomColors) return base;

  return {
    ...base,
    lilyCore: custom.flowerPrimaryColor,
    lilyMid: shadeHex(custom.flowerPrimaryColor, 1.18),
    roseDeep: shadeHex(custom.flowerSecondaryColor, 0.72),
    roseDeepEdge: custom.flowerSecondaryColor,
    roseSoft: shadeHex(custom.flowerPrimaryColor, 1.2),
    paperMid: custom.paperColor,
    paperLight: shadeHex(custom.paperColor, 1.16),
    paperShadow: shadeHex(custom.paperColor, 0.62),
    ribbon: custom.ribbonColor,
  };
}
