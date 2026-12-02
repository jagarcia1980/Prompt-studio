import {
  LightingId,
  PromptConfig,
  SavedPreset,
  SceneTemplate,
  SeasonId,
  StyleId,
  WeatherId,
} from '../types/prompt';

export const SCENE_TEMPLATES: SceneTemplate[] = [
  {
    id: 'alpine_peaks',
    nameEs: 'Valle Alpino',
    categoryEs: 'Paisaje de montaña',
    imageUrl: '/src/assets/images/scene_alpine_peaks_1796242994106.jpg',
    defaultSubjectEn: 'landscape photography',
    defaultSubjectEs: 'fotografía de paisaje',
    defaultPreservationEn: 'maintaining the mountain silhouettes, trees, and buildings of the original image',
    defaultPreservationEs: 'manteniendo las siluetas de las montañas, árboles y edificios de la imagen original',
  },
  {
    id: 'european_street',
    nameEs: 'Calle Histórica',
    categoryEs: 'Arquitectura urbana',
    imageUrl: '/src/assets/images/scene_european_street_1796242994640.jpg',
    defaultSubjectEn: 'historic cobblestone street with stone facades and trees',
    defaultSubjectEs: 'calle histórica empedrada con fachadas de piedra y árboles',
    defaultPreservationEn: 'preserving the exact street perspective and architectural geometry',
    defaultPreservationEs: 'preservando la perspectiva exacta de la calle y la geometría arquitectónica',
  },
  {
    id: 'modern_villa',
    nameEs: 'Villa de Hormigón',
    categoryEs: 'Arquitectura moderna',
    imageUrl: '/src/assets/images/scene_modern_villa_1796242995614.jpg',
    defaultSubjectEn: 'minimalist glass and concrete house beside a reflecting pool',
    defaultSubjectEs: 'casa minimalista de cristal y hormigón junto a un estanque',
    defaultPreservationEn: 'keeping the structural lines and pool reflection intact',
    defaultPreservationEs: 'manteniendo intactas las líneas estructurales y el reflejo del estanque',
  },
  {
    id: 'oak_meadow',
    nameEs: 'Roble en Pradera',
    categoryEs: 'Naturaleza abierta',
    imageUrl: '/src/assets/images/scene_oak_meadow_1796242995290.jpg',
    defaultSubjectEn: 'solitary oak tree in an open grassy meadow with rolling hills',
    defaultSubjectEs: 'roble solitario en una pradera abierta con colinas suaves',
    defaultPreservationEn: 'preserving the tree silhouette and horizon contours',
    defaultPreservationEs: 'preservando la silueta del árbol y los contornos del horizonte',
  },
];

export interface SeasonOption {
  id: SeasonId;
  labelEs: string;
  hintEs: string;
  swatchGradient: string;
  enPhrase: string;
  esPhrase: string;
}

export const SEASON_OPTIONS: SeasonOption[] = [
  {
    id: 'none',
    labelEs: 'Original',
    hintEs: 'Sin cambio estacional',
    swatchGradient: 'linear-gradient(135deg, #4B5563 0%, #9CA3AF 100%)',
    enPhrase: '',
    esPhrase: '',
  },
  {
    id: 'spring',
    labelEs: 'Primavera',
    hintEs: 'Brotes frescos y verdor vibrante',
    swatchGradient: 'linear-gradient(135deg, #4D7C5B 0%, #A3D9A5 100%)',
    enPhrase: 'spring season atmosphere with fresh blossoms and vibrant young green foliage',
    esPhrase: 'atmósfera primaveral con brotes frescos y follaje verde vibrante',
  },
  {
    id: 'summer',
    labelEs: 'Verano',
    hintEs: 'Follaje denso y aire cálido',
    swatchGradient: 'linear-gradient(135deg, #2D6A4F 0%, #E9C46A 100%)',
    enPhrase: 'lush summer landscape with rich deep foliage and warm dry air',
    esPhrase: 'paisaje estival exuberante con follaje denso y aire cálido',
  },
  {
    id: 'autumn',
    labelEs: 'Otoño',
    hintEs: 'Tonos ámbar, ocre y hojas caídas',
    swatchGradient: 'linear-gradient(135deg, #9A3412 0%, #F59E0B 100%)',
    enPhrase: 'autumn season transformation with amber and crimson leaves covering trees and ground',
    esPhrase: 'transformación otoñal con hojas ámbar y carmesí cubriendo árboles y suelo',
  },
  {
    id: 'winter',
    labelEs: 'Invierno',
    hintEs: 'Vegetación invernal y tonos fríos',
    swatchGradient: 'linear-gradient(135deg, #334155 0%, #CBD5E1 100%)',
    enPhrase: 'winter landscape with crisp cold air and dormant winter vegetation',
    esPhrase: 'paisaje invernal con aire frío y vegetación latente de invierno',
  },
];

export interface WeatherOption {
  id: WeatherId;
  labelEs: string;
  hintEs: string;
  accentHex: string;
  enPhrase: string;
  esPhrase: string;
}

export const WEATHER_OPTIONS: WeatherOption[] = [
  {
    id: 'rain',
    labelEs: 'Lluvia',
    hintEs: 'Lluvia fina y superficies húmedas',
    accentHex: '#60A5FA',
    enPhrase: 'steady rainfall with wet reflective surfaces and rain droplets in the air',
    esPhrase: 'lluvia constante con superficies húmedas reflectantes y gotas en el aire',
  },
  {
    id: 'snow',
    labelEs: 'Nieve',
    hintEs: 'Manto de nieve en suelo y copas',
    accentHex: '#E2E8F0',
    enPhrase: 'snow covering the ground and trees with gentle falling snowflakes',
    esPhrase: 'nieve cubriendo el suelo y los árboles con suaves copos cayendo',
  },
  {
    id: 'fog',
    labelEs: 'Niebla',
    hintEs: 'Bruma volumétrica en profundidad',
    accentHex: '#94A3B8',
    enPhrase: 'volumetric fog drifting through the scene with layered atmospheric haze',
    esPhrase: 'niebla volumétrica densa con capas de bruma atmosférica en profundidad',
  },
  {
    id: 'frost',
    labelEs: 'Escarcha',
    hintEs: 'Cristales helados y bordes fríos',
    accentHex: '#93C5FD',
    enPhrase: 'delicate crystalline frost coating surfaces, branches, and edges',
    esPhrase: 'escarcha cristalina cubriendo superficies, ramas y bordes',
  },
];

export interface LightingOption {
  id: LightingId;
  labelEs: string;
  hintEs: string;
  kelvinLabel: string;
  swatchGradient: string;
  enPhrase: string;
  esPhrase: string;
}

export const LIGHTING_OPTIONS: LightingOption[] = [
  {
    id: 'golden_hour',
    labelEs: 'Hora dorada',
    hintEs: 'Luz rasante cálida ámbar',
    kelvinLabel: '3200K',
    swatchGradient: 'linear-gradient(135deg, #B45309 0%, #FBBF24 100%)',
    enPhrase: 'warm golden hour sunlight casting a rich amber glow',
    esPhrase: 'luz cálida de hora dorada con resplandor ámbar intenso',
  },
  {
    id: 'blue_hour',
    labelEs: 'Hora azul',
    hintEs: 'Crepúsculo profundo cobalto',
    kelvinLabel: '7800K',
    swatchGradient: 'linear-gradient(135deg, #1E3A8A 0%, #60A5FA 100%)',
    enPhrase: 'deep blue hour twilight illumination with cool cobalt ambient tones',
    esPhrase: 'iluminación crepuscular de hora azul con tonos cobalto fríos',
  },
  {
    id: 'harsh_sun',
    labelEs: 'Sol intenso',
    hintEs: 'Luz directa de alto contraste',
    kelvinLabel: '5600K',
    swatchGradient: 'linear-gradient(135deg, #D97706 0%, #FEF3C7 100%)',
    enPhrase: 'intense direct sunlight with crisp highlights and high dynamic contrast',
    esPhrase: 'luz solar intensa directa con altas luces nítidas y contraste marcado',
  },
  {
    id: 'backlight',
    labelEs: 'Contraluz',
    hintEs: 'Halo de borde y siluetas',
    kelvinLabel: '4500K',
    swatchGradient: 'linear-gradient(135deg, #1F2937 0%, #F59E0B 100%)',
    enPhrase: 'dramatic backlighting creating glowing rim highlights and atmospheric bloom',
    esPhrase: 'contraluz dramático generando halos luminosos en los contornos',
  },
  {
    id: 'overcast',
    labelEs: 'Luz nublada',
    hintEs: 'Iluminación suave y difusa',
    kelvinLabel: '6500K',
    swatchGradient: 'linear-gradient(135deg, #475569 0%, #94A3B8 100%)',
    enPhrase: 'soft overcast diffused lighting with balanced even exposure',
    esPhrase: 'iluminación nublada suave y difusa con exposición equilibrada',
  },
];

export interface StyleOption {
  id: StyleId;
  labelEs: string;
  enPrefix: string;
  enSuffix: string;
  esPrefix: string;
  esSuffix: string;
}

export const STYLE_OPTIONS: StyleOption[] = [
  {
    id: 'cinematic',
    labelEs: 'Cinematográfico',
    enPrefix: 'Cinematic',
    enSuffix: 'photorealistic style, subtle filmic color grading',
    esPrefix: 'Estilo cinematográfico,',
    esSuffix: 'acabado fotorrealista, etalonaje fílmico sutil',
  },
  {
    id: 'photorealistic',
    labelEs: 'Fotorrealista',
    enPrefix: 'Photorealistic',
    enSuffix: 'photorealistic style, natural optical realism',
    esPrefix: 'Fotografía ultrarrealista,',
    esSuffix: 'estilo fotorrealista, realismo óptico natural',
  },
  {
    id: 'editorial_35mm',
    labelEs: 'Editorial 35mm',
    enPrefix: 'Editorial 35mm photograph of',
    enSuffix: 'Leica 35mm lens look, organic grain texture',
    esPrefix: 'Fotografía editorial de 35mm,',
    esSuffix: 'estética de lente 35mm, grano orgánico sutil',
  },
  {
    id: 'fine_art',
    labelEs: 'Bellas Artes',
    enPrefix: 'Fine art landscape photograph of',
    enSuffix: 'gallery print aesthetic, rich tonal depth',
    esPrefix: 'Fotografía artística de gran formato,',
    esSuffix: 'estética de exposición, rica profundidad tonal',
  },
];

export const DEFAULT_CONFIG: PromptConfig = {
  sceneId: 'alpine_peaks',
  subjectEn: SCENE_TEMPLATES[0].defaultSubjectEn,
  subjectEs: SCENE_TEMPLATES[0].defaultSubjectEs,
  season: 'winter',
  weather: ['snow', 'fog'],
  lighting: 'overcast',
  lightIntensity: 55,
  shadowAngle: 135,
  shadowElevation: 35,
  preservationEnabled: true,
  preservationEn: SCENE_TEMPLATES[0].defaultPreservationEn,
  preservationEs: SCENE_TEMPLATES[0].defaultPreservationEs,
  style: 'cinematic',
  resolution8k: true,
  language: 'en',
};

export const CURATED_DEFAULT_PRESETS: SavedPreset[] = [
  {
    id: 'preset-winter-fog',
    name: 'Invierno alpino con niebla',
    createdAt: '2026-12-01T10:00:00Z',
    isDefault: true,
    config: { ...DEFAULT_CONFIG },
  },
  {
    id: 'preset-golden-street',
    name: 'Hora dorada en otoño',
    createdAt: '2026-12-01T10:05:00Z',
    isDefault: true,
    config: {
      sceneId: 'european_street',
      subjectEn: SCENE_TEMPLATES[1].defaultSubjectEn,
      subjectEs: SCENE_TEMPLATES[1].defaultSubjectEs,
      season: 'autumn',
      weather: [],
      lighting: 'golden_hour',
      lightIntensity: 84,
      shadowAngle: 245,
      shadowElevation: 18,
      preservationEnabled: true,
      preservationEn: SCENE_TEMPLATES[1].defaultPreservationEn,
      preservationEs: SCENE_TEMPLATES[1].defaultPreservationEs,
      style: 'editorial_35mm',
      resolution8k: true,
      language: 'en',
    },
  },
  {
    id: 'preset-blue-rain',
    name: 'Lluvia en hora azul',
    createdAt: '2026-12-01T10:10:00Z',
    isDefault: true,
    config: {
      sceneId: 'modern_villa',
      subjectEn: SCENE_TEMPLATES[2].defaultSubjectEn,
      subjectEs: SCENE_TEMPLATES[2].defaultSubjectEs,
      season: 'none',
      weather: ['rain', 'fog'],
      lighting: 'blue_hour',
      lightIntensity: 40,
      shadowAngle: 310,
      shadowElevation: 28,
      preservationEnabled: true,
      preservationEn: SCENE_TEMPLATES[2].defaultPreservationEn,
      preservationEs: SCENE_TEMPLATES[2].defaultPreservationEs,
      style: 'cinematic',
      resolution8k: true,
      language: 'en',
    },
  },
  {
    id: 'preset-frost-backlight',
    name: 'Escarcha y contraluz matinal',
    createdAt: '2026-12-01T10:15:00Z',
    isDefault: true,
    config: {
      sceneId: 'oak_meadow',
      subjectEn: SCENE_TEMPLATES[3].defaultSubjectEn,
      subjectEs: SCENE_TEMPLATES[3].defaultSubjectEs,
      season: 'winter',
      weather: ['frost', 'fog'],
      lighting: 'backlight',
      lightIntensity: 78,
      shadowAngle: 180,
      shadowElevation: 15,
      preservationEnabled: true,
      preservationEn: SCENE_TEMPLATES[3].defaultPreservationEn,
      preservationEs: SCENE_TEMPLATES[3].defaultPreservationEs,
      style: 'fine_art',
      resolution8k: true,
      language: 'en',
    },
  },
];
