import { useState } from 'react';
import { Download, Eye, RotateCcw, Upload, X } from 'lucide-react';
import { useStoryStore } from '../store/useStoryStore';
import { CHAPTER_LABELS } from '../config/proposal.config';
import { PALETTES } from '../utils/palettes';
import { BouquetNameFormation } from '../flowers/BouquetNameFormation';
import { BouquetNameStyle, ChapterId, FlowerSpecies, PaletteId } from '../types';

const NAME_STYLES: { id: BouquetNameStyle; label: string }[] = [
  { id: 'ascii-particles', label: 'Glowing ASCII Particles' },
  { id: 'rose-petals', label: 'Floating Rose Petals' },
  { id: 'golden-handwritten', label: 'Golden Handwritten' },
  { id: 'pink-neon', label: 'Pink Neon Script' },
  { id: 'star-constellation', label: 'Star Constellation' },
  { id: 'butterflies', label: 'Butterfly Formation' },
  { id: 'flower-letters', label: 'Blooming Flower Letters' },
];

const SPECIES_OPTIONS: { id: FlowerSpecies; label: string }[] = [
  { id: 'lilies-and-roses', label: 'Stargazer Lilies & Roses' },
  { id: 'velvet-roses', label: 'Eternal Velvet Roses' },
  { id: 'stargazer-lilies', label: 'Lily Cascade' },
  { id: 'pastel-garden', label: 'Pastel Garden Mix' },
];

export function CreatorPanel() {
  const creatorOpen = useStoryStore((s) => s.creatorOpen);
  const setCreatorOpen = useStoryStore((s) => s.setCreatorOpen);
  const config = useStoryStore((s) => s.config);
  const updateConfig = useStoryStore((s) => s.updateConfig);
  const resetConfig = useStoryStore((s) => s.resetConfig);
  const goToChapter = useStoryStore((s) => s.goToChapter);
  const showToast = useStoryStore((s) => s.showToast);

  const [tab, setTab] = useState<'names' | 'bouquet' | 'chapters' | 'data'>('names');
  const [previewKey, setPreviewKey] = useState(0);

  if (!creatorOpen) return null;

  const bc = config.bouquetCustomization;

  const patchBouquet = (patch: Partial<typeof bc>) => {
    updateConfig({
      bouquetCustomization: {
        ...bc,
        ...patch,
      },
    });
    setPreviewKey((k) => k + 1);
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'proposal.config.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported proposal.config.json!');
  };

  const importJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        updateConfig(parsed);
        showToast('Configuration imported!');
      } catch {
        showToast('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const toggleChapter = (id: ChapterId) => {
    updateConfig({
      enabledChapters: {
        ...config.enabledChapters,
        [id]: !config.enabledChapters[id],
      },
    });
  };

  const handlePhotoUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      updateConfig({
        memories: [
          ...config.memories,
          { id: `mem-${Date.now()}`, imageUrl: dataUrl, caption: 'A sweet moment' },
        ],
      });
      showToast('Added photo to scrapbook.');
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-[90] flex justify-end bg-black/60 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col bg-cream text-chocolate shadow-2xl">
        <div className="flex items-center justify-between border-b border-chocolate/15 bg-soft-pink/50 px-5 py-4">
          <div>
            <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-cherry-red uppercase">
              Personalisation Studio
            </p>
            <p className="text-xs text-chocolate/70">Hidden from recipient (Ctrl+Shift+E)</p>
          </div>
          <button
            type="button"
            onClick={() => setCreatorOpen(false)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-chocolate shadow-sm"
            aria-label="Close personalisation studio"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-chocolate/15 text-xs font-bold">
          {(['names', 'bouquet', 'chapters', 'data'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`flex-1 py-2.5 capitalize transition-colors ${
                tab === t
                  ? 'border-b-2 border-romantic-red bg-white text-romantic-red'
                  : 'text-chocolate/65 hover:text-chocolate'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5 text-sm">
          {tab === 'names' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-bold">Recipient Name</span>
                  <input
                    value={config.recipientName}
                    onChange={(e) => updateConfig({ recipientName: e.target.value })}
                    className="w-full rounded-xl border border-chocolate/20 bg-white px-3 py-2 text-xs"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold">Recipient Nickname</span>
                  <input
                    value={config.recipientNickname}
                    onChange={(e) => updateConfig({ recipientNickname: e.target.value })}
                    className="w-full rounded-xl border border-chocolate/20 bg-white px-3 py-2 text-xs"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold">Sender Name</span>
                  <input
                    value={config.senderName}
                    onChange={(e) => updateConfig({ senderName: e.target.value })}
                    className="w-full rounded-xl border border-chocolate/20 bg-white px-3 py-2 text-xs"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold">Sender Nickname</span>
                  <input
                    value={config.senderNickname}
                    onChange={(e) => updateConfig({ senderNickname: e.target.value })}
                    className="w-full rounded-xl border border-chocolate/20 bg-white px-3 py-2 text-xs"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold">Sender Initial</span>
                  <input
                    maxLength={2}
                    value={config.senderInitial}
                    onChange={(e) => updateConfig({ senderInitial: e.target.value })}
                    className="w-full rounded-xl border border-chocolate/20 bg-white px-3 py-2 text-xs"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold">Recipient Initial</span>
                  <input
                    maxLength={2}
                    value={config.recipientInitial}
                    onChange={(e) => updateConfig({ recipientInitial: e.target.value })}
                    className="w-full rounded-xl border border-chocolate/20 bg-white px-3 py-2 text-xs"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-bold">Personalised Signature</span>
                <input
                  value={config.signature}
                  onChange={(e) => updateConfig({ signature: e.target.value })}
                  className="w-full rounded-xl border border-chocolate/20 bg-white px-3 py-2 text-xs"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold">Dialogue Language</span>
                <select
                  value={config.language}
                  onChange={(e) => updateConfig({ language: e.target.value as 'en' | 'hinglish' })}
                  className="w-full rounded-xl border border-chocolate/20 bg-white px-3 py-2 text-xs"
                >
                  <option value="en">English</option>
                  <option value="hinglish">English + Hinglish</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold">Proposal Question</span>
                <textarea
                  rows={2}
                  value={config.proposalQuestion}
                  onChange={(e) => updateConfig({ proposalQuestion: e.target.value })}
                  className="w-full rounded-xl border border-chocolate/20 bg-white px-3 py-2 text-xs"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold">Final Romantic Message (one line per row)</span>
                <textarea
                  rows={5}
                  value={config.finalMessageLines.join('\n')}
                  onChange={(e) =>
                    updateConfig({
                      finalMessageLines: e.target.value.split('\n').filter((l) => l.length > 0),
                    })
                  }
                  className="w-full rounded-xl border border-chocolate/20 bg-white px-3 py-2 text-xs leading-relaxed"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold">Custom Music URL (optional, licensed)</span>
                <input
                  placeholder="https://..."
                  value={config.audio.customMusicUrl ?? ''}
                  onChange={(e) =>
                    updateConfig({ audio: { ...config.audio, customMusicUrl: e.target.value } })
                  }
                  className="w-full rounded-xl border border-chocolate/20 bg-white px-3 py-2 text-xs"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold">Add Scrapbook Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => e.target.files?.[0] && handlePhotoUpload(e.target.files[0])}
                  className="block w-full text-xs"
                />
              </label>
            </>
          )}

          {tab === 'bouquet' && (
            <div className="space-y-4">
              {/* Live Name Formation Preview */}
              <div className="relative flex min-h-[120px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-chocolate/15 bg-[#09060b] p-3">
                <span className="mb-1 font-mono text-[9px] tracking-[0.2em] text-cream/45 uppercase">
                  Live Name Preview
                </span>
                <BouquetNameFormation
                  key={`${previewKey}-${bc.nameStyle}-${bc.nameColor}-${config.recipientName}`}
                  name={config.recipientName}
                  style={bc.nameStyle}
                  color={bc.nameColor}
                  active
                  compact
                />
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-bold">Name Animation Style</span>
                <select
                  value={bc.nameStyle}
                  onChange={(e) => patchBouquet({ nameStyle: e.target.value as BouquetNameStyle })}
                  className="w-full rounded-xl border border-chocolate/20 bg-white px-3 py-2 text-xs"
                >
                  {NAME_STYLES.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold">Flower Species</span>
                <select
                  value={bc.species}
                  onChange={(e) => patchBouquet({ species: e.target.value as FlowerSpecies })}
                  className="w-full rounded-xl border border-chocolate/20 bg-white px-3 py-2 text-xs"
                >
                  {SPECIES_OPTIONS.map((sp) => (
                    <option key={sp.id} value={sp.id}>
                      {sp.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold">
                  Bouquet Size ({Math.round(bc.size * 100)}%)
                </span>
                <input
                  type="range"
                  min={0.78}
                  max={1.25}
                  step={0.02}
                  value={bc.size}
                  onChange={(e) => patchBouquet({ size: Number(e.target.value) })}
                  className="w-full accent-romantic-red"
                />
              </label>

              <div>
                <p className="mb-1.5 text-xs font-bold">Preset Palette</p>
                <div className="grid grid-cols-1 gap-1.5">
                  {(Object.keys(PALETTES) as PaletteId[]).map((pid) => {
                    const p = PALETTES[pid];
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => updateConfig({ palette: pid })}
                        className={`flex items-center justify-between rounded-xl border-2 px-3 py-1.5 text-left text-xs font-bold ${
                          config.palette === pid
                            ? 'border-romantic-red bg-white'
                            : 'border-chocolate/10 bg-white/60'
                        }`}
                      >
                        <span>{p.name}</span>
                        <span className="flex gap-1">
                          {p.swatch.map((hex) => (
                            <span
                              key={hex}
                              className="h-3.5 w-3.5 rounded-full border border-black/10"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={bc.useCustomColors}
                  onChange={(e) => patchBouquet({ useCustomColors: e.target.checked })}
                  className="accent-romantic-red"
                />
                Override with custom flower / paper / ribbon colours
              </label>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="flex items-center justify-between rounded-xl border border-chocolate/15 bg-white px-2.5 py-2">
                  <span>Name Colour</span>
                  <input
                    type="color"
                    value={bc.nameColor}
                    onChange={(e) => patchBouquet({ nameColor: e.target.value })}
                    className="h-6 w-8 cursor-pointer border-0 bg-transparent"
                  />
                </label>
                <label className="flex items-center justify-between rounded-xl border border-chocolate/15 bg-white px-2.5 py-2">
                  <span>Primary Flower</span>
                  <input
                    type="color"
                    value={bc.flowerPrimaryColor}
                    onChange={(e) =>
                      patchBouquet({ useCustomColors: true, flowerPrimaryColor: e.target.value })
                    }
                    className="h-6 w-8 cursor-pointer border-0 bg-transparent"
                  />
                </label>
                <label className="flex items-center justify-between rounded-xl border border-chocolate/15 bg-white px-2.5 py-2">
                  <span>Roses</span>
                  <input
                    type="color"
                    value={bc.flowerSecondaryColor}
                    onChange={(e) =>
                      patchBouquet({ useCustomColors: true, flowerSecondaryColor: e.target.value })
                    }
                    className="h-6 w-8 cursor-pointer border-0 bg-transparent"
                  />
                </label>
                <label className="flex items-center justify-between rounded-xl border border-chocolate/15 bg-white px-2.5 py-2">
                  <span>Paper Wrap</span>
                  <input
                    type="color"
                    value={bc.paperColor}
                    onChange={(e) =>
                      patchBouquet({ useCustomColors: true, paperColor: e.target.value })
                    }
                    className="h-6 w-8 cursor-pointer border-0 bg-transparent"
                  />
                </label>
                <label className="flex items-center justify-between rounded-xl border border-chocolate/15 bg-white px-2.5 py-2 col-span-2">
                  <span>Ribbon Colour</span>
                  <input
                    type="color"
                    value={bc.ribbonColor}
                    onChange={(e) =>
                      patchBouquet({ useCustomColors: true, ribbonColor: e.target.value })
                    }
                    className="h-6 w-8 cursor-pointer border-0 bg-transparent"
                  />
                </label>
              </div>

              <button
                type="button"
                onClick={() => {
                  goToChapter('bouquet');
                  setCreatorOpen(false);
                }}
                className="btn-kawaii-yes w-full py-2.5 text-sm"
              >
                <Eye className="h-4 w-4" /> Preview Live 3D Bouquet
              </button>
            </div>
          )}

          {tab === 'chapters' && (
            <div className="space-y-2">
              {config.chapterOrder.map((id) => (
                <div
                  key={id}
                  className="flex items-center justify-between rounded-xl border border-chocolate/10 bg-white px-3 py-2"
                >
                  <label className="flex items-center gap-2 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={config.enabledChapters[id]}
                      onChange={() => toggleChapter(id)}
                      className="accent-romantic-red"
                    />
                    {CHAPTER_LABELS[id]}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      goToChapter(id);
                      setCreatorOpen(false);
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-soft-pink/60 px-2.5 py-1 text-[10px] font-bold hover:bg-soft-pink"
                  >
                    <Eye className="h-3 w-3" /> Preview
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === 'data' && (
            <div className="space-y-3">
              <button
                type="button"
                onClick={exportJson}
                className="btn-kawaii-yes w-full py-2.5 text-sm"
              >
                <Download className="h-4 w-4" /> Export JSON Config
              </button>
              <label className="btn-kawaii-no flex w-full cursor-pointer items-center justify-center gap-2 py-2.5 text-sm">
                <Upload className="h-4 w-4" /> Import JSON Config
                <input
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && importJson(e.target.files[0])}
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  resetConfig();
                  showToast('Reset to default values!');
                }}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-chocolate/20 py-2.5 text-xs font-bold text-cherry-red hover:bg-soft-pink/40"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset to defaults
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
