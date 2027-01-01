export const BOUQUET_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;         // 0.0 -> 1.0 over 14.5s cinematic opening
  uniform float uPixelRatio;
  uniform float uPointScale;
  uniform float uRenderMode;       // 1.0 = ASCII, 0.0 = standard glowing particles
  uniform vec3 uMouseWorld;
  uniform float uMouseActive;
  uniform float uBloomPulse;       // 0.0 -> 1.0 double-tap bloom surge

  attribute vec3 aColor;
  attribute vec3 aNormal;
  attribute vec3 aBloomPivot;
  attribute vec3 aBloomDir;
  attribute vec3 aSwirlSeed;       // (radius, angleOffset, verticalDrift)
  attribute float aSize;
  attribute float aStage;          // 1=paper, 2=ribbon, 3=stems/leaves, 4=flowers
  attribute float aDelay;          // 0.0..1.0 stagger inside stage
  attribute float aKind;           // 1=paper, 2=ribbon, 3=stem, 4=leaf, 5=lily, 6=rose, 7=stamen, 8=babysbreath
  attribute float aGlyphBias;      // artistic per-particle glyph offset
  attribute float aRand;           // 0.0..1.0

  varying vec3 vColor;
  varying float vAlpha;
  varying float vGlyphIndex;
  varying float vSparkle;
  varying float vMode;
  varying float vDist;
  varying float vLight;

  float easeOutCubic(float t) {
    float f = 1.0 - clamp(t, 0.0, 1.0);
    return 1.0 - f * f * f;
  }

  float easeInOutCubic(float t) {
    t = clamp(t, 0.0, 1.0);
    return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
  }

  vec3 rotateAroundAxis(vec3 p, vec3 axis, float angle) {
    float c = cos(angle);
    float s = sin(angle);
    return p * c + cross(axis, p) * s + axis * dot(axis, p) * (1.0 - c);
  }

  void main() {
    float T = uProgress * 14.5; // Current timeline time in seconds (0 -> 14.5)

    // Initial cosmic scatter position (for swirling formation 0-4s)
    float swirlRadius = 3.0 + aSwirlSeed.x * 5.2;
    float baseAngle = aSwirlSeed.y * 6.2831853;
    float yStart = (aSwirlSeed.z - 0.5) * 8.2;

    // Swirling vortex progress (peaks around 2-4s)
    float vortexSpin = (1.0 - smoothstep(0.5, 9.0, T)) * (2.6 + aRand * 1.4) + T * 0.22;
    float swirlAngle = baseAngle + vortexSpin;
    float spiralTighten = mix(1.22, 0.52, smoothstep(1.5, 4.5, T));

    vec3 cosmicPos = vec3(
      cos(swirlAngle) * swirlRadius * spiralTighten,
      yStart * mix(1.0, 0.55, smoothstep(1.5, 4.5, T)) + sin(swirlAngle * 2.0 + aRand * 6.28) * 0.65,
      sin(swirlAngle) * swirlRadius * spiralTighten
    );

    // Stage-specific assembly start & duration (in seconds)
    float stageStart = 4.0;
    float stageDur = 1.6;

    if (aStage < 1.5) {
      // Stage 1: Pastel pink wrapping paper (4-6.2s)
      stageStart = 3.8 + aDelay * 1.3;
      stageDur = 1.6;
    } else if (aStage < 2.5) {
      // Stage 2: White ribbon (5.8-7.6s)
      stageStart = 5.7 + aDelay * 0.9;
      stageDur = 1.3;
    } else if (aStage < 3.5) {
      // Stage 3: Green stems & leaves (6.2-8.4s)
      stageStart = 6.1 + aDelay * 1.1;
      stageDur = 1.4;
    } else {
      // Stage 4: Roses, lilies, stamens & baby's breath (7.7-11.5s)
      stageStart = 7.7 + aDelay * 2.0;
      stageDur = 1.8;
    }

    float rawAssemble = clamp((T - stageStart) / stageDur, 0.0, 1.0);
    float assemble = easeInOutCubic(rawAssemble);

    // Subtle global visibility ramp starting at 0.25s
    float globalFade = smoothstep(0.2 + aRand * 1.6, 2.0 + aRand * 1.1, T);

    vec3 targetPos = position;
    vec3 targetNormal = normalize(aNormal);

    // Natural radial petal bloom unfolding animation
    if (aKind >= 5.0 && aKind <= 8.5) {
      float bloomOpen = easeOutCubic(clamp((T - (stageStart + 0.2)) / 2.2, 0.0, 1.0));
      float bloomSurge = uBloomPulse * (0.28 + 0.16 * aRand);
      vec3 rel = targetPos - aBloomPivot;
      float relLen = length(rel);

      if (relLen > 0.001) {
        vec3 tangentAxis = normalize(cross(aBloomDir, rel) + vec3(0.0001, 0.0001, 0.0));
        float curlAngle = (1.0 - bloomOpen) * -0.82 + bloomSurge * 0.42;
        rel = rotateAroundAxis(rel, tangentAxis, curlAngle);
        targetNormal = normalize(rotateAroundAxis(targetNormal, tangentAxis, curlAngle));
        float scaleBloom = mix(0.32, 1.0, bloomOpen) * (1.0 + bloomSurge * 0.18);
        targetPos = aBloomPivot + rel * scaleBloom;
      }
    }

    // Subtle organic living wind / breathing sway once assembled
    float swayStrength = smoothstep(5.5, 11.0, T);
    float heightMask = smoothstep(-2.4, 2.2, targetPos.y);
    float swayX = sin(uTime * 0.85 + targetPos.y * 0.7 + targetPos.z * 0.4) * 0.042 * heightMask * swayStrength;
    float swayZ = cos(uTime * 0.7 + targetPos.x * 0.6) * 0.03 * heightMask * swayStrength;
    float breathe = sin(uTime * 1.15 + aRand * 3.14159) * 0.007 * heightMask * swayStrength;
    targetPos += vec3(swayX, breathe, swayZ);

    // Curved helical trajectory from cosmic swirl into final flower surface
    vec3 pos = mix(cosmicPos, targetPos, assemble);
    if (assemble > 0.001 && assemble < 0.999) {
      float arc = sin(assemble * 3.14159265);
      float twist = arc * (1.5 + aRand * 1.1);
      pos.xz = mat2(cos(twist), -sin(twist), sin(twist), cos(twist)) * pos.xz;
      pos.y += arc * (0.4 + aSwirlSeed.z * 0.5);
    }

    // Interactive cursor repulsion / ripple field
    float mouseBoost = 0.0;
    if (uMouseActive > 0.01) {
      vec3 toParticle = pos - uMouseWorld;
      float d = length(toParticle);
      float radius = 1.1;
      if (d < radius && d > 0.0001) {
        float push = pow(1.0 - d / radius, 2.0) * uMouseActive;
        pos += normalize(toParticle) * push * 0.25;
        pos.z += push * 0.06;
        mouseBoost = push;
      }
    }

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vDist = max(0.8, -mvPos.z);
    gl_Position = projectionMatrix * mvPos;

    // Real-time studio lighting for crisp ASCII character density shading
    vec3 viewNormal = normalize(normalMatrix * targetNormal);
    vec3 viewDir = normalize(-mvPos.xyz);
    if (dot(viewNormal, viewDir) < 0.0) {
      viewNormal = -viewNormal;
    }

    vec3 keyLight = normalize(vec3(0.55, 0.78, 0.78));
    vec3 fillLight = normalize(vec3(-0.7, 0.25, 0.45));
    float diffKey = max(0.0, dot(viewNormal, keyLight));
    float diffFill = max(0.0, dot(viewNormal, fillLight)) * 0.4;
    float rim = pow(1.0 - max(0.0, dot(viewNormal, viewDir)), 2.1) * 0.48;

    float shade = clamp(0.22 + diffKey * 0.7 + diffFill + rim, 0.0, 1.0);
    vLight = shade;

    // Transition smoothly from icy white/blue starlight (0-3s) into rich floral hues
    vec3 starColor = mix(vec3(0.9, 0.95, 1.0), vec3(0.42, 0.68, 1.0), aRand);
    float colorReveal = smoothstep(0.16, 0.78, assemble);
    // Preserve deep rich velvet shadows & crisp highlights (zero blowout!)
    vec3 shadedColor = aColor * mix(0.46, 1.16, shade);
    shadedColor += aColor * rim * 0.2;
    shadedColor += vec3(1.0, 0.88, 0.95) * (mouseBoost * 0.35 + uBloomPulse * 0.14);

    vColor = mix(starColor, clamp(shadedColor, 0.0, 1.0), colorReveal);

    // Select ASCII glyph index from surface luminance + artistic per-particle bias
    float luma = dot(vColor, vec3(0.299, 0.587, 0.114));
    float glyphNorm = clamp(luma * 0.58 + shade * 0.42 + (aGlyphBias - 0.5) * 0.36, 0.0, 1.0);
    float subtleCycle = sin(uTime * (0.65 + aRand * 0.9) + aRand * 40.0) * 0.32;
    float glyphIdx = floor(clamp(glyphNorm * 10.0 + subtleCycle, 0.0, 10.99));

    // Stamens & tiny white sparkles favor '*' glyph
    if (aKind > 6.5 && aKind < 7.5) {
      glyphIdx = aRand > 0.45 ? 11.0 : 6.0;
    } else if (assemble < 0.28) {
      glyphIdx = aRand > 0.55 ? 0.0 : 1.0;
    }
    vGlyphIndex = glyphIdx;

    float twinkle = 0.5 + 0.5 * sin(uTime * (2.0 + aRand * 2.8) + aRand * 50.0);
    vSparkle = twinkle * 0.28 + mouseBoost * 0.55;

    // Properly calibrated world-to-pixel sizing so ASCII characters are crisp & readable!
    // At hero distance (~7.1), glyphs are ~8-11 CSS px; zoomed in (~2.4), ~22-30 CSS px!
    float basePx = aSize * (620.0 / vDist) * uPixelRatio * uPointScale;
    float modeBoost = mix(0.82, 1.32, uRenderMode);
    float assembleScale = mix(0.45, 1.0, assemble);
    float closeUpBoost = smoothstep(5.0, 1.8, vDist) * 0.35 + 1.0;

    gl_PointSize = clamp(basePx * modeBoost * assembleScale * closeUpBoost * (1.0 + mouseBoost * 0.3), 2.0, 42.0);

    float stageAlpha = mix(0.48, 0.98, assemble);
    vAlpha = globalFade * stageAlpha;
    vMode = uRenderMode;
  }
`;

export const BOUQUET_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uAtlas;
  uniform float uAtlasCols;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vGlyphIndex;
  varying float vSparkle;
  varying float vMode;
  varying float vDist;
  varying float vLight;

  void main() {
    if (vAlpha < 0.05) discard;

    vec2 pt = gl_PointCoord;

    // ---- ASCII MODE ----
    float cellWidth = 1.0 / uAtlasCols;
    float glyphX = (floor(vGlyphIndex) + clamp(pt.x, 0.04, 0.96)) * cellWidth;
    float glyphY = clamp(1.0 - pt.y, 0.04, 0.96);
    float asciiMask = texture2D(uAtlas, vec2(glyphX, glyphY)).a;

    // Soft distant dot fallback only when zoomed very far out
    float d = length(pt - 0.5) * 2.0;
    float farBlend = smoothstep(11.0, 16.0, vDist);
    float softDisc = smoothstep(0.95, 0.2, d);
    float asciiShape = mix(asciiMask, softDisc, farBlend);

    // ---- STANDARD PARTICLE MODE ----
    float core = exp(-d * d * 4.5);
    float particleShape = clamp(core, 0.0, 1.0);

    float finalShape = mix(particleShape, asciiShape, vMode);

    // Crisp discard threshold enables true 3D depth occlusion between petals, ribbon & paper!
    float cutoff = mix(0.18, 0.32, vMode);
    if (finalShape * vAlpha < cutoff) discard;

    // Rich un-premultiplied color for NormalBlending (zero white blowout!)
    vec3 col = vColor;
    float highlight = mix(core * 0.22, smoothstep(0.65, 1.0, asciiMask) * 0.12, vMode);
    col = clamp(col + vec3(1.0, 0.96, 0.98) * highlight * (0.35 + 0.65 * vSparkle), 0.0, 1.0);

    gl_FragColor = vec4(col, clamp(finalShape * vAlpha, 0.0, 1.0));
  }
`;

export const AMBIENT_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform float uPixelRatio;

  attribute vec3 aColor;
  attribute vec3 aSwirlSeed;
  attribute float aSize;
  attribute float aStage;  // 0 = cosmos/swirl, 5 = floating crown fireflies
  attribute float aDelay;
  attribute float aRand;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float T = uProgress * 14.5;
    float baseAngle = aSwirlSeed.y * 6.2831853;

    vec3 pos;
    float alpha = 1.0;

    if (aStage < 0.5) {
      // Cosmic white & ice-blue particles emerging 0-2s, swirling 2-4s, softly orbiting afterward
      float emerge = smoothstep(0.15 + aDelay * 1.6, 1.1 + aDelay * 1.4, T);
      float swirlR = 2.6 + aSwirlSeed.x * 5.8;
      float spin = (1.0 - smoothstep(0.5, 9.5, T)) * (2.4 + aRand * 1.5) + uTime * (0.06 + aRand * 0.06);
      float angle = baseAngle + spin;
      float tighten = mix(1.18, 0.72, smoothstep(1.5, 4.5, T));

      vec3 swirlPos = vec3(
        cos(angle) * swirlR * tighten,
        (aSwirlSeed.z - 0.48) * 8.2 + sin(angle * 2.0 + aRand * 6.28) * 0.55,
        sin(angle) * swirlR * tighten
      );

      vec3 orbitPos = vec3(
        cos(baseAngle + uTime * 0.08 * (0.6 + aRand)) * (2.8 + aSwirlSeed.x * 3.6),
        (aSwirlSeed.z - 0.45) * 6.2 + sin(uTime * 0.45 + aRand * 10.0) * 0.35,
        sin(baseAngle + uTime * 0.08 * (0.6 + aRand)) * (2.8 + aSwirlSeed.x * 3.6)
      );

      pos = mix(swirlPos, orbitPos, smoothstep(4.5, 11.5, T));
      float twinkle = 0.4 + 0.6 * sin(uTime * (1.8 + aRand * 2.6) + aRand * 25.0);
      alpha = emerge * (0.28 + 0.55 * twinkle) * mix(0.95, 0.52, smoothstep(4.8, 10.5, T));
      vColor = mix(vec3(0.88, 0.94, 1.0), aColor, smoothstep(4.0, 12.0, T));
    } else {
      // Intimate glowing fireflies emerging at 12-14.5s around the finished flowers
      float emerge = smoothstep(11.6 + aDelay * 1.8, 13.4 + aDelay * 1.2, T);
      pos = position + vec3(
        cos(uTime * 0.55 + aRand * 10.0) * 0.14,
        sin(uTime * 0.8 + aRand * 12.0) * 0.22,
        sin(uTime * 0.6 + aRand * 8.0) * 0.14
      );
      float twinkle = 0.35 + 0.65 * sin(uTime * (2.4 + aRand * 2.8) + aRand * 40.0);
      alpha = emerge * twinkle * 0.78;
      vColor = aColor;
    }

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    float dist = max(1.2, -mvPos.z);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp(aSize * (280.0 / dist) * uPixelRatio, 1.6, 18.0);
    vAlpha = alpha;
  }
`;

export const AMBIENT_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    if (vAlpha < 0.01) discard;
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float glow = exp(-d * d * 4.2);
    if (glow < 0.03) discard;
    gl_FragColor = vec4(vColor * glow, glow * vAlpha);
  }
`;

export const BURST_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;

  attribute vec3 aColor;
  attribute vec3 aVelocity;
  attribute float aBirth;
  attribute float aLife;
  attribute float aSize;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float age = uTime - aBirth;
    if (age < 0.0 || age > aLife) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      vAlpha = 0.0;
      vColor = aColor;
      return;
    }

    float t = age / aLife;
    vec3 displaced = position
      + aVelocity * (1.0 - exp(-age * 2.2)) * 0.9
      + vec3(0.0, age * age * 0.18 + age * 0.28, 0.0);

    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    gl_Position = projectionMatrix * mvPos;
    float dist = max(1.2, -mvPos.z);
    gl_PointSize = clamp(aSize * (420.0 / dist) * uPixelRatio * (1.0 - t * 0.5), 2.0, 28.0);
    vColor = mix(vec3(1.0, 0.98, 1.0), aColor, smoothstep(0.0, 0.35, t));
    vAlpha = (1.0 - smoothstep(0.25, 1.0, t)) * smoothstep(0.0, 0.08, t);
  }
`;

export const BURST_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    if (vAlpha < 0.01) discard;
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float glow = exp(-d * d * 3.8);
    if (glow < 0.04) discard;
    gl_FragColor = vec4(vColor * glow * 1.2, glow * vAlpha);
  }
`;
