import * as THREE from 'three';

/**
 * Generates a razor-sharp 2048x128 ASCII glyph atlas (16 cells of 128x128).
 * Characters are ordered by perceived visual luminance / stroke density
 * so shaders can simulate shading, highlights, and depth purely with glyphs.
 */
export const ASCII_GLYPHS = [
  '.', // 0 - faintest shadow / mist
  ':', // 1 - very light
  ';', // 2 - light
  '1', // 3 - slender digital stroke
  '+', // 4 - balanced cross
  'x', // 5 - diagonal weave
  '*', // 6 - crisp star
  '0', // 7 - rounded code ring
  '%', // 8 - textured dense
  '#', // 9 - heavy structural fill
  '@', // 10 - brightest core / highlight
  '*', // 11 - bright sparkle dust
  '.', // 12 - reserve tiny point
  '+', // 13 - reserve plus
  '0', // 14 - reserve zero
  '1', // 15 - reserve one
] as const;

export const ASCII_ACTIVE_COUNT = 11; // 0..10 density ramp
export const ASCII_ATLAS_COLS = 16;

export function createAsciiAtlasTexture(): THREE.CanvasTexture {
  const cellSize = 128;
  const width = cellSize * ASCII_ATLAS_COLS;
  const height = cellSize;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Crisp bold monospace so every character reads cleanly even when small
    ASCII_GLYPHS.forEach((char, idx) => {
      const cx = idx * cellSize + cellSize / 2;
      const cy = height / 2 + 3;

      if (char === '.') {
        // Draw slightly crisper enlarged dot so distant ASCII reads smoothly
        ctx.beginPath();
        ctx.arc(cx, height / 2, 17, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      if (char === ':') {
        ctx.beginPath();
        ctx.arc(cx, height / 2 - 22, 13, 0, Math.PI * 2);
        ctx.arc(cx, height / 2 + 22, 13, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      const fontSize = char === '@' || char === '#' || char === '%' ? 92 : char === '*' ? 104 : 98;
      ctx.font = `700 ${fontSize}px "JetBrains Mono", "Fira Code", "Courier New", monospace`;

      // Subtle glow pass for romantic bloom feel inside the glyph itself
      ctx.shadowColor = 'rgba(255, 255, 255, 0.35)';
      ctx.shadowBlur = idx === 11 ? 14 : 6;
      ctx.fillText(char, cx, cy);
      ctx.shadowBlur = 0;
      ctx.fillText(char, cx, cy);
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
}
