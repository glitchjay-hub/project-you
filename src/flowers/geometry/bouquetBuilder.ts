import * as THREE from 'three';
import { BouquetType, FlowerCenterMeta, PaletteColors } from '../../types';
import { clamp, createRng, lerp } from './rng';

export interface BouquetBuildResult {
  geometry: THREE.BufferGeometry;
  ambientGeometry: THREE.BufferGeometry;
  particleCount: number;
  flowerCenters: FlowerCenterMeta[];
}

interface BuilderArrays {
  pos: number[];
  normal: number[];
  color: number[];
  size: number[];
  stage: number[];
  delay: number[];
  kind: number[];
  pivot: number[];
  bloomDir: number[];
  swirl: number[];
  glyphBias: number[];
  rand: number[];
}

function createArrays(): BuilderArrays {
  return {
    pos: [],
    normal: [],
    color: [],
    size: [],
    stage: [],
    delay: [],
    kind: [],
    pivot: [],
    bloomDir: [],
    swirl: [],
    glyphBias: [],
    rand: [],
  };
}

function pushPoint(
  a: BuilderArrays,
  rng: () => number,
  px: number,
  py: number,
  pz: number,
  nx: number,
  ny: number,
  nz: number,
  cr: number,
  cg: number,
  cb: number,
  size: number,
  stage: number,
  delay: number,
  kind: number,
  pivX: number,
  pivY: number,
  pivZ: number,
  bdX: number,
  bdY: number,
  bdZ: number,
  glyphBias?: number
) {
  const nLen = Math.hypot(nx, ny, nz) || 1;
  const bLen = Math.hypot(bdX, bdY, bdZ) || 1;
  a.pos.push(px, py, pz);
  a.normal.push(nx / nLen, ny / nLen, nz / nLen);
  a.color.push(clamp(cr, 0, 1), clamp(cg, 0, 1), clamp(cb, 0, 1));
  a.size.push(size);
  a.stage.push(stage);
  a.delay.push(clamp(delay, 0, 1));
  a.kind.push(kind);
  a.pivot.push(pivX, pivY, pivZ);
  a.bloomDir.push(bdX / bLen, bdY / bLen, bdZ / bLen);
  a.swirl.push(rng(), rng(), rng());
  a.glyphBias.push(glyphBias ?? rng());
  a.rand.push(rng());
}

function buildBasis(direction: THREE.Vector3): THREE.Matrix4 {
  const up = direction.clone().normalize();
  const ref = Math.abs(up.y) > 0.92 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
  const right = new THREE.Vector3().crossVectors(ref, up).normalize();
  const forward = new THREE.Vector3().crossVectors(up, right).normalize();
  const m = new THREE.Matrix4();
  m.makeBasis(right, up, forward);
  return m;
}

/**
 * Generates a curved organic stem descending from a flower head through the pinched ribbon waist.
 */
function addStem(
  a: BuilderArrays,
  rng: () => number,
  top: THREE.Vector3,
  waistX: number,
  waistZ: number,
  palette: PaletteColors,
  count: number,
  stageDelay: number
) {
  const waist = new THREE.Vector3(waistX, -0.82, waistZ);
  const bottom = new THREE.Vector3(waistX * 1.9 + (rng() - 0.5) * 0.14, -2.55 + rng() * 0.2, waistZ * 1.9 + (rng() - 0.5) * 0.14);
  const midControl = new THREE.Vector3(
    lerp(top.x, waist.x, 0.5) + (rng() - 0.5) * 0.12,
    lerp(top.y, waist.y, 0.52),
    lerp(top.z, waist.z, 0.5) + (rng() - 0.5) * 0.12
  );
  const curve = new THREE.CatmullRomCurve3([bottom, waist, midControl, top]);

  const stemCol = new THREE.Color(palette.stem);
  const lightCol = new THREE.Color(palette.leafLight);
  const tmpCol = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const t = i / count;
    const p = curve.getPoint(t);
    const tangent = curve.getTangent(t);
    const basis = buildBasis(tangent);
    const ang = rng() * Math.PI * 2;
    const radius = lerp(0.032, 0.028, t);
    const localN = new THREE.Vector3(Math.cos(ang), 0, Math.sin(ang)).applyMatrix4(basis);

    const px = p.x + localN.x * radius;
    const py = p.y + localN.y * radius;
    const pz = p.z + localN.z * radius;

    tmpCol.copy(stemCol).lerp(lightCol, t * 0.3 + rng() * 0.12);
    pushPoint(
      a, rng,
      px, py, pz,
      localN.x, localN.y, localN.z,
      tmpCol.r, tmpCol.g, tmpCol.b,
      0.068 + rng() * 0.02,
      3, stageDelay * 0.4 + t * 0.55, 3,
      waist.x, waist.y, waist.z,
      0, 1, 0,
      0.35 + t * 0.35
    );
  }
}

/**
 * Generates a realistic pink stargazer lily with 6 recurved ruffled petals,
 * white margins, deep crimson throat speckles, 6 arched stamens, and pistil.
 */
function addStargazerLily(
  a: BuilderArrays,
  rng: () => number,
  center: THREE.Vector3,
  dir: THREE.Vector3,
  scale: number,
  palette: PaletteColors,
  densityMult: number,
  stageDelay: number
) {
  const basis = buildBasis(dir);
  const upDir = dir.clone().normalize();
  const cCore = new THREE.Color(palette.lilyCore);
  const cMid = new THREE.Color(palette.lilyMid);
  const cEdge = new THREE.Color(palette.lilyEdge);
  const cSpot = new THREE.Color(palette.lilySpot);
  const cFilament = new THREE.Color('#c8e8a8');
  const cAnther = new THREE.Color('#b8441e');
  const cStigma = new THREE.Color('#ffd8e6');
  const tmpCol = new THREE.Color();

  const rollOffset = rng() * Math.PI * 2;
  const petalCount = 6;
  const ptsPerPetal = Math.floor(880 * densityMult);

  for (let pIdx = 0; pIdx < petalCount; pIdx++) {
    const isInner = pIdx % 2 === 1;
    const theta = rollOffset + (pIdx / petalCount) * Math.PI * 2 + (rng() - 0.5) * 0.05;
    const petalLen = (isInner ? 0.92 : 1.0) * scale;
    const maxWidth = (isInner ? 0.36 : 0.30) * scale;
    const tiltBase = isInner ? 0.62 : 0.78; // outward opening angle

    for (let i = 0; i < ptsPerPetal; i++) {
      // Parametric u (length 0..1), v (width -1..1) with edge emphasis for crisp white border!
      const u = Math.pow(rng(), 0.72);
      const edgeBias = rng();
      let v: number;
      if (edgeBias < 0.22) {
        // Highlight outer margin density so white edges read vividly
        v = (rng() < 0.5 ? -1 : 1) * (0.86 + rng() * 0.14);
      } else {
        v = (rng() * 2 - 1);
      }

      // Lanceolate lily petal width envelope
      const widthEnv = Math.sin(Math.pow(u, 0.78) * Math.PI) * (1.0 - 0.12 * u * u);
      const halfW = maxWidth * widthEnv;
      const lateral = v * halfW;

      // Graceful recurved arch + ruffled wavy margin
      const ruffle = Math.sin(u * 13.0 + pIdx * 1.9) * Math.pow(Math.abs(v), 1.8) * 0.036 * scale;
      const cup = Math.pow(Math.abs(v), 1.75) * 0.068 * scale * Math.sin(u * Math.PI);
      const archAngle = tiltBase + Math.pow(u, 1.55) * 1.18;

      const r = Math.sin(archAngle) * (u * petalLen);
      const yLocal = Math.cos(archAngle) * (u * petalLen) * 0.68 - Math.pow(u, 2.35) * 0.34 * scale + cup + ruffle;

      // Local petal position in flower frame
      const ct = Math.cos(theta);
      const st = Math.sin(theta);
      const localPos = new THREE.Vector3(
        ct * r - st * lateral,
        yLocal,
        st * r + ct * lateral
      );

      // Approximate surface normal pointing upward/outward
      const localNorm = new THREE.Vector3(
        ct * (0.28 + u * 0.38) - st * (v * 0.52),
        0.78 - u * 0.45,
        st * (0.28 + u * 0.38) + ct * (v * 0.52)
      ).normalize();

      const worldPos = localPos.applyMatrix4(basis).add(center);
      const worldNorm = localNorm.applyMatrix4(basis).normalize();

      // Authentic Stargazer coloring: deep magenta throat/stripe, hot pink body, crisp white margin!
      const absV = Math.abs(v);
      const centerStripe = Math.exp(-absV * absV * 10.5) * (1.0 - u * 0.45);
      const edgeWhite = Math.pow(clamp((absV - 0.56) / 0.44, 0, 1), 1.35);
      const tipWhite = Math.pow(clamp((u - 0.78) / 0.22, 0, 1), 1.5);
      const whiteMix = clamp(Math.max(edgeWhite * 0.96, tipWhite * 0.85), 0, 1);

      tmpCol.copy(cMid).lerp(cCore, clamp(centerStripe * 0.92 + (1.0 - u) * 0.42, 0, 1));
      tmpCol.lerp(cEdge, whiteMix);

      // Signature dark crimson papillae speckles inside mid-inner lily throat
      if (u > 0.14 && u < 0.72 && absV < 0.68 && rng() < 0.085 * (1.0 - absV)) {
        tmpCol.lerp(cSpot, 0.82);
      }

      // Bright white edge bias gets denser ASCII glyphs
      const gBias = whiteMix > 0.45 ? 0.68 + rng() * 0.3 : 0.35 + (1 - absV) * 0.35 + rng() * 0.25;

      pushPoint(
        a, rng,
        worldPos.x, worldPos.y, worldPos.z,
        worldNorm.x, worldNorm.y, worldNorm.z,
        tmpCol.r, tmpCol.g, tmpCol.b,
        0.068 + whiteMix * 0.014 + rng() * 0.016,
        4, stageDelay + pIdx * 0.03 + u * 0.08, 5,
        center.x, center.y, center.z,
        upDir.x, upDir.y, upDir.z,
        gBias
      );
    }
  }

  // 6 arched stamens + glowing amber pollen anthers
  const stamenPts = Math.floor(42 * densityMult);
  for (let s = 0; s < 6; s++) {
    const theta = rollOffset + ((s + 0.5) / 6) * Math.PI * 2;
    const ct = Math.cos(theta);
    const st = Math.sin(theta);
    const sLen = 0.62 * scale;

    for (let i = 0; i < stamenPts; i++) {
      const t = i / stamenPts;
      const r = Math.pow(t, 1.35) * 0.34 * scale;
      const y = t * sLen - Math.pow(t, 2.2) * 0.12 * scale;
      const lp = new THREE.Vector3(ct * r, y, st * r).applyMatrix4(basis).add(center);
      const ln = new THREE.Vector3(ct, 0.6, st).applyMatrix4(basis).normalize();
      tmpCol.copy(cFilament).lerp(cEdge, t * 0.35);
      pushPoint(
        a, rng,
        lp.x, lp.y, lp.z,
        ln.x, ln.y, ln.z,
        tmpCol.r, tmpCol.g, tmpCol.b,
        0.055,
        4, stageDelay + 0.18 + t * 0.06, 7,
        center.x, center.y, center.z,
        upDir.x, upDir.y, upDir.z,
        0.55
      );
    }

    // Oblong pollen anther at tip
    const tipLocal = new THREE.Vector3(ct * 0.34 * scale, sLen - 0.12 * scale, st * 0.34 * scale);
    const antherCount = Math.floor(38 * densityMult);
    for (let j = 0; j < antherCount; j++) {
      const along = (rng() - 0.5) * 0.13 * scale;
      const rad = rng() * 0.028 * scale;
      const ang = rng() * Math.PI * 2;
      const lp = new THREE.Vector3(
        tipLocal.x - st * along + Math.cos(ang) * rad,
        tipLocal.y + Math.sin(ang) * rad * 0.7,
        tipLocal.z + ct * along + Math.cos(ang) * rad * 0.4
      ).applyMatrix4(basis).add(center);
      tmpCol.copy(cAnther).offsetHSL((rng() - 0.5) * 0.04, 0, rng() * 0.12);
      pushPoint(
        a, rng,
        lp.x, lp.y, lp.z,
        0, 1, 0,
        tmpCol.r, tmpCol.g, tmpCol.b,
        0.072 + rng() * 0.02,
        4, stageDelay + 0.24, 7,
        center.x, center.y, center.z,
        upDir.x, upDir.y, upDir.z,
        0.95
      );
    }
  }

  // Tall central pistil & stigma
  const pistilCount = Math.floor(55 * densityMult);
  for (let i = 0; i < pistilCount; i++) {
    const t = i / pistilCount;
    const isTip = t > 0.82;
    const r = isTip ? (rng() * 0.05 * scale) : 0.012 * scale;
    const ang = rng() * Math.PI * 2;
    const lp = new THREE.Vector3(Math.cos(ang) * r, t * 0.72 * scale, Math.sin(ang) * r)
      .applyMatrix4(basis)
      .add(center);
    tmpCol.copy(isTip ? cStigma : cFilament);
    pushPoint(
      a, rng,
      lp.x, lp.y, lp.z,
      0, 1, 0,
      tmpCol.r, tmpCol.g, tmpCol.b,
      isTip ? 0.075 : 0.052,
      4, stageDelay + 0.22, 7,
      center.x, center.y, center.z,
      upDir.x, upDir.y, upDir.z,
      isTip ? 0.92 : 0.5
    );
  }
}

/**
 * Generates a richly layered spiral rose with Fibonacci golden-angle phyllotaxis petals.
 */
function addRose(
  a: BuilderArrays,
  rng: () => number,
  center: THREE.Vector3,
  dir: THREE.Vector3,
  scale: number,
  baseHex: string,
  edgeHex: string,
  densityMult: number,
  stageDelay: number
) {
  const basis = buildBasis(dir);
  const upDir = dir.clone().normalize();
  const cBase = new THREE.Color(baseHex);
  const cEdge = new THREE.Color(edgeHex);
  const cHeart = cBase.clone().multiplyScalar(0.56);
  const tmpCol = new THREE.Color();

  const goldenAngle = 2.3999632297; // 137.508°
  const numPetals = 30;
  const rotOffset = rng() * Math.PI * 2;

  for (let p = 0; p < numPetals; p++) {
    const f = p / (numPetals - 1); // 0 = inner bud heart, 1 = outer guard petal
    const theta = rotOffset + p * goldenAngle;

    // Cup angle transitions smoothly from closed vertical bud to lush recurved outer petal
    const tilt = lerp(0.18, 1.18, Math.pow(f, 0.92));
    const petalRadius = lerp(0.06, 0.42, Math.pow(f, 0.85)) * scale;
    const petalW = lerp(0.16, 0.52, Math.pow(f, 0.72)) * scale;
    const petalH = lerp(0.24, 0.48, Math.pow(f, 0.65)) * scale;

    const pts = Math.floor(lerp(95, 220, f) * densityMult);
    const ct = Math.cos(theta);
    const st = Math.sin(theta);

    for (let i = 0; i < pts; i++) {
      const u = Math.pow(rng(), 0.72); // 0 = petal base, 1 = top rim
      // Slight bias toward top lip edge so rose spiral silhouettes pop!
      const v = rng() < 0.25 ? (rng() < 0.5 ? -1 : 1) * (0.7 + rng() * 0.3) : rng() * 2 - 1;
      const uRim = rng() < 0.28 ? 0.86 + rng() * 0.14 : u;

      // Heart-like rounded upper contour
      const widthShape = Math.sin(Math.pow(uRim, 0.65) * Math.PI * 0.94);
      const localW = v * petalW * 0.5 * widthShape;

      // Rolled outward lip near top of each rose petal
      const lipCurl = Math.pow(clamp((uRim - 0.55) / 0.45, 0, 1), 2.0) * lerp(0.04, 0.14, f) * scale;
      const cupWrap = (1.0 - v * v) * 0.085 * scale * (1.0 - f * 0.45);
      const radialDist = petalRadius + uRim * Math.sin(tilt) * petalH + lipCurl + cupWrap * 0.3;
      const heightLocal = uRim * Math.cos(tilt) * petalH - Math.pow(uRim, 2.2) * lerp(0.01, 0.11, f) * scale + Math.abs(v) * 0.018 * scale;

      // Rotate petal around flower center by golden angle
      const localPos = new THREE.Vector3(
        ct * radialDist - st * localW,
        heightLocal,
        st * radialDist + ct * localW
      );
      const localNorm = new THREE.Vector3(
        ct * (Math.sin(tilt) * 0.8 + uRim * 0.35) - st * (v * 0.4),
        Math.cos(tilt) * 0.85 + 0.25,
        st * (Math.sin(tilt) * 0.8 + uRim * 0.35) + ct * (v * 0.4)
      ).normalize();

      const worldPos = localPos.applyMatrix4(basis).add(center);
      const worldNorm = localNorm.applyMatrix4(basis).normalize();

      // Velvet gradient: dark rich heart inside, bright luminous curled edge outside
      const edgeHighlight = Math.pow(uRim, 1.55) * 0.82 + Math.pow(Math.abs(v), 2.4) * 0.25;
      tmpCol.copy(cHeart).lerp(cBase, clamp(f * 0.55 + uRim * 0.55, 0, 1));
      tmpCol.lerp(cEdge, clamp(edgeHighlight * lerp(0.45, 0.96, f), 0, 1));

      pushPoint(
        a, rng,
        worldPos.x, worldPos.y, worldPos.z,
        worldNorm.x, worldNorm.y, worldNorm.z,
        tmpCol.r, tmpCol.g, tmpCol.b,
        0.064 + uRim * 0.014 + rng() * 0.014,
        4, stageDelay + f * 0.18 + uRim * 0.04, 6,
        center.x, center.y, center.z,
        upDir.x, upDir.y, upDir.z,
        uRim > 0.78 ? 0.72 + rng() * 0.28 : 0.25 + f * 0.4 + rng() * 0.2
      );
    }
  }
}

/**
 * Generates an airy sprig of tiny white baby's breath / gypsophila decorative flowers.
 */
function addBabysBreathCluster(
  a: BuilderArrays,
  rng: () => number,
  center: THREE.Vector3,
  dir: THREE.Vector3,
  spread: number,
  palette: PaletteColors,
  densityMult: number,
  stageDelay: number
) {
  const cPetal = new THREE.Color(palette.accentFlower);
  const cCenter = new THREE.Color(palette.accentCenter);
  const cStem = new THREE.Color(palette.leafLight);
  const tmpCol = new THREE.Color();

  const florets = Math.floor(14 * (0.75 + 0.25 * densityMult));
  for (let i = 0; i < florets; i++) {
    const theta = rng() * Math.PI * 2;
    const rad = Math.pow(rng(), 0.65) * spread;
    const yOff = (rng() - 0.3) * spread * 0.75;
    const fp = new THREE.Vector3(
      center.x + Math.cos(theta) * rad,
      center.y + yOff,
      center.z + Math.sin(theta) * rad
    );

    // Delicate connecting hair stem
    const twigPts = 6;
    for (let t = 0; t < twigPts; t++) {
      const k = t / twigPts;
      pushPoint(
        a, rng,
        lerp(center.x, fp.x, k),
        lerp(center.y - 0.35, fp.y, k),
        lerp(center.z, fp.z, k),
        0, 1, 0,
        cStem.r, cStem.g, cStem.b,
        0.042,
        3, stageDelay * 0.8 + k * 0.1, 3,
        center.x, center.y - 0.35, center.z,
        dir.x, dir.y, dir.z,
        0.3
      );
    }

    // 5-petal tiny white blossom + warm gold heart
    const fBasis = buildBasis(new THREE.Vector3(Math.cos(theta) * 0.35, 1, Math.sin(theta) * 0.35));
    const petalPts = Math.floor(7 * densityMult);
    for (let pet = 0; pet < 5; pet++) {
      const pa = (pet / 5) * Math.PI * 2;
      for (let j = 0; j < petalPts; j++) {
        const pr = (0.025 + rng() * 0.065);
        const pw = (rng() - 0.5) * 0.036;
        const lp = new THREE.Vector3(
          Math.cos(pa) * pr - Math.sin(pa) * pw,
          pr * 0.25,
          Math.sin(pa) * pr + Math.cos(pa) * pw
        ).applyMatrix4(fBasis).add(fp);
        tmpCol.copy(cPetal);
        pushPoint(
          a, rng,
          lp.x, lp.y, lp.z,
          0, 1, 0,
          tmpCol.r, tmpCol.g, tmpCol.b,
          0.062 + rng() * 0.018,
          4, stageDelay + 0.16 + rng() * 0.14, 8,
          fp.x, fp.y, fp.z,
          0, 1, 0,
          0.78 + rng() * 0.22
        );
      }
    }

    // Warm yellow center dot
    for (let c = 0; c < 4; c++) {
      pushPoint(
        a, rng,
        fp.x + (rng() - 0.5) * 0.02,
        fp.y + 0.01 + rng() * 0.015,
        fp.z + (rng() - 0.5) * 0.02,
        0, 1, 0,
        cCenter.r, cCenter.g, cCenter.b,
        0.068,
        4, stageDelay + 0.2, 7,
        fp.x, fp.y, fp.z,
        0, 1, 0,
        0.95
      );
    }
  }
}

/**
 * Generates a curved sculpted green foliage leaf radiating from the collar.
 */
function addLeaf(
  a: BuilderArrays,
  rng: () => number,
  base: THREE.Vector3,
  dir: THREE.Vector3,
  length: number,
  width: number,
  palette: PaletteColors,
  count: number,
  stageDelay: number
) {
  const basis = buildBasis(dir);
  const cLight = new THREE.Color(palette.leafLight);
  const cDark = new THREE.Color(palette.leafDark);
  const cMid = new THREE.Color(palette.stem);
  const tmpCol = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const u = Math.pow(rng(), 0.78);
    const v = rng() * 2 - 1;
    // Serrated/elliptic graceful contour
    const serrate = 1.0 + Math.sin(u * 26.0) * 0.045;
    const env = Math.sin(Math.pow(u, 0.72) * Math.PI) * serrate;
    const w = v * width * 0.5 * env;

    // Gentle arch downward along leaf length + slight V-fold across midrib
    const y = u * length * 0.78 - Math.pow(u, 2.0) * length * 0.28 + Math.abs(v) * 0.032;
    const z = u * length * 0.55 + Math.pow(u, 1.7) * 0.2;

    const lp = new THREE.Vector3(w, y, z).applyMatrix4(basis).add(base);
    const ln = new THREE.Vector3(v * 0.35, 0.85, 0.32).applyMatrix4(basis).normalize();

    const midrib = Math.exp(-v * v * 16.0);
    tmpCol.copy(cDark).lerp(cMid, 0.45 + u * 0.3);
    tmpCol.lerp(cLight, midrib * 0.42 + Math.pow(Math.abs(v), 2.5) * 0.28 + u * 0.25);

    pushPoint(
      a, rng,
      lp.x, lp.y, lp.z,
      ln.x, ln.y, ln.z,
      tmpCol.r, tmpCol.g, tmpCol.b,
      0.068 + rng() * 0.018,
      3, stageDelay + u * 0.32, 4,
      base.x, base.y, base.z,
      dir.x, dir.y, dir.z,
      0.28 + midrib * 0.45 + rng() * 0.25
    );
  }
}

/**
 * Generates multi-layered pastel pink florist wrapping paper with crisp origami pleats & folds.
 */
function addWrappingPaper(
  a: BuilderArrays,
  rng: () => number,
  palette: PaletteColors,
  densityMult: number
) {
  const cLight = new THREE.Color(palette.paperLight);
  const cMid = new THREE.Color(palette.paperMid);
  const cShadow = new THREE.Color(palette.paperShadow);
  const tmpCol = new THREE.Color();

  const waistY = -0.85;

  // 1) Tall fluted outer wrap cone rising behind & framing bouquet
  const outerCount = Math.floor(15500 * densityMult);
  for (let i = 0; i < outerCount; i++) {
    const v = rng(); // 0 = bottom tip, 1 = flared top rim
    const angle = rng() * Math.PI * 2; // 0 = +Z front, PI = -Z back

    // Back side rises higher behind the flowers, front dips open to showcase lilies & roses!
    const backBias = 0.5 - 0.5 * Math.cos(angle); // 1 at back (-Z), 0 at front (+Z)
    const minY = -2.42;
    const maxY = lerp(0.18, 1.98, Math.pow(backBias, 0.72));
    const y = lerp(minY, maxY, v);

    // Pinched hourglass profile narrowing tightly at ribbon waist
    let baseR: number;
    if (y >= waistY) {
      const h = (y - waistY) / Math.max(0.4, maxY - waistY);
      baseR = lerp(0.28, lerp(1.26, 2.02, backBias), Math.pow(h, 0.88));
    } else {
      const h = (waistY - y) / (waistY - minY);
      baseR = lerp(0.28, 0.82, Math.pow(h, 0.92));
    }

    // Crisp realistic pleated paper folds (sharper creases + softer secondary waves)
    const foldWave = Math.sin(angle * 7.0 + 0.6) * 0.14 + Math.sin(angle * 13.0 - 0.4) * 0.055;
    const foldStrength = Math.abs(y - waistY) * 0.46;
    const r = baseR + foldWave * (0.45 + foldStrength);

    // Overlapping front paper diagonal seam
    const seamOffset = Math.sin(angle) * 0.06 * v;
    const px = Math.sin(angle) * r + seamOffset;
    const pz = Math.cos(angle) * r;

    // Slight top rim scalloped flare
    const rimFlare = Math.pow(clamp((v - 0.82) / 0.18, 0, 1), 1.6);
    const py = y + Math.cos(angle * 7.0) * 0.09 * rimFlare;

    // Normal approximates pleated fold ridge direction
    const nx = Math.sin(angle) + Math.cos(angle * 7.0) * 0.35;
    const nz = Math.cos(angle) - Math.sin(angle * 7.0) * 0.35;
    const ny = y >= waistY ? -0.18 : 0.25;

    // Strong contrast between deep fold valleys and sunlit fold ridges!
    const ridgeShade = clamp(0.5 + foldWave * 3.1, 0, 1);
    const edgeGlow = rimFlare * 0.45;
    tmpCol.copy(cShadow).lerp(cMid, ridgeShade * 0.85 + v * 0.15);
    tmpCol.lerp(cLight, clamp(ridgeShade * 0.55 + edgeGlow + backBias * 0.12, 0, 1));

    // Inner back wall slightly brighter so pink paper frames dark red roses beautifully
    const waistShadow = Math.exp(-Math.pow((y - waistY) * 2.8, 2)) * 0.26;
    tmpCol.multiplyScalar(1.0 - waistShadow);

    pushPoint(
      a, rng,
      px, py, pz,
      nx, ny, nz,
      tmpCol.r, tmpCol.g, tmpCol.b,
      0.062 + rimFlare * 0.018 + rng() * 0.014,
      1, v * 0.65 + (1 - backBias) * 0.22, 1,
      0, waistY, 0,
      0, 1, 0,
      clamp(0.18 + ridgeShade * 0.62 + rimFlare * 0.28, 0, 1)
    );
  }

  // 2) Two dramatic overlapping origami side-collar flaps (front-left & front-right)
  const flapCount = Math.floor(4200 * densityMult);
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < flapCount; i++) {
      const u = rng(); // height along flap
      const w = rng(); // across flap width
      const angle = side * lerp(0.12, 1.55, w) + (side === 1 ? 0.08 : -0.06);
      const y = lerp(waistY + 0.02, lerp(0.32, 1.28, w) + (side === 1 ? 0.06 : 0.0), u);

      const spreadR = lerp(0.32, 1.58, Math.pow(u, 0.84)) + Math.sin(w * Math.PI * 2.0) * 0.12 * u;
      const layerPop = (side === 1 ? 0.08 : 0.02) + (1 - w) * 0.09 * u;
      const px = Math.sin(angle) * (spreadR + layerPop);
      const pz = Math.cos(angle) * (spreadR + layerPop);

      // Fold diagonal ridge across each wing
      const crease = Math.sin((u - w * 0.6) * Math.PI * 2.5);
      tmpCol.copy(cShadow).lerp(cMid, clamp(0.45 + crease * 0.35 + u * 0.22, 0, 1));
      tmpCol.lerp(cLight, clamp(0.28 + Math.pow(u, 1.8) * 0.55 + crease * 0.2, 0, 1));

      pushPoint(
        a, rng,
        px, y, pz,
        Math.sin(angle), -0.1, Math.cos(angle),
        tmpCol.r, tmpCol.g, tmpCol.b,
        0.064 + rng() * 0.015,
        1, 0.25 + u * 0.55, 1,
        0, waistY, 0,
        0, 1, 0,
        0.35 + u * 0.45
      );
    }
  }
}

/**
 * Generates an elegant crisp white silk ribbon band, knot, puffy bow loops, and cascading tails.
 */
function addWhiteRibbon(
  a: BuilderArrays,
  rng: () => number,
  palette: PaletteColors,
  densityMult: number
) {
  const cRibbon = new THREE.Color(palette.ribbon);
  const cShade = cRibbon.clone().multiplyScalar(0.76);
  const tmpCol = new THREE.Color();
  const waistY = -0.84;

  // 1) Cinched double collar band around the bouquet waist
  const bandCount = Math.floor(2400 * densityMult);
  for (let i = 0; i < bandCount; i++) {
    const theta = rng() * Math.PI * 2;
    const h = (rng() - 0.5) * 0.26;
    const r = 0.315 + Math.cos(h * 12.0) * 0.012 + Math.sin(theta * 3.0) * 0.008;
    const px = Math.sin(theta) * r;
    const py = waistY + h;
    const pz = Math.cos(theta) * r;

    const shade = 0.72 + 0.28 * Math.cos(h * 8.0);
    tmpCol.copy(cShade).lerp(cRibbon, shade);

    pushPoint(
      a, rng,
      px, py, pz,
      Math.sin(theta), 0.1, Math.cos(theta),
      tmpCol.r, tmpCol.g, tmpCol.b,
      0.066 + rng() * 0.014,
      2, (theta / (Math.PI * 2)) * 0.55, 2,
      0, waistY, 0,
      0, 1, 0,
      0.68 + shade * 0.28
    );
  }

  // 2) Central soft ribbon knot (+Z front)
  const knotCount = Math.floor(550 * densityMult);
  for (let i = 0; i < knotCount; i++) {
    const u = rng() * Math.PI * 2;
    const v = rng() * Math.PI - Math.PI * 0.5;
    const px = Math.cos(v) * Math.sin(u) * 0.13;
    const py = waistY + Math.sin(v) * 0.115;
    const pz = 0.36 + Math.cos(v) * Math.cos(u) * 0.085;
    const shade = clamp(0.65 + Math.cos(u) * 0.35, 0, 1);
    tmpCol.copy(cShade).lerp(cRibbon, shade);
    pushPoint(
      a, rng,
      px, py, pz,
      Math.sin(u), Math.sin(v), Math.cos(u),
      tmpCol.r, tmpCol.g, tmpCol.b,
      0.068 + rng() * 0.015,
      2, 0.35 + rng() * 0.2, 2,
      0, waistY, 0.36,
      0, 0, 1,
      0.78 + shade * 0.2
    );
  }

  // 3) Sculptural symmetrical figure-8 silk bow loops
  const loopCount = Math.floor(1700 * densityMult);
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < loopCount; i++) {
      const t = rng() * Math.PI * 2; // around loop curve
      const w = rng() * 2 - 1; // ribbon strap width

      // Loop parametric curve puffing gently outward & forward
      const lx = side * (0.06 + Math.pow(Math.sin(t * 0.5), 0.72) * 0.68);
      const ly = waistY + Math.sin(t) * (0.14 + 0.14 * Math.sin(t * 0.5));
      const lz = 0.37 + Math.sin(t * 0.5) * 0.18 + Math.cos(t) * 0.06;

      // Strap width flares gracefully in outer loop
      const strapW = lerp(0.06, 0.16, Math.sin(t * 0.5)) * w;
      const py = ly + strapW;
      const pz = lz + Math.cos(t * 0.5) * 0.05 * w;

      const shade = clamp(0.62 + Math.sin(t * 0.5) * 0.25 + (1 - Math.abs(w)) * 0.18, 0, 1);
      tmpCol.copy(cShade).lerp(cRibbon, shade);

      pushPoint(
        a, rng,
        lx, py, pz,
        side * 0.3, w * 0.3, 0.9,
        tmpCol.r, tmpCol.g, tmpCol.b,
        0.066 + rng() * 0.014,
        2, 0.45 + Math.sin(t * 0.5) * 0.32, 2,
        0, waistY, 0.37,
        side, 0, 0.5,
        0.7 + shade * 0.28
      );
    }
  }

  // 4) Two cascading flowing ribbon tails with gentle swallowtail ends
  const tailCount = Math.floor(1400 * densityMult);
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < tailCount; i++) {
      const t = rng(); // 0 = knot, 1 = bottom tip
      const w = rng() * 2 - 1;
      const swallowCut = 1.0 - Math.pow(1.0 - Math.abs(w), 1.6) * 0.14;
      if (t > swallowCut) continue;

      const ribbonHalfW = lerp(0.06, 0.125, t);
      const cx = side * (0.08 + Math.pow(t, 1.05) * 0.56 + Math.sin(t * 5.2) * 0.07);
      const cy = waistY - t * (1.28 + (side === 1 ? 0.14 : 0.0));
      const cz = 0.38 + Math.sin(t * 4.5 + side * 0.6) * 0.14 + t * 0.24;

      const px = cx + w * ribbonHalfW;
      const py = cy;
      const pz = cz + Math.cos(t * 3.8) * 0.04 * w;

      const shade = clamp(0.65 + 0.3 * Math.sin(t * 6.0) + (1 - Math.abs(w)) * 0.12, 0, 1);
      tmpCol.copy(cShade).lerp(cRibbon, shade);

      pushPoint(
        a, rng,
        px, py, pz,
        side * 0.2, 0.15, 0.95,
        tmpCol.r, tmpCol.g, tmpCol.b,
        0.064 + rng() * 0.015,
        2, 0.55 + t * 0.42, 2,
        0, waistY, 0.38,
        0, -1, 0.2,
        0.66 + shade * 0.3
      );
    }
  }
}

interface FlowerPlacement {
  pos: [number, number, number];
  dir: [number, number, number];
  scale: number;
  kind: 'lily' | 'roseSoft' | 'roseDeep' | 'babysbreath';
  delay: number;
}

function getBouquetLayout(type: BouquetType): FlowerPlacement[] {
  if (type === 'crimson') {
    return [
      { pos: [0.0, 1.05, 0.18], dir: [0.0, 0.9, 0.42], scale: 1.08, kind: 'roseDeep', delay: 0.08 },
      { pos: [-0.62, 0.88, 0.35], dir: [-0.42, 0.78, 0.45], scale: 0.96, kind: 'roseSoft', delay: 0.16 },
      { pos: [0.64, 0.9, 0.32], dir: [0.42, 0.8, 0.42], scale: 0.98, kind: 'roseDeep', delay: 0.22 },
      { pos: [-0.48, 1.38, -0.22], dir: [-0.28, 0.94, 0.18], scale: 0.95, kind: 'roseDeep', delay: 0.28 },
      { pos: [0.52, 1.4, -0.18], dir: [0.3, 0.94, 0.18], scale: 0.94, kind: 'roseSoft', delay: 0.32 },
      { pos: [0.02, 0.54, 0.74], dir: [0.04, 0.58, 0.82], scale: 0.92, kind: 'roseDeep', delay: 0.36 },
      { pos: [-0.94, 0.55, 0.2], dir: [-0.68, 0.62, 0.38], scale: 0.86, kind: 'roseDeep', delay: 0.42 },
      { pos: [0.92, 0.58, 0.22], dir: [0.66, 0.64, 0.38], scale: 0.86, kind: 'roseSoft', delay: 0.45 },
      { pos: [-0.08, 1.66, -0.45], dir: [-0.05, 0.98, 0.1], scale: 0.92, kind: 'roseSoft', delay: 0.48 },
      { pos: [-0.42, 0.45, 0.72], dir: [-0.32, 0.52, 0.78], scale: 0.82, kind: 'roseSoft', delay: 0.52 },
      { pos: [0.46, 0.46, 0.74], dir: [0.34, 0.52, 0.78], scale: 0.84, kind: 'roseDeep', delay: 0.55 },
      { pos: [-0.88, 1.08, -0.18], dir: [-0.5, 0.82, 0.2], scale: 0.48, kind: 'babysbreath', delay: 0.5 },
      { pos: [0.88, 1.12, -0.14], dir: [0.5, 0.82, 0.2], scale: 0.48, kind: 'babysbreath', delay: 0.54 },
      { pos: [0.0, 0.86, 0.68], dir: [0.0, 0.7, 0.7], scale: 0.44, kind: 'babysbreath', delay: 0.58 },
    ];
  }

  if (type === 'midnight') {
    return [
      { pos: [0.02, 1.56, -0.16], dir: [0.04, 0.92, 0.38], scale: 1.14, kind: 'lily', delay: 0.06 },
      { pos: [-0.76, 1.06, 0.16], dir: [-0.46, 0.78, 0.42], scale: 1.02, kind: 'lily', delay: 0.18 },
      { pos: [0.78, 1.08, 0.18], dir: [0.48, 0.76, 0.44], scale: 1.02, kind: 'lily', delay: 0.24 },
      { pos: [-0.14, 0.62, 0.66], dir: [-0.08, 0.56, 0.82], scale: 0.98, kind: 'lily', delay: 0.34 },
      { pos: [-0.44, 0.84, 0.5], dir: [-0.34, 0.68, 0.64], scale: 0.88, kind: 'roseDeep', delay: 0.4 },
      { pos: [0.44, 0.82, 0.48], dir: [0.34, 0.68, 0.64], scale: 0.88, kind: 'roseSoft', delay: 0.44 },
      { pos: [0.0, 1.08, 0.26], dir: [0.0, 0.82, 0.56], scale: 0.82, kind: 'roseSoft', delay: 0.48 },
      { pos: [-0.62, 1.48, -0.25], dir: [-0.35, 0.9, 0.2], scale: 0.56, kind: 'babysbreath', delay: 0.5 },
      { pos: [0.64, 1.48, -0.22], dir: [0.35, 0.9, 0.2], scale: 0.56, kind: 'babysbreath', delay: 0.54 },
      { pos: [0.0, 0.36, 0.88], dir: [0.0, 0.4, 0.9], scale: 0.48, kind: 'babysbreath', delay: 0.58 },
    ];
  }

  if (type === 'pastel') {
    return [
      { pos: [-0.34, 1.42, -0.08], dir: [-0.24, 0.88, 0.42], scale: 1.0, kind: 'lily', delay: 0.08 },
      { pos: [0.42, 1.38, -0.06], dir: [0.28, 0.86, 0.42], scale: 0.98, kind: 'lily', delay: 0.16 },
      { pos: [0.0, 0.92, 0.42], dir: [0.02, 0.72, 0.7], scale: 0.98, kind: 'roseSoft', delay: 0.24 },
      { pos: [-0.72, 0.86, 0.34], dir: [-0.52, 0.7, 0.48], scale: 0.94, kind: 'roseSoft', delay: 0.3 },
      { pos: [0.74, 0.88, 0.32], dir: [0.54, 0.7, 0.48], scale: 0.94, kind: 'roseSoft', delay: 0.34 },
      { pos: [-0.38, 0.52, 0.7], dir: [-0.26, 0.54, 0.8], scale: 0.86, kind: 'roseDeep', delay: 0.4 },
      { pos: [0.38, 0.52, 0.72], dir: [0.26, 0.54, 0.8], scale: 0.86, kind: 'roseSoft', delay: 0.44 },
      { pos: [-0.95, 1.24, -0.2], dir: [-0.55, 0.8, 0.2], scale: 0.56, kind: 'babysbreath', delay: 0.48 },
      { pos: [0.95, 1.26, -0.18], dir: [0.55, 0.8, 0.2], scale: 0.56, kind: 'babysbreath', delay: 0.52 },
      { pos: [0.0, 1.62, -0.34], dir: [0.0, 0.95, 0.2], scale: 0.52, kind: 'babysbreath', delay: 0.56 },
    ];
  }

  // Classic Stargazer & Rose bouquet (default hero arrangement!)
  return [
    // Three signature hero Stargazer lilies facing outward & slightly forward
    { pos: [-0.1, 1.54, -0.12], dir: [-0.06, 0.88, 0.48], scale: 1.08, kind: 'lily', delay: 0.06 },
    { pos: [-0.74, 1.02, 0.22], dir: [-0.46, 0.72, 0.52], scale: 0.98, kind: 'lily', delay: 0.16 },
    { pos: [0.76, 1.06, 0.2], dir: [0.46, 0.74, 0.48], scale: 1.0, kind: 'lily', delay: 0.22 },
    // Soft pink & deep crimson roses filling the lush romantic dome
    { pos: [0.02, 0.98, 0.42], dir: [0.02, 0.72, 0.7], scale: 0.96, kind: 'roseSoft', delay: 0.28 },
    { pos: [-0.48, 0.62, 0.68], dir: [-0.32, 0.56, 0.76], scale: 0.9, kind: 'roseDeep', delay: 0.34 },
    { pos: [0.48, 0.62, 0.68], dir: [0.34, 0.56, 0.76], scale: 0.92, kind: 'roseDeep', delay: 0.38 },
    { pos: [0.04, 0.42, 0.82], dir: [0.04, 0.44, 0.89], scale: 0.86, kind: 'roseSoft', delay: 0.42 },
    { pos: [-0.52, 1.38, -0.28], dir: [-0.32, 0.9, 0.26], scale: 0.84, kind: 'roseDeep', delay: 0.46 },
    { pos: [0.54, 1.38, -0.24], dir: [0.32, 0.9, 0.26], scale: 0.86, kind: 'roseSoft', delay: 0.5 },
    { pos: [-0.94, 0.58, 0.22], dir: [-0.68, 0.58, 0.44], scale: 0.82, kind: 'roseSoft', delay: 0.54 },
    { pos: [0.94, 0.6, 0.2], dir: [0.68, 0.58, 0.44], scale: 0.82, kind: 'roseDeep', delay: 0.56 },
    // Airy white baby's breath clusters
    { pos: [-0.88, 1.32, -0.18], dir: [-0.48, 0.82, 0.28], scale: 0.52, kind: 'babysbreath', delay: 0.48 },
    { pos: [0.9, 1.34, -0.16], dir: [0.48, 0.82, 0.28], scale: 0.52, kind: 'babysbreath', delay: 0.52 },
    { pos: [-0.24, 0.78, 0.74], dir: [-0.18, 0.62, 0.76], scale: 0.42, kind: 'babysbreath', delay: 0.56 },
    { pos: [0.32, 1.18, 0.34], dir: [0.22, 0.8, 0.55], scale: 0.42, kind: 'babysbreath', delay: 0.58 },
  ];
}

export function buildBouquetGeometry(
  palette: PaletteColors,
  bouquetType: BouquetType,
  isMobile: boolean,
  scale = 1.0
): BouquetBuildResult {
  const rng = createRng(bouquetType === 'classic' ? 42019 : bouquetType === 'crimson' ? 88123 : bouquetType === 'midnight' ? 19407 : 63211);
  // Crisp well-spaced density so individual ASCII glyphs remain razor-sharp at hero distance
  const densityMult = isMobile ? 0.34 : 0.72;

  const a = createArrays();
  const amb = createArrays();
  const flowerCenters: FlowerCenterMeta[] = [];

  // 1) Ambient cosmos & swirling opening particles (stage 0 - separate additive buffer)
  const ambientCount = Math.floor(2600 * (isMobile ? 0.5 : 1.0));
  const cAmbA = new THREE.Color(palette.ambientA);
  const cAmbB = new THREE.Color(palette.ambientB);
  const tmpCol = new THREE.Color();
  for (let i = 0; i < ambientCount; i++) {
    tmpCol.copy(cAmbA).lerp(cAmbB, rng());
    pushPoint(
      amb, rng,
      (rng() - 0.5) * 10, (rng() - 0.5) * 8, (rng() - 0.5) * 10,
      0, 1, 0,
      tmpCol.r, tmpCol.g, tmpCol.b,
      0.045 + rng() * 0.055,
      0, rng(), 0,
      0, 0, 0,
      0, 1, 0,
      rng()
    );
  }

  // 2) Pastel pink wrapping paper with origami folds (stage 1)
  addWrappingPaper(a, rng, palette, densityMult);

  // 3) Elegant white silk ribbon around waist + bow + tails (stage 2)
  addWhiteRibbon(a, rng, palette, densityMult);

  // 4) Flowers, stems & leaves (stages 3 & 4)
  const layout = getBouquetLayout(bouquetType);
  layout.forEach((f, idx) => {
    const center = new THREE.Vector3(f.pos[0], f.pos[1], f.pos[2]);
    const dir = new THREE.Vector3(f.dir[0], f.dir[1], f.dir[2]).normalize();

    if (f.kind !== 'babysbreath') {
      addStem(
        a, rng,
        center.clone().addScaledVector(dir, -0.14),
        center.x * 0.14,
        center.z * 0.14,
        palette,
        Math.floor(170 * densityMult),
        f.delay
      );
    }

    if (f.kind === 'lily') {
      addStargazerLily(a, rng, center, dir, f.scale, palette, densityMult, f.delay);
      flowerCenters.push({
        id: idx,
        position: f.pos,
        radius: 0.76 * f.scale,
        color: palette.lilyMid,
        kind: 'lily',
      });
    } else if (f.kind === 'roseSoft') {
      addRose(a, rng, center, dir, f.scale, palette.roseSoft, palette.roseSoftEdge, densityMult, f.delay);
      flowerCenters.push({
        id: idx,
        position: f.pos,
        radius: 0.56 * f.scale,
        color: palette.roseSoftEdge,
        kind: 'rose',
      });
    } else if (f.kind === 'roseDeep') {
      addRose(a, rng, center, dir, f.scale, palette.roseDeep, palette.roseDeepEdge, densityMult, f.delay);
      flowerCenters.push({
        id: idx,
        position: f.pos,
        radius: 0.56 * f.scale,
        color: palette.roseDeepEdge,
        kind: 'rose',
      });
    } else {
      addBabysBreathCluster(a, rng, center, dir, f.scale, palette, densityMult, f.delay);
    }
  });

  // 5) Lush dark green collar leaves radiating organically around the bouquet rim
  const leafCountTotal = 16;
  const leafPts = Math.floor(420 * densityMult);
  for (let i = 0; i < leafCountTotal; i++) {
    const angle = (i / leafCountTotal) * Math.PI * 2 + (rng() - 0.5) * 0.25;
    const baseR = 0.24 + rng() * 0.22;
    const baseY = -0.05 + rng() * 0.42;
    const base = new THREE.Vector3(Math.sin(angle) * baseR, baseY, Math.cos(angle) * baseR);
    const outDir = new THREE.Vector3(
      Math.sin(angle) * (0.78 + rng() * 0.3),
      0.38 + rng() * 0.45,
      Math.cos(angle) * (0.78 + rng() * 0.3)
    ).normalize();
    addLeaf(
      a, rng,
      base, outDir,
      0.68 + rng() * 0.45,
      0.22 + rng() * 0.14,
      palette,
      leafPts,
      0.2 + (i / leafCountTotal) * 0.42
    );
  }

  // 6) Final glowing crown sparkles drifting intimately around the finished flowers (stage 5 - additive buffer)
  const sparkleCount = Math.floor(680 * (isMobile ? 0.5 : 1.0));
  const cLily = new THREE.Color(palette.lilyEdge);
  const cPink = new THREE.Color(palette.lilyMid);
  for (let i = 0; i < sparkleCount; i++) {
    const theta = rng() * Math.PI * 2;
    const r = 0.85 + Math.pow(rng(), 0.7) * 1.75;
    const y = 0.05 + rng() * 2.25;
    tmpCol.copy(cAmbA).lerp(rng() < 0.5 ? cPink : cLily, rng());
    pushPoint(
      amb, rng,
      Math.sin(theta) * r, y, Math.cos(theta) * r,
      0, 1, 0,
      tmpCol.r, tmpCol.g, tmpCol.b,
      0.055 + rng() * 0.06,
      5, rng(), 0,
      0, 1.0, 0,
      0, 1, 0,
      0.95
    );
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(a.pos, 3));
  geometry.setAttribute('aNormal', new THREE.Float32BufferAttribute(a.normal, 3));
  geometry.setAttribute('aColor', new THREE.Float32BufferAttribute(a.color, 3));
  geometry.setAttribute('aSize', new THREE.Float32BufferAttribute(a.size, 1));
  geometry.setAttribute('aStage', new THREE.Float32BufferAttribute(a.stage, 1));
  geometry.setAttribute('aDelay', new THREE.Float32BufferAttribute(a.delay, 1));
  geometry.setAttribute('aKind', new THREE.Float32BufferAttribute(a.kind, 1));
  geometry.setAttribute('aBloomPivot', new THREE.Float32BufferAttribute(a.pivot, 3));
  geometry.setAttribute('aBloomDir', new THREE.Float32BufferAttribute(a.bloomDir, 3));
  geometry.setAttribute('aSwirlSeed', new THREE.Float32BufferAttribute(a.swirl, 3));
  geometry.setAttribute('aGlyphBias', new THREE.Float32BufferAttribute(a.glyphBias, 1));
  geometry.setAttribute('aRand', new THREE.Float32BufferAttribute(a.rand, 1));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.2, 0), 14 * scale);

  const ambientGeometry = new THREE.BufferGeometry();
  ambientGeometry.setAttribute('position', new THREE.Float32BufferAttribute(amb.pos, 3));
  ambientGeometry.setAttribute('aColor', new THREE.Float32BufferAttribute(amb.color, 3));
  ambientGeometry.setAttribute('aSize', new THREE.Float32BufferAttribute(amb.size, 1));
  ambientGeometry.setAttribute('aStage', new THREE.Float32BufferAttribute(amb.stage, 1));
  ambientGeometry.setAttribute('aDelay', new THREE.Float32BufferAttribute(amb.delay, 1));
  ambientGeometry.setAttribute('aSwirlSeed', new THREE.Float32BufferAttribute(amb.swirl, 3));
  ambientGeometry.setAttribute('aRand', new THREE.Float32BufferAttribute(amb.rand, 1));
  ambientGeometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.2, 0), 16);

  return {
    geometry,
    ambientGeometry,
    particleCount: a.pos.length / 3 + amb.pos.length / 3,
    flowerCenters,
  };
}
