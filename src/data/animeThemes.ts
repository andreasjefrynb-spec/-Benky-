import crimsonLandscape from '../assets/images/anime_bg_hd_landscape_1798241729631.jpg';
import crimsonPortrait from '../assets/images/anime_bg_hd_portrait_1798241729811.jpg';
import azureLightningImg from '../assets/images/anime_bg_azure_lightning_1798248463606.jpg';
import violetVoidImg from '../assets/images/anime_bg_violet_void_1798248463825.jpg';
import emeraldWindImg from '../assets/images/anime_bg_emerald_wind_1798248464504.jpg';
import goldenSolarImg from '../assets/images/anime_bg_golden_solar_1798248465045.jpg';
import sakuraMoonImg from '../assets/images/anime_bg_sakura_moon_1798248465498.jpg';
import arcticFrostImg from '../assets/images/anime_bg_arctic_frost_1798248465949.jpg';

export type AnimeThemeCategory =
  | 'all'
  | 'api'
  | 'petir_es'
  | 'angin_alam'
  | 'ungu_kosmik'
  | 'sakura_cahaya';

export type AnimeParticleStyle =
  | 'embers'
  | 'lightning'
  | 'petals'
  | 'snow'
  | 'leaves'
  | 'void';

export type AnimeArtworkKey =
  | 'crimson'
  | 'azure'
  | 'violet'
  | 'emerald'
  | 'golden'
  | 'sakura'
  | 'frost';

export interface FlameRibbon {
  originX: number;
  originY: number;
  length: number;
  thickness: number;
  dirX: number;
  dirY: number;
  speed: number;
  phase: number;
  intensity: number;
}

export interface ArtworkAnchorPreset {
  imgW: number;
  imgH: number;
  src: string;
  leftEye: { x: number; y: number };
  rightEye: { x: number; y: number };
  beamY: number;
  leftStarX: number;
  vortex: { cx: number; cy: number; rxMin: number; rxSpan: number; ryRatio: number };
  eyeSpawn: { x0: number; xSpan: number; y0: number; ySpan: number };
  leftSpawn: { x0: number; xSpan: number; y0: number; ySpan: number };
  crownSpawn: { x0: number; xSpan: number; y0: number; ySpan: number };
  weaponSpawn: { x0: number; xSpan: number; y0: number; ySpan: number };
  ribbons: FlameRibbon[];
}

export interface AnimeThemePalette {
  /** Brightest core glow RGB triplet e.g. '255, 245, 215' */
  core: string;
  /** Primary elemental energy RGB triplet */
  primary: string;
  /** Secondary deeper tone RGB triplet */
  secondary: string;
  /** Outer fade-out dark RGB triplet */
  dark: string;
  /** Horizontal energy flare beam RGB triplet */
  beam: string;
  /** Hex accent color for UI borders & highlights */
  accentHex: string;
  /** Deep canvas backdrop hex */
  bgHex: string;
}

export interface AnimeThemeDefinition {
  id: string;
  name: string;
  jpName: string;
  subtitle: string;
  category: Exclude<AnimeThemeCategory, 'all'>;
  artworkKey: AnimeArtworkKey;
  /** Tuned CSS filter applied to base artwork for crisp HD color variant */
  imageFilter?: string;
  /** Soft atmosphere wash layered over artwork to unify tint cleanly */
  overlayTint?: string;
  particleStyle: AnimeParticleStyle;
  palette: AnimeThemePalette;
  isDefault?: boolean;
}

export const ANIME_THEME_CATEGORIES: { id: AnimeThemeCategory; label: string }[] = [
  { id: 'all', label: 'Semua (21)' },
  { id: 'api', label: 'Api & Bara' },
  { id: 'petir_es', label: 'Petir & Es' },
  { id: 'angin_alam', label: 'Angin & Alam' },
  { id: 'ungu_kosmik', label: 'Ungu & Kosmik' },
  { id: 'sakura_cahaya', label: 'Sakura & Cahaya' },
];

export const PARTICLE_STYLE_LABELS: Record<AnimeParticleStyle, string> = {
  embers: 'Bara Api',
  lightning: 'Kilat Petir',
  petals: 'Kelopak Bunga',
  snow: 'Salju Kristal',
  leaves: 'Angin & Daun',
  void: 'Partikel Energi',
};

// Pixel-aligned anchor presets matching every generated ultra-HD artwork
export const ARTWORK_ANCHORS: Record<AnimeArtworkKey, { landscape: ArtworkAnchorPreset; portrait?: ArtworkAnchorPreset }> = {
  crimson: {
    landscape: {
      imgW: 1376,
      imgH: 768,
      src: crimsonLandscape,
      leftEye: { x: 0.464, y: 0.382 },
      rightEye: { x: 0.548, y: 0.376 },
      beamY: 0.378,
      leftStarX: 0.295,
      vortex: { cx: 0.5, cy: 0.5, rxMin: 0.2, rxSpan: 0.14, ryRatio: 1.38 },
      eyeSpawn: { x0: 0.535, xSpan: 0.048, y0: 0.355, ySpan: 0.036 },
      leftSpawn: { x0: 0.38, xSpan: 0.065, y0: 0.26, ySpan: 0.11 },
      crownSpawn: { x0: 0.44, xSpan: 0.14, y0: 0.14, ySpan: 0.12 },
      weaponSpawn: { x0: 0.483, xSpan: 0.036, y0: 0.72, ySpan: 0.27 },
      ribbons: [
        { originX: 0.538, originY: 0.374, length: 0.23, thickness: 0.038, dirX: 1, dirY: -0.22, speed: 0.0085, phase: 0.0, intensity: 0.95 },
        { originX: 0.548, originY: 0.365, length: 0.2, thickness: 0.032, dirX: 0.96, dirY: -0.34, speed: 0.0102, phase: 1.4, intensity: 0.9 },
        { originX: 0.556, originY: 0.382, length: 0.17, thickness: 0.028, dirX: 0.98, dirY: -0.06, speed: 0.0094, phase: 2.7, intensity: 0.86 },
        { originX: 0.57, originY: 0.355, length: 0.15, thickness: 0.024, dirX: 0.88, dirY: -0.46, speed: 0.0115, phase: 4.1, intensity: 0.78 },
        { originX: 0.442, originY: 0.358, length: 0.13, thickness: 0.024, dirX: -0.8, dirY: -0.56, speed: 0.0088, phase: 0.8, intensity: 0.8 },
        { originX: 0.415, originY: 0.33, length: 0.14, thickness: 0.024, dirX: -0.72, dirY: -0.68, speed: 0.0098, phase: 2.1, intensity: 0.76 },
        { originX: 0.39, originY: 0.3, length: 0.12, thickness: 0.02, dirX: -0.58, dirY: -0.82, speed: 0.011, phase: 3.3, intensity: 0.7 },
        { originX: 0.462, originY: 0.23, length: 0.09, thickness: 0.018, dirX: -0.25, dirY: -0.96, speed: 0.0092, phase: 1.7, intensity: 0.65 },
        { originX: 0.55, originY: 0.22, length: 0.1, thickness: 0.019, dirX: 0.32, dirY: -0.94, speed: 0.0104, phase: 4.6, intensity: 0.68 },
        { originX: 0.59, originY: 0.27, length: 0.11, thickness: 0.021, dirX: 0.62, dirY: -0.78, speed: 0.0096, phase: 0.4, intensity: 0.74 },
        { originX: 0.498, originY: 0.99, length: 0.24, thickness: 0.036, dirX: -0.04, dirY: -1, speed: 0.0095, phase: 0.3, intensity: 0.96 },
        { originX: 0.506, originY: 0.97, length: 0.21, thickness: 0.03, dirX: 0.06, dirY: -1, speed: 0.0112, phase: 2.0, intensity: 0.9 },
        { originX: 0.49, originY: 0.91, length: 0.17, thickness: 0.026, dirX: -0.1, dirY: -0.99, speed: 0.0106, phase: 3.6, intensity: 0.84 },
        { originX: 0.512, originY: 0.87, length: 0.16, thickness: 0.024, dirX: 0.12, dirY: -0.99, speed: 0.0118, phase: 5.0, intensity: 0.8 },
        { originX: 0.495, originY: 0.78, length: 0.12, thickness: 0.022, dirX: -0.08, dirY: -0.99, speed: 0.0126, phase: 1.1, intensity: 0.76 },
      ],
    },
    portrait: {
      imgW: 896,
      imgH: 1200,
      src: crimsonPortrait,
      leftEye: { x: 0.431, y: 0.369 },
      rightEye: { x: 0.588, y: 0.361 },
      beamY: 0.361,
      leftStarX: 0.125,
      vortex: { cx: 0.5, cy: 0.49, rxMin: 0.37, rxSpan: 0.13, ryRatio: 0.9 },
      eyeSpawn: { x0: 0.555, xSpan: 0.085, y0: 0.342, ySpan: 0.036 },
      leftSpawn: { x0: 0.26, xSpan: 0.16, y0: 0.24, ySpan: 0.13 },
      crownSpawn: { x0: 0.34, xSpan: 0.38, y0: 0.14, ySpan: 0.13 },
      weaponSpawn: { x0: 0.452, xSpan: 0.1, y0: 0.74, ySpan: 0.27 },
      ribbons: [
        { originX: 0.568, originY: 0.358, length: 0.31, thickness: 0.056, dirX: 1, dirY: -0.22, speed: 0.0085, phase: 0.0, intensity: 1.0 },
        { originX: 0.585, originY: 0.348, length: 0.28, thickness: 0.044, dirX: 0.96, dirY: -0.34, speed: 0.0102, phase: 1.4, intensity: 0.95 },
        { originX: 0.595, originY: 0.365, length: 0.24, thickness: 0.04, dirX: 0.98, dirY: -0.08, speed: 0.0094, phase: 2.7, intensity: 0.9 },
        { originX: 0.625, originY: 0.34, length: 0.22, thickness: 0.036, dirX: 0.88, dirY: -0.45, speed: 0.0115, phase: 4.1, intensity: 0.82 },
        { originX: 0.65, originY: 0.33, length: 0.19, thickness: 0.032, dirX: 0.8, dirY: -0.58, speed: 0.0124, phase: 5.2, intensity: 0.78 },
        { originX: 0.39, originY: 0.345, length: 0.16, thickness: 0.032, dirX: -0.78, dirY: -0.58, speed: 0.0088, phase: 0.8, intensity: 0.85 },
        { originX: 0.345, originY: 0.32, length: 0.18, thickness: 0.034, dirX: -0.68, dirY: -0.72, speed: 0.0098, phase: 2.1, intensity: 0.82 },
        { originX: 0.31, originY: 0.285, length: 0.15, thickness: 0.028, dirX: -0.52, dirY: -0.84, speed: 0.011, phase: 3.3, intensity: 0.75 },
        { originX: 0.43, originY: 0.23, length: 0.11, thickness: 0.024, dirX: -0.25, dirY: -0.96, speed: 0.0092, phase: 1.7, intensity: 0.7 },
        { originX: 0.6, originY: 0.22, length: 0.12, thickness: 0.025, dirX: 0.32, dirY: -0.94, speed: 0.0104, phase: 4.6, intensity: 0.72 },
        { originX: 0.69, originY: 0.26, length: 0.14, thickness: 0.028, dirX: 0.62, dirY: -0.78, speed: 0.0096, phase: 0.4, intensity: 0.78 },
        { originX: 0.495, originY: 0.99, length: 0.31, thickness: 0.052, dirX: -0.04, dirY: -1, speed: 0.0095, phase: 0.3, intensity: 1.0 },
        { originX: 0.512, originY: 0.97, length: 0.27, thickness: 0.042, dirX: 0.06, dirY: -1, speed: 0.0112, phase: 2.0, intensity: 0.95 },
        { originX: 0.478, originY: 0.92, length: 0.22, thickness: 0.036, dirX: -0.1, dirY: -0.99, speed: 0.0106, phase: 3.6, intensity: 0.88 },
        { originX: 0.525, originY: 0.88, length: 0.2, thickness: 0.034, dirX: 0.12, dirY: -0.99, speed: 0.0118, phase: 5.0, intensity: 0.85 },
        { originX: 0.49, originY: 0.78, length: 0.15, thickness: 0.03, dirX: -0.08, dirY: -0.99, speed: 0.0126, phase: 1.1, intensity: 0.82 },
      ],
    },
  },
  azure: {
    landscape: {
      imgW: 1376,
      imgH: 768,
      src: azureLightningImg,
      leftEye: { x: 0.456, y: 0.305 },
      rightEye: { x: 0.483, y: 0.300 },
      beamY: 0.302,
      leftStarX: 0.275,
      vortex: { cx: 0.48, cy: 0.38, rxMin: 0.22, rxSpan: 0.16, ryRatio: 1.25 },
      eyeSpawn: { x0: 0.48, xSpan: 0.08, y0: 0.27, ySpan: 0.05 },
      leftSpawn: { x0: 0.32, xSpan: 0.1, y0: 0.18, ySpan: 0.14 },
      crownSpawn: { x0: 0.4, xSpan: 0.16, y0: 0.12, ySpan: 0.1 },
      weaponSpawn: { x0: 0.47, xSpan: 0.06, y0: 0.68, ySpan: 0.3 },
      ribbons: [
        { originX: 0.49, originY: 0.30, length: 0.29, thickness: 0.03, dirX: 0.96, dirY: -0.28, speed: 0.014, phase: 0.2, intensity: 0.95 },
        { originX: 0.505, originY: 0.32, length: 0.25, thickness: 0.025, dirX: 0.99, dirY: -0.1, speed: 0.016, phase: 1.7, intensity: 0.88 },
        { originX: 0.52, originY: 0.28, length: 0.21, thickness: 0.022, dirX: 0.88, dirY: -0.48, speed: 0.015, phase: 3.1, intensity: 0.82 },
        { originX: 0.502, originY: 0.98, length: 0.26, thickness: 0.032, dirX: -0.02, dirY: -1, speed: 0.013, phase: 0.5, intensity: 0.95 },
        { originX: 0.51, originY: 0.92, length: 0.2, thickness: 0.024, dirX: 0.09, dirY: -0.99, speed: 0.017, phase: 2.3, intensity: 0.85 },
        { originX: 0.494, originY: 0.86, length: 0.18, thickness: 0.022, dirX: -0.11, dirY: -0.99, speed: 0.0145, phase: 4.1, intensity: 0.8 },
      ],
    },
  },
  violet: {
    landscape: {
      imgW: 1376,
      imgH: 768,
      src: violetVoidImg,
      leftEye: { x: 0.486, y: 0.320 },
      rightEye: { x: 0.517, y: 0.319 },
      beamY: 0.319,
      leftStarX: 0.27,
      vortex: { cx: 0.5, cy: 0.47, rxMin: 0.21, rxSpan: 0.16, ryRatio: 1.32 },
      eyeSpawn: { x0: 0.51, xSpan: 0.07, y0: 0.29, ySpan: 0.05 },
      leftSpawn: { x0: 0.35, xSpan: 0.1, y0: 0.24, ySpan: 0.16 },
      crownSpawn: { x0: 0.42, xSpan: 0.16, y0: 0.16, ySpan: 0.1 },
      weaponSpawn: { x0: 0.45, xSpan: 0.1, y0: 0.42, ySpan: 0.45 },
      ribbons: [
        { originX: 0.52, originY: 0.32, length: 0.22, thickness: 0.032, dirX: 0.94, dirY: -0.26, speed: 0.0085, phase: 0.4, intensity: 0.88 },
        { originX: 0.48, originY: 0.32, length: 0.21, thickness: 0.03, dirX: -0.94, dirY: -0.24, speed: 0.0092, phase: 1.9, intensity: 0.84 },
        { originX: 0.34, originY: 0.55, length: 0.24, thickness: 0.036, dirX: 0.55, dirY: -0.82, speed: 0.0078, phase: 3.1, intensity: 0.72 },
        { originX: 0.66, originY: 0.56, length: 0.24, thickness: 0.036, dirX: -0.58, dirY: -0.8, speed: 0.0084, phase: 4.5, intensity: 0.72 },
        { originX: 0.5, originY: 0.96, length: 0.19, thickness: 0.034, dirX: 0.0, dirY: -1, speed: 0.009, phase: 1.1, intensity: 0.65 },
      ],
    },
  },
  emerald: {
    landscape: {
      imgW: 1376,
      imgH: 768,
      src: emeraldWindImg,
      leftEye: { x: 0.478, y: 0.302 },
      rightEye: { x: 0.512, y: 0.300 },
      beamY: 0.301,
      leftStarX: 0.28,
      vortex: { cx: 0.5, cy: 0.46, rxMin: 0.22, rxSpan: 0.17, ryRatio: 1.18 },
      eyeSpawn: { x0: 0.5, xSpan: 0.09, y0: 0.26, ySpan: 0.06 },
      leftSpawn: { x0: 0.28, xSpan: 0.16, y0: 0.22, ySpan: 0.2 },
      crownSpawn: { x0: 0.41, xSpan: 0.19, y0: 0.1, ySpan: 0.12 },
      weaponSpawn: { x0: 0.48, xSpan: 0.16, y0: 0.72, ySpan: 0.24 },
      ribbons: [
        { originX: 0.52, originY: 0.30, length: 0.24, thickness: 0.03, dirX: 0.94, dirY: -0.32, speed: 0.011, phase: 0.0, intensity: 0.85 },
        { originX: 0.44, originY: 0.34, length: 0.22, thickness: 0.028, dirX: -0.92, dirY: -0.36, speed: 0.0102, phase: 1.5, intensity: 0.82 },
        { originX: 0.32, originY: 0.62, length: 0.26, thickness: 0.032, dirX: 0.92, dirY: -0.38, speed: 0.0094, phase: 2.8, intensity: 0.75 },
        { originX: 0.68, originY: 0.64, length: 0.25, thickness: 0.03, dirX: -0.94, dirY: -0.3, speed: 0.0108, phase: 4.2, intensity: 0.75 },
      ],
    },
  },
  golden: {
    landscape: {
      imgW: 1376,
      imgH: 768,
      src: goldenSolarImg,
      leftEye: { x: 0.482, y: 0.295 },
      rightEye: { x: 0.513, y: 0.296 },
      beamY: 0.296,
      leftStarX: 0.29,
      vortex: { cx: 0.5, cy: 0.36, rxMin: 0.18, rxSpan: 0.15, ryRatio: 1.38 },
      eyeSpawn: { x0: 0.51, xSpan: 0.09, y0: 0.26, ySpan: 0.06 },
      leftSpawn: { x0: 0.32, xSpan: 0.12, y0: 0.22, ySpan: 0.16 },
      crownSpawn: { x0: 0.42, xSpan: 0.16, y0: 0.08, ySpan: 0.12 },
      weaponSpawn: { x0: 0.46, xSpan: 0.08, y0: 0.68, ySpan: 0.31 },
      ribbons: [
        { originX: 0.53, originY: 0.31, length: 0.26, thickness: 0.036, dirX: 0.92, dirY: -0.36, speed: 0.0092, phase: 0.1, intensity: 0.96 },
        { originX: 0.54, originY: 0.34, length: 0.22, thickness: 0.03, dirX: 0.98, dirY: -0.14, speed: 0.0108, phase: 1.6, intensity: 0.88 },
        { originX: 0.44, originY: 0.32, length: 0.22, thickness: 0.03, dirX: -0.92, dirY: -0.34, speed: 0.0098, phase: 2.9, intensity: 0.85 },
        { originX: 0.498, originY: 0.99, length: 0.27, thickness: 0.04, dirX: -0.02, dirY: -1, speed: 0.01, phase: 0.4, intensity: 0.98 },
        { originX: 0.506, originY: 0.95, length: 0.22, thickness: 0.032, dirX: 0.06, dirY: -1, speed: 0.0115, phase: 2.1, intensity: 0.9 },
        { originX: 0.492, originY: 0.86, length: 0.18, thickness: 0.026, dirX: -0.08, dirY: -0.99, speed: 0.0124, phase: 3.7, intensity: 0.84 },
      ],
    },
  },
  sakura: {
    landscape: {
      imgW: 1376,
      imgH: 768,
      src: sakuraMoonImg,
      leftEye: { x: 0.488, y: 0.295 },
      rightEye: { x: 0.511, y: 0.295 },
      beamY: 0.295,
      leftStarX: 0.3,
      vortex: { cx: 0.5, cy: 0.38, rxMin: 0.21, rxSpan: 0.18, ryRatio: 1.2 },
      eyeSpawn: { x0: 0.51, xSpan: 0.09, y0: 0.26, ySpan: 0.08 },
      leftSpawn: { x0: 0.28, xSpan: 0.16, y0: 0.2, ySpan: 0.25 },
      crownSpawn: { x0: 0.42, xSpan: 0.16, y0: 0.08, ySpan: 0.14 },
      weaponSpawn: { x0: 0.485, xSpan: 0.035, y0: 0.56, ySpan: 0.4 },
      ribbons: [
        { originX: 0.52, originY: 0.30, length: 0.22, thickness: 0.026, dirX: 0.96, dirY: -0.22, speed: 0.0085, phase: 0.2, intensity: 0.82 },
        { originX: 0.46, originY: 0.31, length: 0.2, thickness: 0.024, dirX: -0.94, dirY: -0.26, speed: 0.0092, phase: 1.8, intensity: 0.78 },
        { originX: 0.501, originY: 0.94, length: 0.2, thickness: 0.024, dirX: 0.0, dirY: -1, speed: 0.0088, phase: 3.1, intensity: 0.76 },
        { originX: 0.32, originY: 0.48, length: 0.22, thickness: 0.028, dirX: 0.8, dirY: -0.56, speed: 0.0076, phase: 0.9, intensity: 0.65 },
        { originX: 0.68, originY: 0.5, length: 0.22, thickness: 0.028, dirX: -0.82, dirY: -0.54, speed: 0.008, phase: 4.3, intensity: 0.65 },
      ],
    },
  },
  frost: {
    landscape: {
      imgW: 1376,
      imgH: 768,
      src: arcticFrostImg,
      leftEye: { x: 0.484, y: 0.268 },
      rightEye: { x: 0.514, y: 0.269 },
      beamY: 0.269,
      leftStarX: 0.285,
      vortex: { cx: 0.5, cy: 0.45, rxMin: 0.2, rxSpan: 0.16, ryRatio: 1.28 },
      eyeSpawn: { x0: 0.51, xSpan: 0.08, y0: 0.23, ySpan: 0.06 },
      leftSpawn: { x0: 0.3, xSpan: 0.14, y0: 0.18, ySpan: 0.2 },
      crownSpawn: { x0: 0.42, xSpan: 0.16, y0: 0.08, ySpan: 0.12 },
      weaponSpawn: { x0: 0.47, xSpan: 0.06, y0: 0.66, ySpan: 0.32 },
      ribbons: [
        { originX: 0.52, originY: 0.27, length: 0.23, thickness: 0.028, dirX: 0.94, dirY: -0.28, speed: 0.009, phase: 0.0, intensity: 0.88 },
        { originX: 0.46, originY: 0.27, length: 0.22, thickness: 0.026, dirX: -0.92, dirY: -0.32, speed: 0.0096, phase: 1.5, intensity: 0.82 },
        { originX: 0.5, originY: 0.98, length: 0.24, thickness: 0.032, dirX: 0.0, dirY: -1, speed: 0.0088, phase: 2.8, intensity: 0.88 },
        { originX: 0.36, originY: 0.58, length: 0.2, thickness: 0.028, dirX: 0.72, dirY: -0.68, speed: 0.0082, phase: 3.9, intensity: 0.7 },
        { originX: 0.64, originY: 0.58, length: 0.2, thickness: 0.028, dirX: -0.72, dirY: -0.68, speed: 0.0084, phase: 5.0, intensity: 0.7 },
      ],
    },
  },
};

export const ANIME_THEMES: AnimeThemeDefinition[] = [
  // === 1 ORIGINAL DEFAULT + 20 NEW = 21 HD LIVE ANIME THEMES ===

  // API & BARA (4)
  {
    id: 'crimson-flame',
    name: 'Crimson Flame',
    jpName: '赤炎',
    subtitle: 'Api Merah',
    category: 'api',
    artworkKey: 'crimson',
    particleStyle: 'embers',
    isDefault: true,
    palette: {
      core: '255, 245, 210',
      primary: '255, 84, 24',
      secondary: '235, 14, 28',
      dark: '140, 0, 12',
      beam: '255, 36, 28',
      accentHex: '#ef4444',
      bgHex: '#040203',
    },
  },
  {
    id: 'amber-forge',
    name: 'Amber Forge',
    jpName: '琥珀',
    subtitle: 'Bara Jingga',
    category: 'api',
    artworkKey: 'golden',
    imageFilter: 'hue-rotate(-20deg) saturate(1.25) contrast(1.06) brightness(0.96)',
    overlayTint: 'radial-gradient(circle at 50% 42%, rgba(249, 115, 22, 0.22), rgba(124, 45, 18, 0.14) 55%, rgba(0, 0, 0, 0.28) 100%)',
    particleStyle: 'embers',
    palette: {
      core: '255, 242, 200',
      primary: '255, 128, 30',
      secondary: '220, 68, 12',
      dark: '120, 28, 4',
      beam: '255, 140, 42',
      accentHex: '#f97316',
      bgHex: '#080402',
    },
  },
  {
    id: 'scarlet-bloodmoon',
    name: 'Scarlet Moon',
    jpName: '紅月',
    subtitle: 'Bulan Darah',
    category: 'api',
    artworkKey: 'sakura',
    imageFilter: 'hue-rotate(24deg) saturate(1.38) contrast(1.12) brightness(0.9)',
    overlayTint: 'radial-gradient(circle at 50% 24%, rgba(220, 38, 38, 0.34), rgba(127, 29, 29, 0.2) 48%, rgba(5, 2, 4, 0.36) 100%)',
    particleStyle: 'embers',
    palette: {
      core: '255, 228, 225',
      primary: '239, 42, 68',
      secondary: '170, 12, 34',
      dark: '88, 0, 14',
      beam: '255, 48, 72',
      accentHex: '#e11d48',
      bgHex: '#090204',
    },
  },
  {
    id: 'sunset-ronin',
    name: 'Sunset Ronin',
    jpName: '夕陽',
    subtitle: 'Senja Jingga',
    category: 'api',
    artworkKey: 'crimson',
    imageFilter: 'hue-rotate(24deg) saturate(1.18) brightness(1.04)',
    overlayTint: 'radial-gradient(circle at 50% 35%, rgba(251, 146, 60, 0.2), rgba(190, 24, 93, 0.14) 55%, transparent 100%)',
    particleStyle: 'embers',
    palette: {
      core: '255, 244, 214',
      primary: '251, 146, 60',
      secondary: '225, 29, 72',
      dark: '120, 18, 28',
      beam: '253, 160, 88',
      accentHex: '#fb923c',
      bgHex: '#080405',
    },
  },

  // PETIR & ES (5)
  {
    id: 'azure-thunder',
    name: 'Azure Thunder',
    jpName: '蒼雷',
    subtitle: 'Petir Biru',
    category: 'petir_es',
    artworkKey: 'azure',
    particleStyle: 'lightning',
    palette: {
      core: '230, 250, 255',
      primary: '56, 189, 248',
      secondary: '37, 99, 235',
      dark: '12, 36, 110',
      beam: '96, 210, 255',
      accentHex: '#38bdf8',
      bgHex: '#02050d',
    },
  },
  {
    id: 'tokyo-cyan',
    name: 'Tokyo Cyan',
    jpName: '電脳',
    subtitle: 'Biru Siber',
    category: 'petir_es',
    artworkKey: 'azure',
    imageFilter: 'hue-rotate(-24deg) saturate(1.3) contrast(1.08) brightness(1.02)',
    overlayTint: 'radial-gradient(circle at 50% 35%, rgba(34, 211, 238, 0.2), rgba(13, 148, 136, 0.12) 55%, transparent 100%)',
    particleStyle: 'lightning',
    palette: {
      core: '224, 255, 255',
      primary: '34, 211, 238',
      secondary: '6, 182, 212',
      dark: '8, 70, 90',
      beam: '103, 232, 249',
      accentHex: '#06b6d4',
      bgHex: '#02090d',
    },
  },
  {
    id: 'cobalt-tide',
    name: 'Cobalt Tide',
    jpName: '紺波',
    subtitle: 'Ombak Laut',
    category: 'petir_es',
    artworkKey: 'frost',
    imageFilter: 'hue-rotate(28deg) saturate(1.22) contrast(1.08) brightness(0.92)',
    overlayTint: 'radial-gradient(circle at 50% 50%, rgba(37, 99, 235, 0.26), rgba(15, 23, 42, 0.2) 60%, transparent 100%)',
    particleStyle: 'void',
    palette: {
      core: '220, 240, 255',
      primary: '59, 130, 246',
      secondary: '29, 78, 216',
      dark: '10, 26, 92',
      beam: '96, 165, 250',
      accentHex: '#3b82f6',
      bgHex: '#020612',
    },
  },
  {
    id: 'arctic-frost',
    name: 'Arctic Frost',
    jpName: '氷華',
    subtitle: 'Es Kristal',
    category: 'petir_es',
    artworkKey: 'frost',
    particleStyle: 'snow',
    palette: {
      core: '240, 252, 255',
      primary: '125, 211, 252',
      secondary: '56, 189, 248',
      dark: '14, 58, 108',
      beam: '186, 230, 253',
      accentHex: '#7dd3fc',
      bgHex: '#030812',
    },
  },
  {
    id: 'silver-phantom',
    name: 'Silver Phantom',
    jpName: '銀影',
    subtitle: 'Bayangan Perak',
    category: 'petir_es',
    artworkKey: 'frost',
    imageFilter: 'saturate(0.18) contrast(1.14) brightness(0.96)',
    overlayTint: 'radial-gradient(circle at 50% 35%, rgba(226, 232, 240, 0.16), rgba(15, 23, 42, 0.24) 65%, transparent 100%)',
    particleStyle: 'snow',
    palette: {
      core: '255, 255, 255',
      primary: '226, 232, 240',
      secondary: '148, 163, 184',
      dark: '51, 65, 85',
      beam: '241, 245, 249',
      accentHex: '#cbd5e1',
      bgHex: '#05070b',
    },
  },

  // ANGIN & ALAM (4)
  {
    id: 'emerald-gale',
    name: 'Emerald Gale',
    jpName: '翠風',
    subtitle: 'Angin Hijau',
    category: 'angin_alam',
    artworkKey: 'emerald',
    particleStyle: 'leaves',
    palette: {
      core: '226, 255, 244',
      primary: '52, 211, 153',
      secondary: '5, 150, 105',
      dark: '6, 68, 48',
      beam: '110, 231, 183',
      accentHex: '#10b981',
      bgHex: '#020906',
    },
  },
  {
    id: 'jade-dragon',
    name: 'Jade Dragon',
    jpName: '碧龍',
    subtitle: 'Naga Giok',
    category: 'angin_alam',
    artworkKey: 'emerald',
    imageFilter: 'hue-rotate(18deg) saturate(1.28) contrast(1.1) brightness(0.94)',
    overlayTint: 'radial-gradient(circle at 50% 42%, rgba(20, 184, 166, 0.22), rgba(13, 148, 136, 0.14) 55%, transparent 100%)',
    particleStyle: 'embers',
    palette: {
      core: '220, 255, 248',
      primary: '45, 212, 191',
      secondary: '15, 118, 110',
      dark: '4, 58, 56',
      beam: '94, 234, 212',
      accentHex: '#14b8a6',
      bgHex: '#020a0a',
    },
  },
  {
    id: 'mint-spirit',
    name: 'Mint Spirit',
    jpName: '薄荷',
    subtitle: 'Roh Bambu',
    category: 'angin_alam',
    artworkKey: 'emerald',
    imageFilter: 'hue-rotate(-18deg) saturate(1.15) brightness(1.06)',
    overlayTint: 'radial-gradient(circle at 50% 36%, rgba(163, 230, 53, 0.14), rgba(16, 185, 129, 0.1) 55%, transparent 100%)',
    particleStyle: 'leaves',
    palette: {
      core: '240, 255, 230',
      primary: '132, 204, 22',
      secondary: '22, 163, 74',
      dark: '16, 72, 32',
      beam: '163, 230, 53',
      accentHex: '#84cc16',
      bgHex: '#040903',
    },
  },
  {
    id: 'pearl-aurora',
    name: 'Pearl Aurora',
    jpName: '極光',
    subtitle: 'Aurora Kutub',
    category: 'angin_alam',
    artworkKey: 'azure',
    imageFilter: 'hue-rotate(-48deg) saturate(1.18) brightness(1.02)',
    overlayTint: 'linear-gradient(135deg, rgba(45, 212, 191, 0.2) 0%, rgba(129, 140, 248, 0.16) 55%, rgba(232, 121, 249, 0.14) 100%)',
    particleStyle: 'snow',
    palette: {
      core: '235, 255, 252',
      primary: '94, 234, 212',
      secondary: '129, 140, 248',
      dark: '24, 48, 86',
      beam: '153, 246, 228',
      accentHex: '#2dd4bf',
      bgHex: '#03080e',
    },
  },

  // UNGU & KOSMIK (4)
  {
    id: 'violet-void',
    name: 'Violet Domain',
    jpName: '紫闇',
    subtitle: 'Energi Ungu',
    category: 'ungu_kosmik',
    artworkKey: 'violet',
    particleStyle: 'void',
    palette: {
      core: '245, 232, 255',
      primary: '168, 85, 247',
      secondary: '126, 34, 206',
      dark: '59, 7, 100',
      beam: '192, 132, 252',
      accentHex: '#a855f7',
      bgHex: '#05020c',
    },
  },
  {
    id: 'amethyst-flash',
    name: 'Amethyst Flash',
    jpName: '紫電',
    subtitle: 'Kilat Kecubung',
    category: 'ungu_kosmik',
    artworkKey: 'azure',
    imageFilter: 'hue-rotate(62deg) saturate(1.32) contrast(1.1)',
    overlayTint: 'radial-gradient(circle at 52% 35%, rgba(192, 132, 252, 0.25), rgba(88, 28, 135, 0.16) 58%, transparent 100%)',
    particleStyle: 'lightning',
    palette: {
      core: '250, 238, 255',
      primary: '192, 132, 252',
      secondary: '147, 51, 234',
      dark: '68, 14, 118',
      beam: '216, 180, 254',
      accentHex: '#c084fc',
      bgHex: '#06020d',
    },
  },
  {
    id: 'indigo-cosmos',
    name: 'Indigo Cosmos',
    jpName: '藍星',
    subtitle: 'Galaksi Nila',
    category: 'ungu_kosmik',
    artworkKey: 'violet',
    imageFilter: 'hue-rotate(-36deg) saturate(1.22) contrast(1.06)',
    overlayTint: 'radial-gradient(circle at 50% 44%, rgba(99, 102, 241, 0.25), rgba(30, 27, 75, 0.2) 60%, transparent 100%)',
    particleStyle: 'void',
    palette: {
      core: '232, 238, 255',
      primary: '129, 140, 248',
      secondary: '79, 70, 229',
      dark: '28, 25, 92',
      beam: '165, 180, 252',
      accentHex: '#818cf8',
      bgHex: '#030310',
    },
  },
  {
    id: 'obsidian-eclipse',
    name: 'Obsidian Eclipse',
    jpName: '黒蝕',
    subtitle: 'Gerhana Hitam',
    category: 'ungu_kosmik',
    artworkKey: 'golden',
    imageFilter: 'saturate(0.45) contrast(1.22) brightness(0.76)',
    overlayTint: 'radial-gradient(circle at 50% 30%, rgba(250, 204, 21, 0.16), rgba(9, 9, 11, 0.42) 62%, rgba(0, 0, 0, 0.55) 100%)',
    particleStyle: 'void',
    palette: {
      core: '255, 250, 228',
      primary: '234, 179, 8',
      secondary: '161, 98, 7',
      dark: '36, 24, 6',
      beam: '250, 204, 21',
      accentHex: '#eab308',
      bgHex: '#030304',
    },
  },

  // SAKURA & CAHAYA (4)
  {
    id: 'sakura-moon',
    name: 'Sakura Moon',
    jpName: '桜月',
    subtitle: 'Bunga Sakura',
    category: 'sakura_cahaya',
    artworkKey: 'sakura',
    particleStyle: 'petals',
    palette: {
      core: '255, 240, 246',
      primary: '244, 114, 182',
      secondary: '219, 39, 119',
      dark: '112, 16, 62',
      beam: '249, 168, 212',
      accentHex: '#f472b6',
      bgHex: '#08030a',
    },
  },
  {
    id: 'rose-mirage',
    name: 'Rose Mirage',
    jpName: '紅霞',
    subtitle: 'Kabut Merah Muda',
    category: 'sakura_cahaya',
    artworkKey: 'sakura',
    imageFilter: 'hue-rotate(12deg) saturate(1.22) brightness(1.06)',
    overlayTint: 'radial-gradient(circle at 50% 36%, rgba(251, 113, 133, 0.24), rgba(159, 18, 57, 0.14) 58%, transparent 100%)',
    particleStyle: 'petals',
    palette: {
      core: '255, 238, 242',
      primary: '251, 113, 133',
      secondary: '225, 29, 72',
      dark: '118, 12, 42',
      beam: '253, 164, 175',
      accentHex: '#fb7185',
      bgHex: '#0a0306',
    },
  },
  {
    id: 'magenta-bloom',
    name: 'Magenta Bloom',
    jpName: '牡丹',
    subtitle: 'Kelopak Magenta',
    category: 'sakura_cahaya',
    artworkKey: 'violet',
    imageFilter: 'hue-rotate(42deg) saturate(1.34) brightness(1.02)',
    overlayTint: 'radial-gradient(circle at 50% 42%, rgba(232, 121, 249, 0.22), rgba(162, 28, 175, 0.14) 56%, transparent 100%)',
    particleStyle: 'petals',
    palette: {
      core: '255, 236, 255',
      primary: '232, 121, 249',
      secondary: '192, 38, 211',
      dark: '98, 12, 110',
      beam: '240, 171, 252',
      accentHex: '#e879f9',
      bgHex: '#08020c',
    },
  },
  {
    id: 'golden-solar',
    name: 'Golden Solar',
    jpName: '金陽',
    subtitle: 'Cahaya Emas',
    category: 'sakura_cahaya',
    artworkKey: 'golden',
    particleStyle: 'embers',
    palette: {
      core: '255, 250, 218',
      primary: '251, 191, 36',
      secondary: '217, 119, 6',
      dark: '116, 48, 4',
      beam: '253, 224, 71',
      accentHex: '#fbbf24',
      bgHex: '#070502',
    },
  },
];

export const DEFAULT_ANIME_THEME_ID = 'crimson-flame';

export function getAnimeThemeById(id: string | null | undefined): AnimeThemeDefinition {
  if (!id) return ANIME_THEMES[0];
  return ANIME_THEMES.find((t) => t.id === id) || ANIME_THEMES[0];
}

export function getAnimeThemePreviewSrc(theme: AnimeThemeDefinition): string {
  return ARTWORK_ANCHORS[theme.artworkKey].landscape.src;
}
