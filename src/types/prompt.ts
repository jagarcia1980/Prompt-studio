export type SeasonId = 'none' | 'spring' | 'summer' | 'autumn' | 'winter';

export type WeatherId = 'rain' | 'snow' | 'fog' | 'frost';

export type LightingId =
  | 'golden_hour'
  | 'blue_hour'
  | 'harsh_sun'
  | 'backlight'
  | 'overcast';

export type StyleId =
  | 'cinematic'
  | 'photorealistic'
  | 'editorial_35mm'
  | 'fine_art';

export type PromptLanguage = 'en' | 'es';

export interface SceneTemplate {
  id: string;
  nameEs: string;
  categoryEs: string;
  imageUrl: string;
  defaultSubjectEn: string;
  defaultSubjectEs: string;
  defaultPreservationEn: string;
  defaultPreservationEs: string;
}

export interface PromptConfig {
  sceneId: string;
  customImageUrl?: string;
  subjectEn: string;
  subjectEs: string;
  season: SeasonId;
  weather: WeatherId[];
  lighting: LightingId;
  lightIntensity: number; // 10 to 100
  shadowAngle: number; // 0 to 360 degrees (direction light comes from)
  shadowElevation: number; // 10 to 85 degrees (height of light source)
  preservationEnabled: boolean;
  preservationEn: string;
  preservationEs: string;
  style: StyleId;
  resolution8k: boolean;
  language: PromptLanguage;
}

export interface SavedPreset {
  id: string;
  name: string;
  createdAt: string;
  isDefault?: boolean;
  config: PromptConfig;
}

export interface HistoryItem {
  id: string;
  timestamp: string;
  prompt: string;
  language: PromptLanguage;
  summaryLabel: string;
  config: PromptConfig;
}
