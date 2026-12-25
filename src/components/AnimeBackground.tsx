import React, { useEffect, useRef, useState } from 'react';
import animeBgLandscape from '../assets/images/anime_bg_hd_landscape_1798241729631.jpg';
import animeBgPortrait from '../assets/images/anime_bg_hd_portrait_1798241729811.jpg';

interface AnimeBackgroundProps {
  enabled: boolean;
  isDarkMode: boolean;
}

interface FlameParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  length: number;
  life: number;
  maxLife: number;
  kind: 'eye_flame' | 'left_flame' | 'crown_flame' | 'sword_flame' | 'vortex_spark' | 'ambient_ember';
  angle?: number;
  radiusX?: number;
  radiusY?: number;
  angularSpeed?: number;
  hueShift: number;
  seed: number;
}

interface FlameRibbon {
  originX: number; // normalized 0..1 of active artwork
  originY: number; // normalized 0..1 of active artwork
  length: number; // normalized relative to refSize
  thickness: number; // normalized relative to refSize
  dirX: number;
  dirY: number;
  speed: number;
  phase: number;
  intensity: number;
}

interface ScenePreset {
  imgW: number;
  imgH: number;
  src: string;
  leftEye: { x: number; y: number };
  rightEye: { x: number; y: number };
  beamY: number;
  leftStarX: number;
  vortex: { cx: number; cy: number; rxMin: number; rxSpan: number; ryRatio: number };
  ribbons: FlameRibbon[];
  eyeSpawn: { x0: number; xSpan: number; y0: number; ySpan: number };
  leftSpawn: { x0: number; xSpan: number; y0: number; ySpan: number };
  crownSpawn: { x0: number; xSpan: number; y0: number; ySpan: number };
  swordSpawn: { x0: number; xSpan: number; y0: number; ySpan: number };
}

// Crisp HD Widescreen 16:9 preset (1376x768) for PC / Laptop / Landscape tablets
const LANDSCAPE_PRESET: ScenePreset = {
  imgW: 1376,
  imgH: 768,
  src: animeBgLandscape,
  leftEye: { x: 0.464, y: 0.382 },
  rightEye: { x: 0.548, y: 0.376 },
  beamY: 0.378,
  leftStarX: 0.295,
  vortex: { cx: 0.5, cy: 0.5, rxMin: 0.2, rxSpan: 0.14, ryRatio: 1.38 },
  eyeSpawn: { x0: 0.535, xSpan: 0.048, y0: 0.355, ySpan: 0.036 },
  leftSpawn: { x0: 0.38, xSpan: 0.065, y0: 0.26, ySpan: 0.11 },
  crownSpawn: { x0: 0.44, xSpan: 0.14, y0: 0.14, ySpan: 0.12 },
  swordSpawn: { x0: 0.483, xSpan: 0.036, y0: 0.72, ySpan: 0.27 },
  ribbons: [
    // Right eye blazing crimson-orange plume streaming right & upward
    { originX: 0.538, originY: 0.374, length: 0.23, thickness: 0.038, dirX: 1, dirY: -0.22, speed: 0.0085, phase: 0.0, intensity: 0.95 },
    { originX: 0.548, originY: 0.365, length: 0.2, thickness: 0.032, dirX: 0.96, dirY: -0.34, speed: 0.0102, phase: 1.4, intensity: 0.9 },
    { originX: 0.556, originY: 0.382, length: 0.17, thickness: 0.028, dirX: 0.98, dirY: -0.06, speed: 0.0094, phase: 2.7, intensity: 0.86 },
    { originX: 0.57, originY: 0.355, length: 0.15, thickness: 0.024, dirX: 0.88, dirY: -0.46, speed: 0.0115, phase: 4.1, intensity: 0.78 },
    // Left temple & hair wisps
    { originX: 0.442, originY: 0.358, length: 0.13, thickness: 0.024, dirX: -0.8, dirY: -0.56, speed: 0.0088, phase: 0.8, intensity: 0.8 },
    { originX: 0.415, originY: 0.33, length: 0.14, thickness: 0.024, dirX: -0.72, dirY: -0.68, speed: 0.0098, phase: 2.1, intensity: 0.76 },
    { originX: 0.39, originY: 0.3, length: 0.12, thickness: 0.02, dirX: -0.58, dirY: -0.82, speed: 0.011, phase: 3.3, intensity: 0.7 },
    // Crown hair wisps
    { originX: 0.462, originY: 0.23, length: 0.09, thickness: 0.018, dirX: -0.25, dirY: -0.96, speed: 0.0092, phase: 1.7, intensity: 0.65 },
    { originX: 0.55, originY: 0.22, length: 0.1, thickness: 0.019, dirX: 0.32, dirY: -0.94, speed: 0.0104, phase: 4.6, intensity: 0.68 },
    { originX: 0.59, originY: 0.27, length: 0.11, thickness: 0.021, dirX: 0.62, dirY: -0.78, speed: 0.0096, phase: 0.4, intensity: 0.74 },
    // Lower vertical black sword blade roaring flames shooting upward
    { originX: 0.498, originY: 0.99, length: 0.24, thickness: 0.036, dirX: -0.04, dirY: -1, speed: 0.0095, phase: 0.3, intensity: 0.96 },
    { originX: 0.506, originY: 0.97, length: 0.21, thickness: 0.03, dirX: 0.06, dirY: -1, speed: 0.0112, phase: 2.0, intensity: 0.9 },
    { originX: 0.49, originY: 0.91, length: 0.17, thickness: 0.026, dirX: -0.1, dirY: -0.99, speed: 0.0106, phase: 3.6, intensity: 0.84 },
    { originX: 0.512, originY: 0.87, length: 0.16, thickness: 0.024, dirX: 0.12, dirY: -0.99, speed: 0.0118, phase: 5.0, intensity: 0.8 },
    { originX: 0.495, originY: 0.78, length: 0.12, thickness: 0.022, dirX: -0.08, dirY: -0.99, speed: 0.0126, phase: 1.1, intensity: 0.76 },
  ],
};

// Crisp HD Portrait 3:4 preset (896x1200) for Mobile / Portrait tablets
const PORTRAIT_PRESET: ScenePreset = {
  imgW: 896,
  imgH: 1200,
  src: animeBgPortrait,
  leftEye: { x: 0.431, y: 0.369 },
  rightEye: { x: 0.588, y: 0.361 },
  beamY: 0.361,
  leftStarX: 0.125,
  vortex: { cx: 0.5, cy: 0.49, rxMin: 0.37, rxSpan: 0.13, ryRatio: 0.9 },
  eyeSpawn: { x0: 0.555, xSpan: 0.085, y0: 0.342, ySpan: 0.036 },
  leftSpawn: { x0: 0.26, xSpan: 0.16, y0: 0.24, ySpan: 0.13 },
  crownSpawn: { x0: 0.34, xSpan: 0.38, y0: 0.14, ySpan: 0.13 },
  swordSpawn: { x0: 0.452, xSpan: 0.1, y0: 0.74, ySpan: 0.27 },
  ribbons: [
    // Right eye blazing crimson-orange plume whipping right & upward
    { originX: 0.568, originY: 0.358, length: 0.31, thickness: 0.056, dirX: 1, dirY: -0.22, speed: 0.0085, phase: 0.0, intensity: 1.0 },
    { originX: 0.585, originY: 0.348, length: 0.28, thickness: 0.044, dirX: 0.96, dirY: -0.34, speed: 0.0102, phase: 1.4, intensity: 0.95 },
    { originX: 0.595, originY: 0.365, length: 0.24, thickness: 0.04, dirX: 0.98, dirY: -0.08, speed: 0.0094, phase: 2.7, intensity: 0.9 },
    { originX: 0.625, originY: 0.34, length: 0.22, thickness: 0.036, dirX: 0.88, dirY: -0.45, speed: 0.0115, phase: 4.1, intensity: 0.82 },
    { originX: 0.65, originY: 0.33, length: 0.19, thickness: 0.032, dirX: 0.8, dirY: -0.58, speed: 0.0124, phase: 5.2, intensity: 0.78 },
    // Left temple & hair flames
    { originX: 0.39, originY: 0.345, length: 0.16, thickness: 0.032, dirX: -0.78, dirY: -0.58, speed: 0.0088, phase: 0.8, intensity: 0.85 },
    { originX: 0.345, originY: 0.32, length: 0.18, thickness: 0.034, dirX: -0.68, dirY: -0.72, speed: 0.0098, phase: 2.1, intensity: 0.82 },
    { originX: 0.31, originY: 0.285, length: 0.15, thickness: 0.028, dirX: -0.52, dirY: -0.84, speed: 0.011, phase: 3.3, intensity: 0.75 },
    // Hair crown wisps
    { originX: 0.43, originY: 0.23, length: 0.11, thickness: 0.024, dirX: -0.25, dirY: -0.96, speed: 0.0092, phase: 1.7, intensity: 0.7 },
    { originX: 0.6, originY: 0.22, length: 0.12, thickness: 0.025, dirX: 0.32, dirY: -0.94, speed: 0.0104, phase: 4.6, intensity: 0.72 },
    { originX: 0.69, originY: 0.26, length: 0.14, thickness: 0.028, dirX: 0.62, dirY: -0.78, speed: 0.0096, phase: 0.4, intensity: 0.78 },
    // Lower vertical black sword blade roaring flames shooting upward
    { originX: 0.495, originY: 0.99, length: 0.31, thickness: 0.052, dirX: -0.04, dirY: -1, speed: 0.0095, phase: 0.3, intensity: 1.0 },
    { originX: 0.512, originY: 0.97, length: 0.27, thickness: 0.042, dirX: 0.06, dirY: -1, speed: 0.0112, phase: 2.0, intensity: 0.95 },
    { originX: 0.478, originY: 0.92, length: 0.22, thickness: 0.036, dirX: -0.1, dirY: -0.99, speed: 0.0106, phase: 3.6, intensity: 0.88 },
    { originX: 0.525, originY: 0.88, length: 0.2, thickness: 0.034, dirX: 0.12, dirY: -0.99, speed: 0.0118, phase: 5.0, intensity: 0.85 },
    { originX: 0.49, originY: 0.78, length: 0.15, thickness: 0.03, dirX: -0.08, dirY: -0.99, speed: 0.0126, phase: 1.1, intensity: 0.82 },
  ],
};

export const AnimeBackground: React.FC<AnimeBackgroundProps> = ({ enabled, isDarkMode }) => {
  const [isLandscape, setIsLandscape] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth / Math.max(1, window.innerHeight) >= 1.05 : true
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const parallaxRef = useRef<HTMLDivElement | null>(null);
  const ambientCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Switch between ultra-HD 16:9 widescreen and 3:4 portrait artwork based on viewport shape
  useEffect(() => {
    const updateOrientation = () => {
      const next = window.innerWidth / Math.max(1, window.innerHeight) >= 1.05;
      setIsLandscape((prev) => (prev === next ? prev : next));
    };
    updateOrientation();
    window.addEventListener('resize', updateOrientation);
    return () => window.removeEventListener('resize', updateOrientation);
  }, []);

  // Subtle parallax tracking on desktop pointer move (compositor-only transform)
  useEffect(() => {
    if (!enabled) return;
    const handleMove = (e: MouseEvent) => {
      if (!parallaxRef.current) return;
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      parallaxRef.current.style.transform = `translate3d(${(-nx * 14).toFixed(1)}px, ${(-ny * 10).toFixed(1)}px, 0)`;
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, [enabled]);

  // Fullscreen crisp cover layout + HiDPI animated flames & eyes synced to active HD artwork
  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    const ambientCanvas = ambientCanvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !ambientCanvas || !stage) return;

    const ctx = canvas.getContext('2d');
    const actx = ambientCanvas.getContext('2d');
    if (!ctx || !actx) return;

    const preset = isLandscape ? LANDSCAPE_PRESET : PORTRAIT_PRESET;
    const imgRatio = preset.imgW / preset.imgH;

    let rafId = 0;
    let width = preset.imgW;
    let height = preset.imgH;
    let refSize = Math.min(width, height);
    let ambW = window.innerWidth;
    let ambH = window.innerHeight;

    const layoutFullscreenStage = () => {
      ambW = Math.max(1, window.innerWidth);
      ambH = Math.max(1, window.innerHeight);
      const vpRatio = ambW / ambH;
      const bleed = 1.04;

      if (vpRatio > imgRatio) {
        width = Math.ceil(ambW * bleed);
        height = Math.ceil(width / imgRatio);
        const targetEyeY = ambH * 0.44;
        const desiredTop = targetEyeY - height * preset.beamY;
        const minTop = ambH - height;
        const top = Math.max(minTop, Math.min(0, desiredTop));
        const left = Math.round((ambW - width) / 2);

        stage.style.width = `${width}px`;
        stage.style.height = `${height}px`;
        stage.style.left = `${left}px`;
        stage.style.top = `${Math.round(top)}px`;
      } else {
        height = Math.ceil(ambH * bleed);
        width = Math.ceil(height * imgRatio);
        const left = Math.round((ambW - width) / 2);
        const top = Math.round((ambH - height) / 2);

        stage.style.width = `${width}px`;
        stage.style.height = `${height}px`;
        stage.style.left = `${left}px`;
        stage.style.top = `${top}px`;
      }

      refSize = Math.min(width, height);

      // HiDPI sharpness capped safely for smooth 60 FPS even on 4K/Retina displays
      const rawDpr = window.devicePixelRatio || 1;
      const dpr = ambW > 2000 ? Math.min(rawDpr, 2) : Math.min(rawDpr, 2.5);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ambientCanvas.width = Math.round(ambW * dpr);
      ambientCanvas.height = Math.round(ambH * dpr);
      actx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    layoutFullscreenStage();
    window.addEventListener('resize', layoutFullscreenStage);

    const particles: FlameParticle[] = [];
    const ambientEmbers: FlameParticle[] = [];

    const spawnStageParticle = (kind: FlameParticle['kind']): FlameParticle => {
      const seed = Math.random() * Math.PI * 2;
      if (kind === 'eye_flame') {
        return {
          x: width * (preset.eyeSpawn.x0 + Math.random() * preset.eyeSpawn.xSpan),
          y: height * (preset.eyeSpawn.y0 + Math.random() * preset.eyeSpawn.ySpan),
          vx: refSize * (0.0044 + Math.random() * 0.0068),
          vy: -refSize * (0.001 + Math.random() * 0.0028),
          size: refSize * (0.011 + Math.random() * 0.022),
          length: refSize * (0.045 + Math.random() * 0.072),
          life: 0,
          maxLife: 24 + Math.random() * 28,
          kind,
          hueShift: Math.random(),
          seed,
        };
      }
      if (kind === 'left_flame') {
        return {
          x: width * (preset.leftSpawn.x0 + Math.random() * preset.leftSpawn.xSpan),
          y: height * (preset.leftSpawn.y0 + Math.random() * preset.leftSpawn.ySpan),
          vx: -refSize * (0.0018 + Math.random() * 0.003),
          vy: -refSize * (0.0022 + Math.random() * 0.0034),
          size: refSize * (0.009 + Math.random() * 0.016),
          length: refSize * (0.03 + Math.random() * 0.046),
          life: 0,
          maxLife: 26 + Math.random() * 28,
          kind,
          hueShift: Math.random(),
          seed,
        };
      }
      if (kind === 'crown_flame') {
        return {
          x: width * (preset.crownSpawn.x0 + Math.random() * preset.crownSpawn.xSpan),
          y: height * (preset.crownSpawn.y0 + Math.random() * preset.crownSpawn.ySpan),
          vx: (Math.random() - 0.5) * refSize * 0.0022,
          vy: -refSize * (0.0022 + Math.random() * 0.0036),
          size: refSize * (0.008 + Math.random() * 0.014),
          length: refSize * (0.026 + Math.random() * 0.042),
          life: 0,
          maxLife: 22 + Math.random() * 24,
          kind,
          hueShift: Math.random(),
          seed,
        };
      }
      if (kind === 'sword_flame') {
        return {
          x: width * (preset.swordSpawn.x0 + Math.random() * preset.swordSpawn.xSpan),
          y: height * (preset.swordSpawn.y0 + Math.random() * preset.swordSpawn.ySpan),
          vx: (Math.random() - 0.5) * refSize * 0.0018,
          vy: -refSize * (0.0044 + Math.random() * 0.006),
          size: refSize * (0.01 + Math.random() * 0.02),
          length: refSize * (0.038 + Math.random() * 0.064),
          life: 0,
          maxLife: 24 + Math.random() * 28,
          kind,
          hueShift: Math.random(),
          seed,
        };
      }
      const angle = Math.random() * Math.PI * 2;
      const rx = preset.vortex.rxMin + Math.random() * preset.vortex.rxSpan;
      return {
        x: width * preset.vortex.cx,
        y: height * preset.vortex.cy,
        vx: 0,
        vy: 0,
        size: Math.max(1.8, refSize * (0.003 + Math.random() * 0.0045)),
        length: 0,
        life: 0,
        maxLife: 40 + Math.random() * 52,
        kind: 'vortex_spark',
        angle,
        radiusX: rx,
        radiusY: rx * preset.vortex.ryRatio,
        angularSpeed: 0.018 + Math.random() * 0.024,
        hueShift: Math.random(),
        seed,
      };
    };

    const spawnAmbientEmber = (randomY = false): FlameParticle => ({
      x: Math.random() * ambW,
      y: randomY ? Math.random() * ambH : ambH + 16,
      vx: (Math.random() - 0.5) * 1.4,
      vy: -(1.2 + Math.random() * 2.8),
      size: 1.6 + Math.random() * 3.2,
      length: 10 + Math.random() * 22,
      life: 0,
      maxLife: 100 + Math.random() * 120,
      kind: 'ambient_ember',
      hueShift: Math.random(),
      seed: Math.random() * Math.PI * 2,
    });

    for (let i = 0; i < 48; i++) {
      const p = spawnStageParticle('eye_flame');
      p.life = Math.random() * p.maxLife;
      particles.push(p);
    }
    for (let i = 0; i < 24; i++) {
      const p = spawnStageParticle('left_flame');
      p.life = Math.random() * p.maxLife;
      particles.push(p);
    }
    for (let i = 0; i < 20; i++) {
      const p = spawnStageParticle('crown_flame');
      p.life = Math.random() * p.maxLife;
      particles.push(p);
    }
    for (let i = 0; i < 40; i++) {
      const p = spawnStageParticle('sword_flame');
      p.life = Math.random() * p.maxLife;
      particles.push(p);
    }
    for (let i = 0; i < 36; i++) {
      const p = spawnStageParticle('vortex_spark');
      p.life = Math.random() * p.maxLife;
      particles.push(p);
    }
    for (let i = 0; i < 58; i++) {
      const e = spawnAmbientEmber(true);
      e.life = Math.random() * e.maxLife;
      ambientEmbers.push(e);
    }

    const drawFlameRibbon = (r: FlameRibbon, time: number) => {
      const normLen = Math.hypot(r.dirX, r.dirY) || 1;
      const dx = r.dirX / normLen;
      const dy = r.dirY / normLen;
      const nx = -dy;
      const ny = dx;

      const ox = r.originX * width;
      const oy = r.originY * height;
      const baseLen = r.length * refSize * (0.86 + Math.sin(time * r.speed * 1.15 + r.phase) * 0.24);
      const baseThick = r.thickness * refSize * (0.82 + Math.cos(time * r.speed * 1.6 + r.phase * 1.3) * 0.22);

      const wave1 = Math.sin(time * r.speed + r.phase) * baseThick * 1.15;
      const wave2 = Math.cos(time * r.speed * 1.45 + r.phase * 0.9) * baseThick * 1.45;
      const waveTip = Math.sin(time * r.speed * 1.9 + r.phase * 1.7) * baseThick * 2.1;

      const mx1 = ox + dx * baseLen * 0.38 + nx * wave1;
      const my1 = oy + dy * baseLen * 0.38 + ny * wave1;
      const mx2 = ox + dx * baseLen * 0.72 + nx * wave2;
      const my2 = oy + dy * baseLen * 0.72 + ny * wave2;
      const tx = ox + dx * baseLen + nx * waveTip;
      const ty = oy + dy * baseLen + ny * waveTip;

      const grad = ctx.createLinearGradient(ox, oy, tx, ty);
      grad.addColorStop(0, `rgba(255, 225, 145, ${0.68 * r.intensity})`);
      grad.addColorStop(0.24, `rgba(255, 78, 22, ${0.8 * r.intensity})`);
      grad.addColorStop(0.58, `rgba(235, 12, 26, ${0.52 * r.intensity})`);
      grad.addColorStop(1, 'rgba(140, 0, 12, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(ox + nx * baseThick, oy + ny * baseThick);
      ctx.quadraticCurveTo(mx1 + nx * baseThick * 0.72, my1 + ny * baseThick * 0.72, tx, ty);
      ctx.quadraticCurveTo(mx2 - nx * baseThick * 0.56, my2 - ny * baseThick * 0.56, ox - nx * baseThick, oy - ny * baseThick);
      ctx.closePath();
      ctx.fill();

      const innerLen = baseLen * 0.62;
      const itx = ox + dx * innerLen + nx * wave1 * 0.7;
      const ity = oy + dy * innerLen + ny * wave1 * 0.7;
      const imx = ox + dx * innerLen * 0.45 + nx * (wave2 * 0.42);
      const imy = oy + dy * innerLen * 0.45 + ny * (wave2 * 0.42);
      const innerThick = baseThick * 0.42;

      const coreGrad = ctx.createLinearGradient(ox, oy, itx, ity);
      coreGrad.addColorStop(0, `rgba(255, 248, 215, ${0.76 * r.intensity})`);
      coreGrad.addColorStop(0.45, `rgba(255, 130, 38, ${0.62 * r.intensity})`);
      coreGrad.addColorStop(1, 'rgba(255, 30, 20, 0)');

      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.moveTo(ox + nx * innerThick, oy + ny * innerThick);
      ctx.quadraticCurveTo(imx + nx * innerThick * 0.7, imy + ny * innerThick * 0.7, itx, ity);
      ctx.quadraticCurveTo(imx - nx * innerThick * 0.5, imy - ny * innerThick * 0.5, ox - nx * innerThick, oy - ny * innerThick);
      ctx.closePath();
      ctx.fill();
    };

    const drawStageGlow = (time: number) => {
      const flicker = 0.8 + Math.sin(time * 0.015) * 0.14 + Math.sin(time * 0.031) * 0.08;
      const glintCycle = Math.pow(Math.max(0, Math.sin(time * 0.0018)), 10);
      const eyeShiftX = Math.sin(time * 0.0016) * refSize * 0.005;
      const eyeShiftY = Math.cos(time * 0.0022) * refSize * 0.0025;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < preset.ribbons.length; i++) {
        drawFlameRibbon(preset.ribbons[i], time);
      }

      // Left eye crimson glint & alive gaze drift
      const lx = width * preset.leftEye.x + eyeShiftX;
      const ly = height * preset.leftEye.y + eyeShiftY;
      const leftOuterR = refSize * (0.048 + glintCycle * 0.02);
      const leftEyeGrad = ctx.createRadialGradient(lx, ly, 0, lx, ly, leftOuterR);
      leftEyeGrad.addColorStop(0, `rgba(255, 245, 240, ${Math.min(1, 0.88 * flicker + glintCycle * 0.3)})`);
      leftEyeGrad.addColorStop(0.2, `rgba(255, 40, 56, ${0.86 * flicker})`);
      leftEyeGrad.addColorStop(0.55, `rgba(215, 0, 22, ${0.36 * flicker})`);
      leftEyeGrad.addColorStop(1, 'rgba(180, 0, 0, 0)');
      ctx.fillStyle = leftEyeGrad;
      ctx.beginPath();
      ctx.arc(lx, ly, leftOuterR, 0, Math.PI * 2);
      ctx.fill();

      if (glintCycle > 0.04) {
        const arm = refSize * (0.042 + glintCycle * 0.062);
        ctx.strokeStyle = `rgba(255, 235, 225, ${glintCycle * 0.92})`;
        ctx.lineWidth = Math.max(1.8, refSize * 0.0028);
        ctx.beginPath();
        ctx.moveTo(lx - arm, ly);
        ctx.lineTo(lx + arm, ly);
        ctx.moveTo(lx, ly - arm * 0.45);
        ctx.lineTo(lx, ly + arm * 0.45);
        ctx.stroke();
      }

      // Right eye roaring fiery core
      const rx = width * preset.rightEye.x + Math.sin(time * 0.019) * refSize * 0.006;
      const ry = height * preset.rightEye.y + Math.cos(time * 0.023) * refSize * 0.005;
      const rightR = refSize * (0.08 + Math.sin(time * 0.014) * 0.013);
      const rightEyeGrad = ctx.createRadialGradient(rx, ry, 0, rx, ry, rightR);
      rightEyeGrad.addColorStop(0, `rgba(255, 248, 210, ${0.88 * flicker})`);
      rightEyeGrad.addColorStop(0.22, `rgba(255, 92, 26, ${0.9 * flicker})`);
      rightEyeGrad.addColorStop(0.54, `rgba(235, 8, 22, ${0.44 * flicker})`);
      rightEyeGrad.addColorStop(1, 'rgba(160, 0, 0, 0)');
      ctx.fillStyle = rightEyeGrad;
      ctx.beginPath();
      ctx.arc(rx, ry, rightR, 0, Math.PI * 2);
      ctx.fill();

      // Sweeping horizontal eye energy beam flare
      const beamY = height * preset.beamY;
      const beamPulse = 0.78 + Math.sin(time * 0.008) * 0.22;
      const streakPos = (time * 0.00072) % 1;
      const beamGrad = ctx.createLinearGradient(0, beamY, width, beamY);
      beamGrad.addColorStop(0, 'rgba(255, 16, 24, 0)');
      beamGrad.addColorStop(Math.max(0.01, streakPos - 0.14), `rgba(255, 36, 28, ${0.4 * beamPulse})`);
      beamGrad.addColorStop(Math.min(0.99, Math.max(0.02, streakPos)), `rgba(255, 238, 215, ${0.95 * beamPulse})`);
      beamGrad.addColorStop(Math.min(0.99, streakPos + 0.14), `rgba(255, 24, 34, ${0.46 * beamPulse})`);
      beamGrad.addColorStop(1, 'rgba(255, 16, 24, 0)');
      ctx.fillStyle = beamGrad;
      const coreBeamH = Math.max(3, refSize * 0.0045);
      ctx.fillRect(0, beamY - coreBeamH / 2, width, coreBeamH);

      const wideBeamGrad = ctx.createLinearGradient(0, beamY, width, beamY);
      wideBeamGrad.addColorStop(0, 'rgba(220, 0, 15, 0)');
      wideBeamGrad.addColorStop(0.5, `rgba(255, 34, 24, ${0.28 * beamPulse})`);
      wideBeamGrad.addColorStop(1, 'rgba(220, 0, 15, 0)');
      ctx.fillStyle = wideBeamGrad;
      const wideBeamH = Math.max(20, refSize * 0.032);
      ctx.fillRect(0, beamY - wideBeamH / 2, width, wideBeamH);

      // Left-side lens flare star glint
      const sx = width * preset.leftStarX;
      const sy = beamY;
      const starR = refSize * (0.044 + Math.sin(time * 0.011) * 0.014);
      const starGrad = ctx.createRadialGradient(sx, sy, 0, sx, sy, starR);
      starGrad.addColorStop(0, `rgba(255, 235, 220, ${0.88 * beamPulse})`);
      starGrad.addColorStop(0.32, `rgba(255, 34, 30, ${0.5 * beamPulse})`);
      starGrad.addColorStop(1, 'rgba(255, 0, 0, 0)');
      ctx.fillStyle = starGrad;
      ctx.beginPath();
      ctx.arc(sx, sy, starR, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const drawFlameStreak = (
      targetCtx: CanvasRenderingContext2D,
      x: number,
      y: number,
      vx: number,
      vy: number,
      size: number,
      len: number,
      alpha: number,
      hueShift: number
    ) => {
      const speed = Math.hypot(vx, vy) || 1;
      const dx = vx / speed;
      const dy = vy / speed;
      const nx = -dy;
      const ny = dx;

      const tailX = x - dx * len;
      const tailY = y - dy * len;

      const grad = targetCtx.createLinearGradient(x, y, tailX, tailY);
      if (hueShift > 0.45) {
        grad.addColorStop(0, `rgba(255, 240, 185, ${alpha})`);
        grad.addColorStop(0.32, `rgba(255, 88, 22, ${alpha * 0.92})`);
        grad.addColorStop(0.7, `rgba(220, 12, 24, ${alpha * 0.55})`);
        grad.addColorStop(1, 'rgba(130, 0, 10, 0)');
      } else {
        grad.addColorStop(0, `rgba(255, 195, 115, ${alpha})`);
        grad.addColorStop(0.4, `rgba(255, 38, 24, ${alpha * 0.85})`);
        grad.addColorStop(1, 'rgba(140, 0, 10, 0)');
      }

      targetCtx.fillStyle = grad;
      targetCtx.beginPath();
      targetCtx.moveTo(x + nx * size * 0.5, y + ny * size * 0.5);
      targetCtx.quadraticCurveTo(x - dx * len * 0.35 + nx * size, y - dy * len * 0.35 + ny * size, tailX, tailY);
      targetCtx.quadraticCurveTo(x - dx * len * 0.35 - nx * size, y - dy * len * 0.35 - ny * size, x - nx * size * 0.5, y - ny * size * 0.5);
      targetCtx.closePath();
      targetCtx.fill();
    };

    const drawSparkDot = (
      targetCtx: CanvasRenderingContext2D,
      x: number,
      y: number,
      radius: number,
      alpha: number,
      hueShift: number
    ) => {
      const grad = targetCtx.createRadialGradient(x, y, 0, x, y, radius);
      if (hueShift > 0.4) {
        grad.addColorStop(0, `rgba(255, 245, 200, ${alpha})`);
        grad.addColorStop(0.38, `rgba(255, 76, 22, ${alpha * 0.88})`);
        grad.addColorStop(1, 'rgba(180, 0, 10, 0)');
      } else {
        grad.addColorStop(0, `rgba(255, 120, 48, ${alpha})`);
        grad.addColorStop(0.5, `rgba(235, 18, 22, ${alpha * 0.72})`);
        grad.addColorStop(1, 'rgba(130, 0, 0, 0)');
      }
      targetCtx.fillStyle = grad;
      targetCtx.beginPath();
      targetCtx.arc(x, y, radius, 0, Math.PI * 2);
      targetCtx.fill();
    };

    let lastTime = performance.now();
    const tick = (now: number) => {
      if (document.hidden) {
        lastTime = now;
        rafId = requestAnimationFrame(tick);
        return;
      }

      const dt = Math.min((now - lastTime) / 16.67, 2.2);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);
      drawStageGlow(now);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.life += dt;

        if (p.kind === 'vortex_spark') {
          p.angle = (p.angle || 0) + (p.angularSpeed || 0.02) * dt;
          const rx = p.radiusX || 0.3;
          const ry = p.radiusY || 0.42;
          p.x = width * preset.vortex.cx + Math.cos(p.angle) * width * rx;
          p.y = height * preset.vortex.cy + Math.sin(p.angle) * height * ry;
          const progress = p.life / p.maxLife;
          const alpha = Math.sin(progress * Math.PI) * 0.98;
          drawSparkDot(ctx, p.x, p.y, p.size * 3.0, alpha, p.hueShift);
        } else if (p.kind === 'eye_flame') {
          const waveY = Math.sin(now * 0.016 + p.seed) * refSize * 0.0022;
          p.x += p.vx * dt;
          p.y += (p.vy + waveY) * dt;
          const progress = p.life / p.maxLife;
          const alpha = (1 - progress) * 0.85;
          drawFlameStreak(ctx, p.x, p.y, p.vx, p.vy + waveY, p.size * (1 - progress * 0.5), p.length * (1 - progress * 0.35), alpha, p.hueShift);
        } else if (p.kind === 'left_flame' || p.kind === 'crown_flame') {
          const waveX = Math.cos(now * 0.014 + p.seed) * refSize * 0.0014;
          p.x += (p.vx + waveX) * dt;
          p.y += p.vy * dt;
          const progress = p.life / p.maxLife;
          const alpha = (1 - progress) * 0.76;
          drawFlameStreak(ctx, p.x, p.y, p.vx + waveX, p.vy, p.size * (1 - progress * 0.45), p.length * (1 - progress * 0.35), alpha, p.hueShift);
        } else if (p.kind === 'sword_flame') {
          const waveX = Math.sin(now * 0.018 + p.seed) * refSize * 0.0018;
          p.x += (p.vx + waveX) * dt;
          p.y += p.vy * dt;
          const progress = p.life / p.maxLife;
          const alpha = (1 - progress) * 0.84;
          drawFlameStreak(ctx, p.x, p.y, p.vx + waveX, p.vy, p.size * (1 - progress * 0.45), p.length * (1 - progress * 0.3), alpha, p.hueShift);
        }

        if (p.life >= p.maxLife) {
          particles[i] = spawnStageParticle(p.kind);
        }
      }
      ctx.restore();

      actx.clearRect(0, 0, ambW, ambH);
      actx.save();
      actx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < ambientEmbers.length; i++) {
        const e = ambientEmbers[i];
        e.life += dt;
        const driftX = Math.sin(now * 0.003 + e.seed) * 0.85;
        e.x += (e.vx + driftX) * dt;
        e.y += e.vy * dt;

        const progress = e.life / e.maxLife;
        const alpha = Math.sin(progress * Math.PI) * 0.82;
        drawFlameStreak(actx, e.x, e.y, e.vx + driftX, e.vy, e.size * 0.9, e.length, alpha, e.hueShift);
        drawSparkDot(actx, e.x, e.y, e.size * 2.1, alpha * 0.85, e.hueShift);

        if (e.life >= e.maxLife || e.y < -30) {
          ambientEmbers[i] = spawnAmbientEmber(false);
        }
      }
      actx.restore();

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', layoutFullscreenStage);
    };
  }, [enabled, isLandscape]);

  if (!enabled) return null;

  const activeSrc = isLandscape ? LANDSCAPE_PRESET.src : PORTRAIT_PRESET.src;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none bg-[#030305]"
    >
      {/* Parallax container wrapping full-bleed ultra-HD artwork + pixel-locked HiDPI animation canvas */}
      <div
        ref={parallaxRef}
        className="absolute inset-0 transition-transform duration-150 ease-out will-change-transform"
      >
        <div ref={stageRef} className="absolute">
          {/* Ultra-HD remastered anime artwork (16:9 widescreen on PC, 3:4 portrait on Mobile) */}
          <img
            src={activeSrc}
            alt=""
            decoding="async"
            className="w-full h-full object-cover object-center anime-character-breathe"
            draggable={false}
          />

          {/* Circular spinning crimson vortex energy ring centered on the artwork */}
          <div className="absolute h-[96%] aspect-square left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full anime-vortex-swirl mix-blend-screen opacity-65" />

          {/* HiDPI animated left/right eyes, roaring tapered flames, sword fire & horizontal lens flare */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full"
          />
        </div>
      </div>

      {/* Full-viewport floating fire embers */}
      <canvas
        ref={ambientCanvasRef}
        className="absolute inset-0 w-full h-full"
      />

      {/* Subtle top/bottom gradient scrim only so the crisp HD artwork shines cleanly */}
      <div
        className={`absolute inset-0 transition-colors duration-300 ${
          isDarkMode
            ? 'bg-gradient-to-b from-black/44 via-transparent to-black/68'
            : 'bg-gradient-to-b from-white/28 via-transparent to-black/42'
        }`}
      />
    </div>
  );
};
