import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import gsap from 'gsap';
import {
  BouquetType,
  FORMATION_DURATION,
  FlowerCenterMeta,
  PaletteColors,
  PaletteId,
  RenderMode,
  TelemetryData,
} from '../../types';
import { PALETTES } from '../../utils/palettes';
import { ASCII_ATLAS_COLS, createAsciiAtlasTexture } from '../ascii-renderer/asciiAtlas';
import { buildBouquetGeometry } from '../geometry/bouquetBuilder';
import {
  AMBIENT_FRAGMENT_SHADER,
  AMBIENT_VERTEX_SHADER,
  BOUQUET_FRAGMENT_SHADER,
  BOUQUET_VERTEX_SHADER,
  BURST_FRAGMENT_SHADER,
  BURST_VERTEX_SHADER,
} from '../shaders/bouquetShaders';

export interface BouquetEngineCallbacks {
  onTelemetry: (data: TelemetryData) => void;
  onFormationComplete: () => void;
  onFlowerTap: (flower: FlowerCenterMeta) => void;
  onDoubleBloom: () => void;
}

const MAX_BURST_PARTICLES = 1800;

function getPhaseLabel(elapsed: number): string {
  if (elapsed < 2.0) return '01 · Awakening particles';
  if (elapsed < 4.0) return '02 · Cosmic swirl formation';
  if (elapsed < 6.0) return '03 · Folding wrapping paper';
  if (elapsed < 8.0) return '04 · Tying ribbon & growing stems';
  if (elapsed < 11.2) return '05 · Blooming lilies & roses';
  if (elapsed < 13.0) return '06 · Approaching ASCII detail';
  if (elapsed < FORMATION_DURATION) return '07 · Revealing message';
  return 'Eternal · Interactive';
}

export class BouquetEngine {
  private container: HTMLElement;
  private callbacks: BouquetEngineCallbacks;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;

  private atlasTexture: THREE.CanvasTexture;
  private bouquetPoints: THREE.Points | null = null;
  private ambientPoints: THREE.Points | null = null;
  private bouquetMaterial: THREE.ShaderMaterial;
  private ambientMaterial: THREE.ShaderMaterial;
  private bouquetGroup: THREE.Group;

  private burstPoints: THREE.Points;
  private burstMaterial: THREE.ShaderMaterial;
  private burstGeometry: THREE.BufferGeometry;
  private burstCursor = 0;

  private flowerCenters: FlowerCenterMeta[] = [];
  private particleCount = 0;
  private isMobile: boolean;

  private renderMode: RenderMode = 'ascii';
  private currentPalette: PaletteId = 'stargazer';
  private customPalette: PaletteColors | null = null;
  private bouquetScale = 1.0;
  private currentBouquetType: BouquetType = 'classic';

  private rafId: number | null = null;
  private disposed = false;
  private clock = new THREE.Clock();
  private timeline: gsap.core.Timeline | null = null;
  private timelineState = { progress: 0 };

  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2(99, 99);
  private interactionPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.3);
  private mouseWorldTarget = new THREE.Vector3(0, 0, 0);
  private mouseWorldSmoothed = new THREE.Vector3(0, 0, 0);
  private mouseActive = 0;
  private mouseActiveTarget = 0;

  private isUserInteracting = false;
  private lastInteractionTime = 0;
  private pointerDownPos = { x: 0, y: 0 };
  private pointerDownTime = 0;
  private lastTapTime = 0;

  // FPS & adaptive pixel ratio tracking
  private frameCount = 0;
  private fpsAccum = 0;
  private lastTelemetryTime = 0;
  private currentFps = 60;
  private adaptiveScale = 1.0;

  private resizeObserver: ResizeObserver;
  private boundPointerMove: (e: PointerEvent) => void;
  private boundPointerDown: (e: PointerEvent) => void;
  private boundPointerUp: (e: PointerEvent) => void;
  private boundPointerLeave: () => void;
  private boundDblClick: (e: MouseEvent) => void;

  constructor(
    container: HTMLElement,
    initialPalette: PaletteId,
    initialType: BouquetType,
    callbacks: BouquetEngineCallbacks,
    paletteOverride?: PaletteColors | null,
    scaleMultiplier = 1.0
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.currentPalette = initialPalette;
    this.customPalette = paletteOverride ?? null;
    this.bouquetScale = scaleMultiplier;
    this.currentBouquetType = initialType;
    this.isMobile = window.innerWidth < 768 || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      stencil: false,
    });
    this.renderer.setClearColor(0x000000, 1);
    const maxDpr = this.isMobile ? 1.75 : 2.0;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x000000);

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    this.camera.position.set(0.35, 1.35, 7.6);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.055;
    this.controls.enablePan = false;
    this.controls.minDistance = 2.0; // Allows razor-sharp close-up inspection of ASCII glyphs!
    this.controls.maxDistance = 13.5;
    this.controls.maxPolarAngle = Math.PI * 0.88;
    this.controls.minPolarAngle = Math.PI * 0.1;
    this.controls.target.set(0, -0.1, 0);
    this.controls.rotateSpeed = 0.65;
    this.controls.zoomSpeed = 0.85;

    this.controls.addEventListener('start', () => {
      this.isUserInteracting = true;
      this.lastInteractionTime = performance.now();
    });
    this.controls.addEventListener('end', () => {
      this.isUserInteracting = false;
      this.lastInteractionTime = performance.now();
    });

    this.bouquetGroup = new THREE.Group();
    this.bouquetGroup.position.set(0, 0.08, 0);
    this.bouquetGroup.scale.setScalar(this.bouquetScale);
    this.scene.add(this.bouquetGroup);

    this.atlasTexture = createAsciiAtlasTexture();

    // True 3D depth occlusion + NormalBlending eliminates additive white blowout!
    this.bouquetMaterial = new THREE.ShaderMaterial({
      vertexShader: BOUQUET_VERTEX_SHADER,
      fragmentShader: BOUQUET_FRAGMENT_SHADER,
      transparent: true,
      depthTest: true,
      depthWrite: true,
      blending: THREE.NormalBlending,
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uPixelRatio: { value: this.renderer.getPixelRatio() },
        uPointScale: { value: this.isMobile ? 1.12 : 1.0 },
        uRenderMode: { value: 1.0 },
        uAtlas: { value: this.atlasTexture },
        uAtlasCols: { value: ASCII_ATLAS_COLS },
        uMouseWorld: { value: new THREE.Vector3() },
        uMouseActive: { value: 0 },
        uBloomPulse: { value: 0 },
      },
    });

    // Separate additive layer for dreamy glowing cosmic dust & floating fireflies
    this.ambientMaterial = new THREE.ShaderMaterial({
      vertexShader: AMBIENT_VERTEX_SHADER,
      fragmentShader: AMBIENT_FRAGMENT_SHADER,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uPixelRatio: { value: this.renderer.getPixelRatio() },
      },
    });

    // Dedicated GPU burst particle system for interactive flower taps & bloom waves
    this.burstGeometry = new THREE.BufferGeometry();
    this.burstGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX_BURST_PARTICLES * 3), 3));
    this.burstGeometry.setAttribute('aColor', new THREE.BufferAttribute(new Float32Array(MAX_BURST_PARTICLES * 3), 3));
    this.burstGeometry.setAttribute('aVelocity', new THREE.BufferAttribute(new Float32Array(MAX_BURST_PARTICLES * 3), 3));
    this.burstGeometry.setAttribute('aBirth', new THREE.BufferAttribute(new Float32Array(MAX_BURST_PARTICLES).fill(-100), 1));
    this.burstGeometry.setAttribute('aLife', new THREE.BufferAttribute(new Float32Array(MAX_BURST_PARTICLES).fill(1), 1));
    this.burstGeometry.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(MAX_BURST_PARTICLES).fill(0.08), 1));
    this.burstGeometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 20);

    this.burstMaterial = new THREE.ShaderMaterial({
      vertexShader: BURST_VERTEX_SHADER,
      fragmentShader: BURST_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: this.renderer.getPixelRatio() },
      },
    });
    this.burstPoints = new THREE.Points(this.burstGeometry, this.burstMaterial);
    this.burstPoints.frustumCulled = false;
    this.bouquetGroup.add(this.burstPoints);

    // Build initial mathematical bouquet
    this.rebuildBouquet(initialPalette, initialType);

    // Event bindings
    this.boundPointerMove = this.onPointerMove.bind(this);
    this.boundPointerDown = this.onPointerDown.bind(this);
    this.boundPointerUp = this.onPointerUp.bind(this);
    this.boundPointerLeave = () => {
      this.mouseActiveTarget = 0;
    };
    this.boundDblClick = this.onDoubleClick.bind(this);

    const dom = this.renderer.domElement;
    dom.addEventListener('pointermove', this.boundPointerMove, { passive: true });
    dom.addEventListener('pointerdown', this.boundPointerDown, { passive: true });
    dom.addEventListener('pointerup', this.boundPointerUp, { passive: true });
    dom.addEventListener('pointerleave', this.boundPointerLeave, { passive: true });
    dom.addEventListener('dblclick', this.boundDblClick);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);

    // Start cinematic opening animation immediately
    this.playFormation();
    this.animate();
  }

  public rebuildBouquet(
    paletteId: PaletteId,
    bouquetType: BouquetType,
    paletteOverride?: PaletteColors | null,
    scaleMultiplier?: number
  ) {
    this.currentPalette = paletteId;
    this.currentBouquetType = bouquetType;
    if (paletteOverride !== undefined) this.customPalette = paletteOverride;
    if (scaleMultiplier !== undefined) {
      this.bouquetScale = scaleMultiplier;
      this.bouquetGroup.scale.setScalar(scaleMultiplier);
    }
    const palette = this.customPalette ?? PALETTES[paletteId];

    if (this.bouquetPoints) {
      this.bouquetGroup.remove(this.bouquetPoints);
      this.bouquetPoints.geometry.dispose();
      this.bouquetPoints = null;
    }
    if (this.ambientPoints) {
      this.bouquetGroup.remove(this.ambientPoints);
      this.ambientPoints.geometry.dispose();
      this.ambientPoints = null;
    }

    const result = buildBouquetGeometry(palette, bouquetType, this.isMobile);
    this.particleCount = result.particleCount;
    this.flowerCenters = result.flowerCenters;

    this.bouquetPoints = new THREE.Points(result.geometry, this.bouquetMaterial);
    this.bouquetPoints.frustumCulled = false;
    this.bouquetGroup.add(this.bouquetPoints);

    this.ambientPoints = new THREE.Points(result.ambientGeometry, this.ambientMaterial);
    this.ambientPoints.frustumCulled = false;
    this.bouquetGroup.add(this.ambientPoints);

    this.emitTelemetry();
  }

  public updateConfig(paletteId: PaletteId, bouquetType: BouquetType, replayIfChanged = false) {
    if (paletteId === this.currentPalette && bouquetType === this.currentBouquetType) return;
    this.rebuildBouquet(paletteId, bouquetType);
    if (replayIfChanged) {
      this.playFormation();
    }
  }

  public setRenderMode(mode: RenderMode) {
    this.renderMode = mode;
    gsap.to(this.bouquetMaterial.uniforms.uRenderMode, {
      value: mode === 'ascii' ? 1.0 : 0.0,
      duration: 0.75,
      ease: 'power2.inOut',
    });
    this.emitTelemetry();
  }

  public playFormation() {
    if (this.timeline) {
      this.timeline.kill();
      this.timeline = null;
    }

    this.timelineState.progress = 0;
    this.bouquetMaterial.uniforms.uProgress.value = 0;
    this.ambientMaterial.uniforms.uProgress.value = 0;
    this.bouquetMaterial.uniforms.uBloomPulse.value = 0;

    // Reset subtle group rotation for hero reveal
    gsap.killTweensOf(this.bouquetGroup.rotation);
    this.bouquetGroup.rotation.set(0, -0.22, 0);

    // Camera starts wide & slightly elevated, gliding closer to reveal lush full bouquet & ASCII details
    const startZ = this.isMobile ? 11.4 : 9.8;
    const midZ = this.isMobile ? 9.6 : 8.2;
    const endZ = this.isMobile ? 8.6 : 7.05;

    this.controls.enabled = false;
    this.camera.position.set(0.45, 1.85, startZ);
    this.controls.target.set(0, -0.05, 0);
    this.controls.update();

    const tl = gsap.timeline({
      onComplete: () => {
        this.controls.enabled = true;
        this.lastInteractionTime = performance.now();
        this.callbacks.onFormationComplete();
      },
    });

    // Main timeline clock (0 -> 1 over 14.5 seconds)
    tl.to(
      this.timelineState,
      {
        progress: 1,
        duration: FORMATION_DURATION,
        ease: 'none',
        onUpdate: () => {
          this.bouquetMaterial.uniforms.uProgress.value = this.timelineState.progress;
          this.ambientMaterial.uniforms.uProgress.value = this.timelineState.progress;
        },
      },
      0
    );

    // Cinematic orbital camera choreography
    tl.to(
      this.camera.position,
      {
        x: -1.1,
        y: 1.05,
        z: midZ,
        duration: 6.2,
        ease: 'power2.inOut',
      },
      0
    );

    tl.to(
      this.camera.position,
      {
        x: 0.75,
        y: 0.9,
        z: midZ - 0.55,
        duration: 4.8,
        ease: 'sine.inOut',
      },
      6.2
    );

    // 11-13.8s: Intimate slow push-in revealing crisp ASCII texture!
    tl.to(
      this.camera.position,
      {
        x: 0.08,
        y: 0.72,
        z: endZ,
        duration: 3.3,
        ease: 'power2.out',
      },
      11.0
    );

    tl.to(
      this.bouquetGroup.rotation,
      {
        y: 0.0,
        duration: 13.0,
        ease: 'power2.out',
      },
      0
    );

    // Re-enable orbit interaction slightly early if user wants to explore at 11.5s
    tl.call(() => {
      this.controls.enabled = true;
    }, [], 11.8);

    this.timeline = tl;
  }

  public skipToComplete() {
    if (this.timeline) {
      this.timeline.progress(1);
    }
    this.timelineState.progress = 1;
    this.bouquetMaterial.uniforms.uProgress.value = 1;
    this.ambientMaterial.uniforms.uProgress.value = 1;
    this.controls.enabled = true;
    this.callbacks.onFormationComplete();
  }

  public triggerBloomPulse() {
    gsap.killTweensOf(this.bouquetMaterial.uniforms.uBloomPulse);
    const tl = gsap.timeline();
    tl.to(this.bouquetMaterial.uniforms.uBloomPulse, {
      value: 1.0,
      duration: 0.65,
      ease: 'power2.out',
    }).to(this.bouquetMaterial.uniforms.uBloomPulse, {
      value: 0.0,
      duration: 1.85,
      ease: 'elastic.out(1, 0.55)',
    });

    // Emit glowing halo burst from top hero flowers
    const palette = PALETTES[this.currentPalette];
    this.flowerCenters.slice(0, 6).forEach((fc) => {
      this.spawnBurst(new THREE.Vector3(...fc.position), fc.color, 55);
    });
    this.spawnBurst(new THREE.Vector3(0, 1.15, 0.1), palette.lilyEdge, 90);
    this.callbacks.onDoubleBloom();
  }

  private spawnBurst(origin: THREE.Vector3, hexColor: string, count: number) {
    const posAttr = this.burstGeometry.getAttribute('position') as THREE.BufferAttribute;
    const colAttr = this.burstGeometry.getAttribute('aColor') as THREE.BufferAttribute;
    const velAttr = this.burstGeometry.getAttribute('aVelocity') as THREE.BufferAttribute;
    const birthAttr = this.burstGeometry.getAttribute('aBirth') as THREE.BufferAttribute;
    const lifeAttr = this.burstGeometry.getAttribute('aLife') as THREE.BufferAttribute;
    const sizeAttr = this.burstGeometry.getAttribute('aSize') as THREE.BufferAttribute;

    const now = this.bouquetMaterial.uniforms.uTime.value as number;
    const col = new THREE.Color(hexColor);

    for (let i = 0; i < count; i++) {
      const idx = this.burstCursor % MAX_BURST_PARTICLES;
      this.burstCursor++;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const speed = 0.55 + Math.random() * 1.45;

      posAttr.setXYZ(
        idx,
        origin.x + (Math.random() - 0.5) * 0.12,
        origin.y + (Math.random() - 0.5) * 0.12,
        origin.z + (Math.random() - 0.5) * 0.12
      );
      velAttr.setXYZ(
        idx,
        Math.sin(phi) * Math.cos(theta) * speed,
        Math.abs(Math.cos(phi)) * speed * 0.9 + 0.35,
        Math.sin(phi) * Math.sin(theta) * speed
      );
      colAttr.setXYZ(
        idx,
        Math.min(1, col.r + Math.random() * 0.18),
        Math.min(1, col.g + Math.random() * 0.15),
        Math.min(1, col.b + Math.random() * 0.2)
      );
      birthAttr.setX(idx, now + Math.random() * 0.08);
      lifeAttr.setX(idx, 1.3 + Math.random() * 1.4);
      sizeAttr.setX(idx, 0.055 + Math.random() * 0.075);
    }

    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    velAttr.needsUpdate = true;
    birthAttr.needsUpdate = true;
    lifeAttr.needsUpdate = true;
    sizeAttr.needsUpdate = true;
  }

  private updatePointerRay(clientX: number, clientY: number) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  }

  private onPointerMove(e: PointerEvent) {
    this.updatePointerRay(e.clientX, e.clientY);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);

    // Intersect plane oriented toward camera through bouquet center
    const camDir = new THREE.Vector3();
    this.camera.getWorldDirection(camDir);
    this.interactionPlane.setFromNormalAndCoplanarPoint(camDir.negate(), new THREE.Vector3(0, 0.5, 0.2));

    const hit = new THREE.Vector3();
    if (this.raycaster.ray.intersectPlane(this.interactionPlane, hit)) {
      this.bouquetGroup.worldToLocal(hit);
      this.mouseWorldTarget.copy(hit);
      this.mouseActiveTarget = 1.0;
    }
  }

  private onPointerDown(e: PointerEvent) {
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
    this.pointerDownTime = performance.now();
  }

  private onPointerUp(e: PointerEvent) {
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    const moved = Math.hypot(dx, dy);
    const duration = performance.now() - this.pointerDownTime;

    if (moved < 10 && duration < 320) {
      const now = performance.now();
      // Detect mobile double-tap
      if (now - this.lastTapTime < 280) {
        this.triggerBloomPulse();
        this.lastTapTime = 0;
        return;
      }
      this.lastTapTime = now;
      this.handleTapOnFlower(e.clientX, e.clientY);
    }
  }

  private onDoubleClick(e: MouseEvent) {
    this.updatePointerRay(e.clientX, e.clientY);
    this.triggerBloomPulse();
  }

  private handleTapOnFlower(clientX: number, clientY: number) {
    this.updatePointerRay(clientX, clientY);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);

    let closestFlower: FlowerCenterMeta | null = null;
    let closestDist = Infinity;

    const worldCenter = new THREE.Vector3();
    for (const fc of this.flowerCenters) {
      worldCenter.set(fc.position[0], fc.position[1], fc.position[2]);
      this.bouquetGroup.localToWorld(worldCenter);
      const sphere = new THREE.Sphere(worldCenter, fc.radius * 0.85);
      const hitPoint = new THREE.Vector3();
      if (this.raycaster.ray.intersectSphere(sphere, hitPoint)) {
        const d = hitPoint.distanceTo(this.camera.position);
        if (d < closestDist) {
          closestDist = d;
          closestFlower = fc;
        }
      }
    }

    if (closestFlower) {
      this.spawnBurst(new THREE.Vector3(...closestFlower.position), closestFlower.color, 130);
      this.callbacks.onFlowerTap(closestFlower);
    } else {
      // Gentle ambient shimmer where user clicked
      const hit = new THREE.Vector3();
      const camDir = new THREE.Vector3();
      this.camera.getWorldDirection(camDir);
      this.interactionPlane.setFromNormalAndCoplanarPoint(camDir.negate(), new THREE.Vector3(0, 0.5, 0.2));
      if (this.raycaster.ray.intersectPlane(this.interactionPlane, hit)) {
        this.bouquetGroup.worldToLocal(hit);
        this.spawnBurst(hit, PALETTES[this.currentPalette].ambientA, 70);
      }
    }
  }

  private handleResize() {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    const pr = this.renderer.getPixelRatio();
    this.bouquetMaterial.uniforms.uPixelRatio.value = pr;
    this.ambientMaterial.uniforms.uPixelRatio.value = pr;
    this.burstMaterial.uniforms.uPixelRatio.value = pr;
  }

  private emitTelemetry() {
    const progress = this.timelineState.progress;
    const elapsed = progress * FORMATION_DURATION;
    this.callbacks.onTelemetry({
      fps: Math.round(this.currentFps),
      particleCount: this.particleCount,
      progress,
      elapsedSeconds: elapsed,
      phase: getPhaseLabel(elapsed),
      renderMode: this.renderMode,
      cameraDistance: this.camera.position.distanceTo(this.controls.target),
      isPlaying: progress < 0.999,
    });
  }

  private animate = () => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.animate);

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    this.bouquetMaterial.uniforms.uTime.value = elapsed;
    this.ambientMaterial.uniforms.uTime.value = elapsed;
    this.burstMaterial.uniforms.uTime.value = elapsed;

    // Smooth interactive cursor influence
    this.mouseWorldSmoothed.lerp(this.mouseWorldTarget, 0.14);
    this.mouseActive += (this.mouseActiveTarget - this.mouseActive) * 0.08;
    this.bouquetMaterial.uniforms.uMouseWorld.value.copy(this.mouseWorldSmoothed);
    this.bouquetMaterial.uniforms.uMouseActive.value = this.mouseActive;

    // Subtle idle rotation when user isn't dragging after formation completes
    const idleTime = (performance.now() - this.lastInteractionTime) / 1000;
    if (this.timelineState.progress >= 0.98 && !this.isUserInteracting && idleTime > 1.8) {
      this.bouquetGroup.rotation.y += delta * 0.1;
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);

    // FPS tracking & gentle adaptive DPR protection
    this.frameCount++;
    this.fpsAccum += delta;
    if (this.fpsAccum >= 0.5) {
      this.currentFps = this.frameCount / this.fpsAccum;
      this.frameCount = 0;
      this.fpsAccum = 0;

      if (this.currentFps < 36 && this.adaptiveScale > 0.72) {
        this.adaptiveScale = Math.max(0.72, this.adaptiveScale - 0.1);
        const targetDpr = Math.min(window.devicePixelRatio || 1, 2) * this.adaptiveScale;
        this.renderer.setPixelRatio(targetDpr);
        this.bouquetMaterial.uniforms.uPixelRatio.value = targetDpr;
        this.ambientMaterial.uniforms.uPixelRatio.value = targetDpr;
        this.burstMaterial.uniforms.uPixelRatio.value = targetDpr;
      }
    }

    if (performance.now() - this.lastTelemetryTime > 160) {
      this.lastTelemetryTime = performance.now();
      this.emitTelemetry();
    }
  };

  public dispose() {
    this.disposed = true;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    if (this.timeline) this.timeline.kill();

    this.resizeObserver.disconnect();
    const dom = this.renderer.domElement;
    dom.removeEventListener('pointermove', this.boundPointerMove);
    dom.removeEventListener('pointerdown', this.boundPointerDown);
    dom.removeEventListener('pointerup', this.boundPointerUp);
    dom.removeEventListener('pointerleave', this.boundPointerLeave);
    dom.removeEventListener('dblclick', this.boundDblClick);

    this.controls.dispose();
    if (this.bouquetPoints) {
      this.bouquetPoints.geometry.dispose();
    }
    if (this.ambientPoints) {
      this.ambientPoints.geometry.dispose();
    }
    this.bouquetMaterial.dispose();
    this.ambientMaterial.dispose();
    this.burstGeometry.dispose();
    this.burstMaterial.dispose();
    this.atlasTexture.dispose();
    this.renderer.dispose();

    if (dom.parentElement === this.container) {
      this.container.removeChild(dom);
    }
  }
}
