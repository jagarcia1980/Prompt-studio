import {
  LIGHTING_OPTIONS,
  SEASON_OPTIONS,
  STYLE_OPTIONS,
  WEATHER_OPTIONS,
} from '../data/presetsAndScenes';
import { PromptConfig, PromptLanguage } from '../types/prompt';

function getCompassCardinalEn(angle: number): string {
  const norm = ((angle % 360) + 360) % 360;
  if (norm >= 337.5 || norm < 22.5) return 'north';
  if (norm < 67.5) return 'northeast';
  if (norm < 112.5) return 'east';
  if (norm < 157.5) return 'southeast';
  if (norm < 202.5) return 'south';
  if (norm < 247.5) return 'southwest';
  if (norm < 292.5) return 'west';
  return 'northwest';
}

function getCompassCardinalEs(angle: number): string {
  const norm = ((angle % 360) + 360) % 360;
  if (norm >= 337.5 || norm < 22.5) return 'norte';
  if (norm < 67.5) return 'noreste';
  if (norm < 112.5) return 'este';
  if (norm < 157.5) return 'sureste';
  if (norm < 202.5) return 'sur';
  if (norm < 247.5) return 'suroeste';
  if (norm < 292.5) return 'oeste';
  return 'noroeste';
}

function getIntensityDescriptor(intensity: number, lang: PromptLanguage): string {
  if (lang === 'en') {
    if (intensity <= 30) return `subdued low-key light intensity (${intensity}%)`;
    if (intensity <= 60) return `balanced ambient light intensity (${intensity}%)`;
    if (intensity <= 85) return `bright luminous intensity (${intensity}%)`;
    return `high-output radiant light intensity (${intensity}%)`;
  }
  if (intensity <= 30) return `intensidad de luz tenue y contenida (${intensity}%)`;
  if (intensity <= 60) return `intensidad lumínica equilibrada (${intensity}%)`;
  if (intensity <= 85) return `intensidad luminosa brillante (${intensity}%)`;
  return `intensidad lumínica radiante de alta energía (${intensity}%)`;
}

function getShadowDescriptor(
  angle: number,
  elevation: number,
  isOvercast: boolean,
  lang: PromptLanguage
): string {
  const roundedAngle = Math.round(angle);
  const castDirection = (roundedAngle + 180) % 360;
  if (lang === 'en') {
    const dirName = getCompassCardinalEn(castDirection);
    if (isOvercast) {
      return `soft diffused directional shadows angled toward the ${dirName} (${roundedAngle}° light origin)`;
    }
    if (elevation <= 25) {
      return `long dramatic low-angle shadows cast toward the ${dirName} (${roundedAngle}° azimuth, ${elevation}° elevation)`;
    }
    if (elevation <= 55) {
      return `natural medium-length shadows angled toward the ${dirName} (${roundedAngle}° azimuth, ${elevation}° elevation)`;
    }
    return `short crisp high-angle shadows cast toward the ${dirName} (${roundedAngle}° azimuth, ${elevation}° elevation)`;
  }

  const dirNameEs = getCompassCardinalEs(castDirection);
  if (isOvercast) {
    return `sombras suaves y difusas orientadas hacia el ${dirNameEs} (origen de luz a ${roundedAngle}°)`;
  }
  if (elevation <= 25) {
    return `sombras largas y dramáticas proyectadas hacia el ${dirNameEs} (acimut ${roundedAngle}°, elevación ${elevation}°)`;
  }
  if (elevation <= 55) {
    return `sombras naturales de longitud media orientadas hacia el ${dirNameEs} (acimut ${roundedAngle}°, elevación ${elevation}°)`;
  }
  return `sombras cortas y definidas en ángulo alto proyectadas hacia el ${dirNameEs} (acimut ${roundedAngle}°, elevación ${elevation}°)`;
}

export const MANDATORY_PRESERVATION_EN =
  'strictly preserving the exact faces, facial features, physical traits, body poses, and postures of all people in the original photo, keeping all architectural structures, buildings, signs, shopfronts, lettering, street names, and building names completely intact and legible';

export const MANDATORY_PRESERVATION_ES =
  'manteniendo con precisión los rostros, rasgos físicos, expresiones, poses y posturas exactas de las personas de la foto original, conservando intactas todas las estructuras, edificios y cualquier cartel, rótulo o nombre de comercios, calles o edificios';

export function buildPrompt(config: PromptConfig, overrideLang?: PromptLanguage): string {
  const lang = overrideLang ?? config.language;
  const season = SEASON_OPTIONS.find((s) => s.id === config.season);
  const lighting = LIGHTING_OPTIONS.find((l) => l.id === config.lighting);
  const style = STYLE_OPTIONS.find((st) => st.id === config.style) ?? STYLE_OPTIONS[0];
  const weatherItems = WEATHER_OPTIONS.filter((w) => config.weather.includes(w.id));

  const parts: string[] = [];

  if (lang === 'en') {
    const subject = config.subjectEn.trim() || 'photographic scene';
    const seasonTag =
      config.season !== 'none'
        ? `${config.season} `
        : '';

    parts.push(`${style.enPrefix} ${seasonTag}${subject}`);

    if (season && season.enPhrase && config.season !== 'none') {
      parts.push(season.enPhrase);
    }

    for (const w of weatherItems) {
      parts.push(w.enPhrase);
    }

    if (lighting) {
      parts.push(lighting.enPhrase);
    }

    parts.push(getIntensityDescriptor(config.lightIntensity, 'en'));
    parts.push(
      getShadowDescriptor(
        config.shadowAngle,
        config.shadowElevation,
        config.lighting === 'overcast',
        'en'
      )
    );

    if (config.resolution8k) {
      parts.push('8k resolution');
    }

    parts.push(style.enSuffix);

    if (config.preservationEnabled && config.preservationEn.trim()) {
      parts.push(config.preservationEn.trim());
    }

    parts.push(MANDATORY_PRESERVATION_EN);
  } else {
    const subject = config.subjectEs.trim() || 'escena fotográfica';
    parts.push(`${style.esPrefix} ${subject}`);

    if (season && season.esPhrase && config.season !== 'none') {
      parts.push(season.esPhrase);
    }

    for (const w of weatherItems) {
      parts.push(w.esPhrase);
    }

    if (lighting) {
      parts.push(lighting.esPhrase);
    }

    parts.push(getIntensityDescriptor(config.lightIntensity, 'es'));
    parts.push(
      getShadowDescriptor(
        config.shadowAngle,
        config.shadowElevation,
        config.lighting === 'overcast',
        'es'
      )
    );

    if (config.resolution8k) {
      parts.push('resolución 8k');
    }

    parts.push(style.esSuffix);

    if (config.preservationEnabled && config.preservationEs.trim()) {
      parts.push(config.preservationEs.trim());
    }

    parts.push(MANDATORY_PRESERVATION_ES);
  }

  return parts.filter(Boolean).join(', ');
}

export function buildSummaryLabel(config: PromptConfig): string {
  const season = SEASON_OPTIONS.find((s) => s.id === config.season)?.labelEs ?? 'Original';
  const lighting = LIGHTING_OPTIONS.find((l) => l.id === config.lighting)?.labelEs ?? '';
  const weatherNames = WEATHER_OPTIONS.filter((w) => config.weather.includes(w.id)).map(
    (w) => w.labelEs
  );

  const tokens = [
    config.language.toUpperCase(),
    season,
    ...(weatherNames.length > 0 ? [weatherNames.join(', ')] : []),
    lighting,
    `${Math.round(config.shadowAngle)}°`,
    `${Math.round(config.lightIntensity)}%`,
  ];

  return tokens.join(' · ');
}
