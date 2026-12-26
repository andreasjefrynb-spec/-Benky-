import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ARTWORK_ANCHORS,
  AnimeThemePalette,
  FlameRibbon,
  getAnimeThemeById,
} from '../data/animeThemes';

interface AnimeBackgroundProps {
  enabled: boolean;
  isDarkMode: boolean;
  themeId?: string;
}

interface StageParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  length: number;
  life: number;
  maxLife: number;
  kind: 'eye_flame' | 'left_flame' | 'crown_flame' | 'weapon_flame' | 'vortex_spark';
  angle?: number;
  radiusX?: number;
  radiusY?: number;
  angularSpeed?: number;
  hueShift: number;
  seed: number;
}

interface AmbientParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  length: number;
  life: number;
  maxLife: number;
  hueShift: number;
  seed: number;
  rot: number;
  rotSpeed: number;
}

const rgba = (rgb: string, alpha: number) => `rgba(${rgb}, ${Math.max(0, Math.min(1, alpha))})`;

export const AnimeBackground: React.FC<AnimeBackgroundProps> = ({
  enabled,
  isDarkMode,
  themeId,
}) => {
  const theme = useMemo(() => getAnimeThemeById(themeId), [themeId]);

  const [isLandscape, setIsLandscape] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth / Math.max(1, window.innerHeight) >= 1.05 : true
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const parallaxRef = useRef<HTMLDivElement | null>(null);
  const ambientCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const updateOrientation = () => {
      const next = window.innerWidth / Math.max(1, window.innerHeight) >= 1.05;
      setIsLandscape((prev) => (prev === next ? prev : next));
    };
    updateOrientation();
    window.addEventListener('resize', updateOrientation);
    return () => window.removeEventListener('resize', updateOrientation);
  }, []);

  // Subtle pointer parallax (compositor-only transform)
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

  // Select portrait artwork when available (Crimson Flame), otherwise smart-center 16:9 HD artwork
  const anchorSet = ARTWORK_ANCHORS[theme.artworkKey];
  const activePreset = !isLandscape && anchorSet.portrait ? anchorSet.portrait : anchorSet.landscape;

  // Fullscreen crisp cover layout + HiDPI animated energy effects matched to active anime theme
  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    const ambientCanvas = ambientCanvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !ambientCanvas || !stage) return;

    const ctx = canvas.getContext('2d');
    const actx = ambientCanvas.getContext('2d');
    if (!ctx || !actx) return;

    const preset = activePreset;
    const pal: AnimeThemePalette = theme.palette;
    const particleStyle = theme.particleStyle;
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
        const targetEyeY = ambH * 0.4;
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

      const rawDpr = window.devicePixelRatio || 1;
      const area = width * height;
      const maxDprByArea = area > 1_800_000 ? 1.75 : area > 1_100_000 ? 2 : 2.5;
      const dpr = Math.min(rawDpr, maxDprByArea);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const ambDpr = ambW > 2000 ? Math.min(rawDpr, 2) : Math.min(rawDpr, 2.5);
      ambientCanvas.width = Math.round(ambW * ambDpr);
      ambientCanvas.height = Math.round(ambH * ambDpr);
      actx.setTransform(ambDpr, 0, 0, ambDpr, 0, 0);
    };

    layoutFullscreenStage();
    window.addEventListener('resize', layoutFullscreenStage);

    const particles: StageParticle[] = [];
    const ambients: AmbientParticle[] = [];

    const spawnStageParticle = (kind: StageParticle['kind']): StageParticle => {
      const seed = Math.random() * Math.PI * 2;
      if (kind === 'eye_flame') {
        return {
          x: width * (preset.eyeSpawn.x0 + Math.random() * preset.eyeSpawn.xSpan),
          y: height * (preset.eyeSpawn.y0 + Math.random() * preset.eyeSpawn.ySpan),
          vx: refSize * (0.0044 + Math.random() * 0.0068),
          vy: -refSize * (0.001 + Math.random() * 0.0028),
          size: refSize * (0.01 + Math.random() * 0.02),
          length: refSize * (0.042 + Math.random() * 0.068),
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
          size: refSize * (0.009 + Math.random() * 0.015),
          length: refSize * (0.028 + Math.random() * 0.044),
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
          length: refSize * (0.024 + Math.random() * 0.04),
          life: 0,
          maxLife: 22 + Math.random() * 24,
          kind,
          hueShift: Math.random(),
          seed,
        };
      }
      if (kind === 'weapon_flame') {
        return {
          x: width * (preset.weaponSpawn.x0 + Math.random() * preset.weaponSpawn.xSpan),
          y: height * (preset.weaponSpawn.y0 + Math.random() * preset.weaponSpawn.ySpan),
          vx: (Math.random() - 0.5) * refSize * 0.0018,
          vy: -refSize * (0.0044 + Math.random() * 0.006),
          size: refSize * (0.01 + Math.random() * 0.018),
          length: refSize * (0.036 + Math.random() * 0.062),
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
        size: Math.max(1.8, refSize * (0.003 + Math.random() * 0.0044)),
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

    const spawnAmbient = (randomPos = false): AmbientParticle => {
      const seed = Math.random() * Math.PI * 2;
      const rot = Math.random() * Math.PI * 2;
      if (particleStyle === 'petals') {
        return {
          x: randomPos ? Math.random() * ambW : Math.random() * ambW * 1.15,
          y: randomPos ? Math.random() * ambH : -24,
          vx: -(0.7 + Math.random() * 1.4),
          vy: 1.1 + Math.random() * 1.8,
          size: 4.5 + Math.random() * 6.5,
          length: 10 + Math.random() * 12,
          life: 0,
          maxLife: 220 + Math.random() * 180,
          hueShift: Math.random(),
          seed,
          rot,
          rotSpeed: (Math.random() - 0.5) * 0.06,
        };
      }
      if (particleStyle === 'snow') {
        return {
          x: randomPos ? Math.random() * ambW : Math.random() * ambW,
          y: randomPos ? Math.random() * ambH : -20,
          vx: (Math.random() - 0.5) * 0.7,
          vy: 0.8 + Math.random() * 1.6,
          size: 2.0 + Math.random() * 4.2,
          length: 8 + Math.random() * 10,
          life: 0,
          maxLife: 240 + Math.random() * 200,
          hueShift: Math.random(),
          seed,
          rot,
          rotSpeed: (Math.random() - 0.5) * 0.03,
        };
      }
      if (particleStyle === 'leaves') {
        return {
          x: randomPos ? Math.random() * ambW : -28,
          y: randomPos ? Math.random() * ambH : Math.random() * ambH,
          vx: 2.2 + Math.random() * 3.0,
          vy: (Math.random() - 0.55) * 1.1,
          size: 3.8 + Math.random() * 5.2,
          length: 16 + Math.random() * 22,
          life: 0,
          maxLife: 160 + Math.random() * 140,
          hueShift: Math.random(),
          seed,
          rot,
          rotSpeed: (Math.random() - 0.5) * 0.07,
        };
      }
      if (particleStyle === 'lightning') {
        return {
          x: Math.random() * ambW,
          y: Math.random() * ambH,
          vx: (Math.random() - 0.5) * 3.2,
          vy: (Math.random() - 0.5) * 3.2,
          size: 1.8 + Math.random() * 3.0,
          length: 18 + Math.random() * 36,
          life: 0,
          maxLife: 24 + Math.random() * 36,
          hueShift: Math.random(),
          seed,
          rot,
          rotSpeed: 0,
        };
      }
      if (particleStyle === 'void') {
        return {
          x: Math.random() * ambW,
          y: randomPos ? Math.random() * ambH : ambH + 20,
          vx: (Math.random() - 0.5) * 0.9,
          vy: -(0.7 + Math.random() * 1.6),
          size: 2.2 + Math.random() * 4.8,
          length: 12 + Math.random() * 20,
          life: 0,
          maxLife: 160 + Math.random() * 160,
          hueShift: Math.random(),
          seed,
          rot,
          rotSpeed: (Math.random() - 0.5) * 0.02,
        };
      }
      // Default: 'embers'
      return {
        x: Math.random() * ambW,
        y: randomPos ? Math.random() * ambH : ambH + 16,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -(1.2 + Math.random() * 2.8),
        size: 1.6 + Math.random() * 3.2,
        length: 10 + Math.random() * 22,
        life: 0,
        maxLife: 100 + Math.random() * 120,
        hueShift: Math.random(),
        seed,
        rot: 0,
        rotSpeed: 0,
      };
    };

    for (let i = 0; i < 42; i++) {
      const p = spawnStageParticle('eye_flame');
      p.life = Math.random() * p.maxLife;
      particles.push(p);
    }
    for (let i = 0; i < 20; i++) {
      const p = spawnStageParticle('left_flame');
      p.life = Math.random() * p.maxLife;
      particles.push(p);
    }
    for (let i = 0; i < 16; i++) {
      const p = spawnStageParticle('crown_flame');
      p.life = Math.random() * p.maxLife;
      particles.push(p);
    }
    for (let i = 0; i < 36; i++) {
      const p = spawnStageParticle('weapon_flame');
      p.life = Math.random() * p.maxLife;
      particles.push(p);
    }
    for (let i = 0; i < 34; i++) {
      const p = spawnStageParticle('vortex_spark');
      p.life = Math.random() * p.maxLife;
      particles.push(p);
    }

    const ambientCount = particleStyle === 'lightning' ? 28 : 54;
    for (let i = 0; i < ambientCount; i++) {
      const e = spawnAmbient(true);
      e.life = Math.random() * e.maxLife;
      ambients.push(e);
    }

    const drawEnergyRibbon = (r: FlameRibbon, time: number) => {
      const normLen = Math.hypot(r.dirX, r.dirY) || 1;
      const dx = r.dirX / normLen;
      const dy = r.dirY / normLen;
      const nx = -dy;
      const ny = dx;

      const ox = r.originX * width;
      const oy = r.originY * height;
      const baseLen = r.length * refSize * (0.86 + Math.sin(time * r.speed * 1.15 + r.phase) * 0.24);
      const baseThick = r.thickness * refSize * (0.82 + Math.cos(time * r.speed * 1.6 + r.phase * 1.3) * 0.22);

      if (particleStyle === 'lightning') {
        // Jagged crackling plasma bolts radiating from eyes & blade
        const segs = 7;
        const pts: { x: number; y: number }[] = [{ x: ox, y: oy }];
        for (let s = 1; s <= segs; s++) {
          const t = s / segs;
          const jitter =
            s === segs
              ? 0
              : Math.sin(time * 0.045 + r.phase * 3.1 + s * 4.7) * baseThick * 1.9 +
                Math.cos(time * 0.072 + s * 2.3 + r.phase) * baseThick * 0.9;
          pts.push({
            x: ox + dx * baseLen * t + nx * jitter,
            y: oy + dy * baseLen * t + ny * jitter,
          });
        }

        const flicker = 0.45 + 0.55 * Math.pow(Math.abs(Math.sin(time * 0.025 + r.phase * 2.2)), 1.5);
        ctx.strokeStyle = rgba(pal.primary, 0.58 * r.intensity * flicker);
        ctx.lineWidth = Math.max(3.5, baseThick * 0.52);
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let s = 1; s < pts.length; s++) ctx.lineTo(pts[s].x, pts[s].y);
        ctx.stroke();

        ctx.strokeStyle = rgba(pal.core, 0.88 * r.intensity * flicker);
        ctx.lineWidth = Math.max(1.2, baseThick * 0.16);
        ctx.stroke();
        return;
      }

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
      grad.addColorStop(0, rgba(pal.core, 0.66 * r.intensity));
      grad.addColorStop(0.24, rgba(pal.primary, 0.78 * r.intensity));
      grad.addColorStop(0.58, rgba(pal.secondary, 0.5 * r.intensity));
      grad.addColorStop(1, rgba(pal.dark, 0));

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
      coreGrad.addColorStop(0, rgba(pal.core, 0.76 * r.intensity));
      coreGrad.addColorStop(0.45, rgba(pal.primary, 0.6 * r.intensity));
      coreGrad.addColorStop(1, rgba(pal.secondary, 0));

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
      const eyeShiftX = Math.sin(time * 0.0016) * refSize * 0.004;
      const eyeShiftY = Math.cos(time * 0.0022) * refSize * 0.002;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < preset.ribbons.length; i++) {
        drawEnergyRibbon(preset.ribbons[i], time);
      }

      // Left eye glow & alive glint star
      const lx = width * preset.leftEye.x + eyeShiftX;
      const ly = height * preset.leftEye.y + eyeShiftY;
      const leftOuterR = refSize * (0.044 + glintCycle * 0.018);
      const leftEyeGrad = ctx.createRadialGradient(lx, ly, 0, lx, ly, leftOuterR);
      leftEyeGrad.addColorStop(0, rgba(pal.core, Math.min(1, 0.86 * flicker + glintCycle * 0.28)));
      leftEyeGrad.addColorStop(0.22, rgba(pal.primary, 0.84 * flicker));
      leftEyeGrad.addColorStop(0.55, rgba(pal.secondary, 0.36 * flicker));
      leftEyeGrad.addColorStop(1, rgba(pal.dark, 0));
      ctx.fillStyle = leftEyeGrad;
      ctx.beginPath();
      ctx.arc(lx, ly, leftOuterR, 0, Math.PI * 2);
      ctx.fill();

      if (glintCycle > 0.04) {
        const arm = refSize * (0.04 + glintCycle * 0.06);
        ctx.strokeStyle = rgba(pal.core, glintCycle * 0.9);
        ctx.lineWidth = Math.max(1.8, refSize * 0.0026);
        ctx.beginPath();
        ctx.moveTo(lx - arm, ly);
        ctx.lineTo(lx + arm, ly);
        ctx.moveTo(lx, ly - arm * 0.45);
        ctx.lineTo(lx, ly + arm * 0.45);
        ctx.stroke();
      }

      // Right eye radiant core
      const rx = width * preset.rightEye.x + Math.sin(time * 0.019) * refSize * 0.0045;
      const ry = height * preset.rightEye.y + Math.cos(time * 0.023) * refSize * 0.0035;
      const rightR = refSize * (0.068 + Math.sin(time * 0.014) * 0.012);
      const rightEyeGrad = ctx.createRadialGradient(rx, ry, 0, rx, ry, rightR);
      rightEyeGrad.addColorStop(0, rgba(pal.core, 0.88 * flicker));
      rightEyeGrad.addColorStop(0.22, rgba(pal.primary, 0.86 * flicker));
      rightEyeGrad.addColorStop(0.55, rgba(pal.secondary, 0.42 * flicker));
      rightEyeGrad.addColorStop(1, rgba(pal.dark, 0));
      ctx.fillStyle = rightEyeGrad;
      ctx.beginPath();
      ctx.arc(rx, ry, rightR, 0, Math.PI * 2);
      ctx.fill();

      // Sweeping horizontal energy beam flare across eyes
      const beamY = height * preset.beamY;
      const beamPulse = 0.72 + Math.sin(time * 0.008) * 0.24;
      const streakPos = (time * 0.00072) % 1;
      const beamGrad = ctx.createLinearGradient(0, beamY, width, beamY);
      beamGrad.addColorStop(0, rgba(pal.beam, 0));
      beamGrad.addColorStop(Math.max(0.01, streakPos - 0.14), rgba(pal.primary, 0.36 * beamPulse));
      beamGrad.addColorStop(Math.min(0.99, Math.max(0.02, streakPos)), rgba(pal.core, 0.9 * beamPulse));
      beamGrad.addColorStop(Math.min(0.99, streakPos + 0.14), rgba(pal.beam, 0.42 * beamPulse));
      beamGrad.addColorStop(1, rgba(pal.beam, 0));
      ctx.fillStyle = beamGrad;
      const coreBeamH = Math.max(2.5, refSize * 0.004);
      ctx.fillRect(0, beamY - coreBeamH / 2, width, coreBeamH);

      const wideBeamGrad = ctx.createLinearGradient(0, beamY, width, beamY);
      wideBeamGrad.addColorStop(0, rgba(pal.secondary, 0));
      wideBeamGrad.addColorStop(0.5, rgba(pal.beam, 0.22 * beamPulse));
      wideBeamGrad.addColorStop(1, rgba(pal.secondary, 0));
      ctx.fillStyle = wideBeamGrad;
      const wideBeamH = Math.max(18, refSize * 0.028);
      ctx.fillRect(0, beamY - wideBeamH / 2, width, wideBeamH);

      // Left-side lens flare star glint
      const sx = width * preset.leftStarX;
      const sy = beamY;
      const starR = refSize * (0.04 + Math.sin(time * 0.011) * 0.012);
      const starGrad = ctx.createRadialGradient(sx, sy, 0, sx, sy, starR);
      starGrad.addColorStop(0, rgba(pal.core, 0.84 * beamPulse));
      starGrad.addColorStop(0.32, rgba(pal.primary, 0.46 * beamPulse));
      starGrad.addColorStop(1, rgba(pal.dark, 0));
      ctx.fillStyle = starGrad;
      ctx.beginPath();
      ctx.arc(sx, sy, starR, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const drawEnergyStreak = (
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
        grad.addColorStop(0, rgba(pal.core, alpha));
        grad.addColorStop(0.32, rgba(pal.primary, alpha * 0.92));
        grad.addColorStop(0.7, rgba(pal.secondary, alpha * 0.55));
        grad.addColorStop(1, rgba(pal.dark, 0));
      } else {
        grad.addColorStop(0, rgba(pal.core, alpha * 0.9));
        grad.addColorStop(0.42, rgba(pal.beam, alpha * 0.82));
        grad.addColorStop(1, rgba(pal.dark, 0));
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
        grad.addColorStop(0, rgba(pal.core, alpha));
        grad.addColorStop(0.38, rgba(pal.primary, alpha * 0.88));
        grad.addColorStop(1, rgba(pal.dark, 0));
      } else {
        grad.addColorStop(0, rgba(pal.primary, alpha));
        grad.addColorStop(0.5, rgba(pal.secondary, alpha * 0.72));
        grad.addColorStop(1, rgba(pal.dark, 0));
      }
      targetCtx.fillStyle = grad;
      targetCtx.beginPath();
      targetCtx.arc(x, y, radius, 0, Math.PI * 2);
      targetCtx.fill();
    };

    const drawPetal = (targetCtx: CanvasRenderingContext2D, p: AmbientParticle, alpha: number) => {
      targetCtx.save();
      targetCtx.translate(p.x, p.y);
      targetCtx.rotate(p.rot);
      const scaleX = 0.6 + 0.4 * Math.sin(p.rot * 1.4 + p.seed);
      targetCtx.scale(scaleX, 1);

      const grad = targetCtx.createLinearGradient(0, -p.size, 0, p.size);
      grad.addColorStop(0, rgba(pal.core, alpha * 0.95));
      grad.addColorStop(0.5, rgba(pal.primary, alpha * 0.88));
      grad.addColorStop(1, rgba(pal.secondary, alpha * 0.55));
      targetCtx.fillStyle = grad;

      targetCtx.beginPath();
      targetCtx.moveTo(0, -p.size);
      targetCtx.bezierCurveTo(p.size * 0.95, -p.size * 0.35, p.size * 0.7, p.size * 0.95, 0, p.size * 1.15);
      targetCtx.bezierCurveTo(-p.size * 0.7, p.size * 0.95, -p.size * 0.95, -p.size * 0.35, 0, -p.size);
      targetCtx.fill();
      targetCtx.restore();
    };

    const drawLeaf = (targetCtx: CanvasRenderingContext2D, p: AmbientParticle, alpha: number) => {
      targetCtx.save();
      targetCtx.translate(p.x, p.y);
      targetCtx.rotate(p.rot);
      targetCtx.fillStyle = rgba(p.hueShift > 0.4 ? pal.primary : pal.core, alpha * 0.85);
      targetCtx.beginPath();
      targetCtx.moveTo(-p.size * 1.25, 0);
      targetCtx.quadraticCurveTo(0, -p.size * 0.68, p.size * 1.25, 0);
      targetCtx.quadraticCurveTo(0, p.size * 0.68, -p.size * 1.25, 0);
      targetCtx.fill();
      targetCtx.restore();
    };

    const drawSnowCrystal = (targetCtx: CanvasRenderingContext2D, p: AmbientParticle, alpha: number) => {
      targetCtx.save();
      targetCtx.translate(p.x, p.y);
      targetCtx.rotate(p.rot);
      drawSparkDot(targetCtx, 0, 0, p.size * 2.2, alpha * 0.75, p.hueShift);
      if (p.size > 3.2) {
        targetCtx.strokeStyle = rgba(pal.core, alpha * 0.82);
        targetCtx.lineWidth = 1.1;
        for (let a = 0; a < 3; a++) {
          const ang = (a * Math.PI) / 3;
          const cx = Math.cos(ang) * p.size * 1.4;
          const cy = Math.sin(ang) * p.size * 1.4;
          targetCtx.beginPath();
          targetCtx.moveTo(-cx, -cy);
          targetCtx.lineTo(cx, cy);
          targetCtx.stroke();
        }
      }
      targetCtx.restore();
    };

    const drawMiniLightning = (targetCtx: CanvasRenderingContext2D, p: AmbientParticle, alpha: number) => {
      const x0 = p.x;
      const y0 = p.y;
      const dirX = Math.cos(p.seed);
      const dirY = Math.sin(p.seed);
      const nx = -dirY;
      const ny = dirX;
      targetCtx.strokeStyle = rgba(pal.primary, alpha * 0.75);
      targetCtx.lineWidth = p.size * 1.3;
      targetCtx.lineCap = 'round';
      targetCtx.lineJoin = 'round';
      targetCtx.beginPath();
      targetCtx.moveTo(x0, y0);
      for (let s = 1; s <= 3; s++) {
        const t = s / 3;
        const j = s === 3 ? 0 : (Math.sin(p.life * 2.4 + s * 3.1 + p.seed) * p.length * 0.24);
        targetCtx.lineTo(x0 + dirX * p.length * t + nx * j, y0 + dirY * p.length * t + ny * j);
      }
      targetCtx.stroke();

      targetCtx.strokeStyle = rgba(pal.core, alpha * 0.95);
      targetCtx.lineWidth = Math.max(0.8, p.size * 0.45);
      targetCtx.stroke();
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
          const alpha = Math.sin(progress * Math.PI) * 0.94;
          drawSparkDot(ctx, p.x, p.y, p.size * 2.9, alpha, p.hueShift);
        } else if (p.kind === 'eye_flame') {
          const waveY = Math.sin(now * 0.016 + p.seed) * refSize * 0.0022;
          p.x += p.vx * dt;
          p.y += (p.vy + waveY) * dt;
          const progress = p.life / p.maxLife;
          const alpha = (1 - progress) * 0.82;
          drawEnergyStreak(ctx, p.x, p.y, p.vx, p.vy + waveY, p.size * (1 - progress * 0.5), p.length * (1 - progress * 0.35), alpha, p.hueShift);
        } else if (p.kind === 'left_flame' || p.kind === 'crown_flame') {
          const waveX = Math.cos(now * 0.014 + p.seed) * refSize * 0.0014;
          p.x += (p.vx + waveX) * dt;
          p.y += p.vy * dt;
          const progress = p.life / p.maxLife;
          const alpha = (1 - progress) * 0.72;
          drawEnergyStreak(ctx, p.x, p.y, p.vx + waveX, p.vy, p.size * (1 - progress * 0.45), p.length * (1 - progress * 0.35), alpha, p.hueShift);
        } else if (p.kind === 'weapon_flame') {
          const waveX = Math.sin(now * 0.018 + p.seed) * refSize * 0.0018;
          p.x += (p.vx + waveX) * dt;
          p.y += p.vy * dt;
          const progress = p.life / p.maxLife;
          const alpha = (1 - progress) * 0.82;
          drawEnergyStreak(ctx, p.x, p.y, p.vx + waveX, p.vy, p.size * (1 - progress * 0.45), p.length * (1 - progress * 0.3), alpha, p.hueShift);
        }

        if (p.life >= p.maxLife) {
          particles[i] = spawnStageParticle(p.kind);
        }
      }
      ctx.restore();

      // Ambient full-viewport particle system tailored to the active anime element
      actx.clearRect(0, 0, ambW, ambH);
      actx.save();
      actx.globalCompositeOperation = particleStyle === 'petals' || particleStyle === 'leaves' ? 'source-over' : 'lighter';

      for (let i = 0; i < ambients.length; i++) {
        const e = ambients[i];
        e.life += dt;
        const progress = e.life / e.maxLife;
        const alpha = Math.sin(progress * Math.PI) * 0.86;

        if (particleStyle === 'petals') {
          const sway = Math.sin(now * 0.002 + e.seed) * 0.9;
          e.x += (e.vx + sway) * dt;
          e.y += e.vy * dt;
          e.rot += e.rotSpeed * dt;
          drawPetal(actx, e, alpha);
          if (e.life >= e.maxLife || e.y > ambH + 32 || e.x < -32) {
            ambients[i] = spawnAmbient(false);
          }
        } else if (particleStyle === 'snow') {
          const drift = Math.sin(now * 0.0018 + e.seed) * 0.6;
          e.x += (e.vx + drift) * dt;
          e.y += e.vy * dt;
          e.rot += e.rotSpeed * dt;
          drawSnowCrystal(actx, e, alpha);
          if (e.life >= e.maxLife || e.y > ambH + 28) {
            ambients[i] = spawnAmbient(false);
          }
        } else if (particleStyle === 'leaves') {
          const gust = Math.sin(now * 0.0028 + e.seed) * 1.1;
          e.x += e.vx * dt;
          e.y += (e.vy + gust) * dt;
          e.rot += e.rotSpeed * dt;
          drawLeaf(actx, e, alpha);
          if (e.life >= e.maxLife || e.x > ambW + 40) {
            ambients[i] = spawnAmbient(false);
          }
        } else if (particleStyle === 'lightning') {
          e.x += e.vx * dt;
          e.y += e.vy * dt;
          drawMiniLightning(actx, e, alpha * 0.9);
          drawSparkDot(actx, e.x, e.y, e.size * 2.2, alpha * 0.7, e.hueShift);
          if (e.life >= e.maxLife) {
            ambients[i] = spawnAmbient(false);
          }
        } else if (particleStyle === 'void') {
          const orbit = Math.sin(now * 0.0024 + e.seed) * 1.2;
          e.x += (e.vx + orbit) * dt;
          e.y += e.vy * dt;
          drawSparkDot(actx, e.x, e.y, e.size * 2.8, alpha * 0.85, e.hueShift);
          drawEnergyStreak(actx, e.x, e.y, e.vx + orbit, e.vy, e.size * 0.6, e.length, alpha * 0.45, e.hueShift);
          if (e.life >= e.maxLife || e.y < -30) {
            ambients[i] = spawnAmbient(false);
          }
        } else {
          const driftX = Math.sin(now * 0.003 + e.seed) * 0.85;
          e.x += (e.vx + driftX) * dt;
          e.y += e.vy * dt;
          drawEnergyStreak(actx, e.x, e.y, e.vx + driftX, e.vy, e.size * 0.9, e.length, alpha * 0.82, e.hueShift);
          drawSparkDot(actx, e.x, e.y, e.size * 2.1, alpha * 0.78, e.hueShift);
          if (e.life >= e.maxLife || e.y < -30) {
            ambients[i] = spawnAmbient(false);
          }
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
  }, [enabled, activePreset, theme]);

  if (!enabled) return null;

  const { palette } = theme;
  const vortexStyle: React.CSSProperties = {
    background: `conic-gradient(from 0deg, transparent 0deg, ${rgba(palette.primary, 0.58)} 38deg, transparent 92deg, ${rgba(palette.core, 0.4)} 156deg, transparent 215deg, ${rgba(palette.secondary, 0.54)} 288deg, transparent 360deg)`,
    WebkitMaskImage: 'radial-gradient(ellipse 49% 46% at 50% 49%, transparent 55%, black 75%, transparent 98%)',
    maskImage: 'radial-gradient(ellipse 49% 46% at 50% 49%, transparent 55%, black 75%, transparent 98%)',
  };

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none transition-colors duration-500"
      style={{ backgroundColor: palette.bgHex }}
    >
      {/* Parallax container wrapping full-bleed ultra-HD artwork + pixel-locked HiDPI animation canvas */}
      <div
        ref={parallaxRef}
        className="absolute inset-0 transition-transform duration-150 ease-out will-change-transform"
      >
        <div ref={stageRef} className="absolute">
          <img
            key={`${theme.id}-${isLandscape ? 'L' : 'P'}`}
            src={activePreset.src}
            alt=""
            decoding="async"
            className="w-full h-full object-cover object-center anime-character-breathe transition-opacity duration-500"
            style={theme.imageFilter ? { filter: theme.imageFilter } : undefined}
            draggable={false}
          />

          {/* Soft color-grading wash to distinguish all 21 HD variants cleanly */}
          {theme.overlayTint && (
            <div
              className="absolute inset-0 pointer-events-none"
              style={{ background: theme.overlayTint }}
            />
          )}

          {/* Circular spinning elemental vortex aura ring matching active anime palette */}
          <div
            className="absolute h-[96%] aspect-square left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full anime-vortex-swirl mix-blend-screen opacity-60"
            style={vortexStyle}
          />

          {/* HiDPI animated eyes, tapered elemental ribbons, weapon energy & horizontal lens flare */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full"
          />
        </div>
      </div>

      {/* Full-viewport floating theme-matched particles */}
      <canvas
        ref={ambientCanvasRef}
        className="absolute inset-0 w-full h-full"
      />

      {/* Subtle top/bottom gradient scrim so HD artwork shines clearly while UI text stays crisp */}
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
