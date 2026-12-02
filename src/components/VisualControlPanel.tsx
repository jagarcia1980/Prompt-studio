import React from 'react';
import {
  Cloud,
  CloudFog,
  CloudRain,
  Snowflake,
  Sun,
  Sunset,
  Moon,
  Sunrise,
  Wind,
  ShieldCheck,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import {
  LIGHTING_OPTIONS,
  SEASON_OPTIONS,
  STYLE_OPTIONS,
  WEATHER_OPTIONS,
} from '../data/presetsAndScenes';
import { LightingId, PromptConfig, SeasonId, StyleId, WeatherId } from '../types/prompt';
import { LightAngleCompass } from './LightAngleCompass';

interface VisualControlPanelProps {
  config: PromptConfig;
  isDescribingImage?: boolean;
  describeError?: string | null;
  onReanalyzeImage?: () => void;
  onUpdateConfig: (patch: Partial<PromptConfig>) => void;
  onToggleWeather: (weatherId: WeatherId) => void;
}

function renderWeatherIcon(id: WeatherId, active: boolean) {
  const cls = `h-4 w-4 shrink-0 ${active ? 'text-[#E5A93B]' : 'text-zinc-400'}`;
  switch (id) {
    case 'rain':
      return <CloudRain className={cls} aria-hidden="true" />;
    case 'snow':
      return <Snowflake className={cls} aria-hidden="true" />;
    case 'fog':
      return <CloudFog className={cls} aria-hidden="true" />;
    case 'frost':
      return <Wind className={cls} aria-hidden="true" />;
  }
}

function renderLightingIcon(id: LightingId, active: boolean) {
  const cls = `h-4 w-4 shrink-0 ${active ? 'text-[#E5A93B]' : 'text-zinc-400'}`;
  switch (id) {
    case 'golden_hour':
      return <Sunset className={cls} aria-hidden="true" />;
    case 'blue_hour':
      return <Moon className={cls} aria-hidden="true" />;
    case 'harsh_sun':
      return <Sun className={cls} aria-hidden="true" />;
    case 'backlight':
      return <Sunrise className={cls} aria-hidden="true" />;
    case 'overcast':
      return <Cloud className={cls} aria-hidden="true" />;
  }
}

export const VisualControlPanel: React.FC<VisualControlPanelProps> = ({
  config,
  isDescribingImage = false,
  describeError = null,
  onReanalyzeImage,
  onUpdateConfig,
  onToggleWeather,
}) => {
  return (
    <aside className="rounded-xl border border-white/[0.08] bg-[#15171C] divide-y divide-white/[0.08]">
      {/* 1. Estación del año */}
      <div className="p-5 space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-sm font-semibold text-white">
            Estación del año
          </h2>
          <span className="text-xs text-zinc-400">
            {SEASON_OPTIONS.find((s) => s.id === config.season)?.labelEs}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {SEASON_OPTIONS.map((season) => {
            const active = config.season === season.id;
            return (
              <button
                key={season.id}
                type="button"
                onClick={() => onUpdateConfig({ season: season.id as SeasonId })}
                className={`group flex flex-col items-start gap-2 rounded-lg border p-2.5 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-[#E5A93B] bg-[#E5A93B]/10'
                    : 'border-white/[0.07] bg-[#0D0E11]/60 hover:border-white/20 hover:bg-white/[0.04]'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span
                    className="h-2.5 w-6 rounded-sm shrink-0"
                    style={{ background: season.swatchGradient }}
                    aria-hidden="true"
                  />
                </div>
                <div className="min-w-0 w-full">
                  <div
                    className={`text-xs font-semibold truncate ${
                      active ? 'text-[#E5A93B]' : 'text-zinc-200'
                    }`}
                  >
                    {season.labelEs}
                  </div>
                  <div className="text-[11px] text-zinc-400 truncate mt-0.5">
                    {season.hintEs}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Clima y atmósfera (Multi-toggle) */}
      <div className="p-5 space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-sm font-semibold text-white">
            Fenómenos atmosféricos
          </h2>
          <span className="text-xs text-zinc-400">Combinables</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {WEATHER_OPTIONS.map((weather) => {
            const active = config.weather.includes(weather.id);
            return (
              <button
                key={weather.id}
                type="button"
                onClick={() => onToggleWeather(weather.id)}
                aria-pressed={active}
                className={`flex items-start gap-2.5 rounded-lg border p-2.5 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-[#E5A93B] bg-[#E5A93B]/10'
                    : 'border-white/[0.07] bg-[#0D0E11]/60 hover:border-white/20 hover:bg-white/[0.04]'
                }`}
              >
                <div className="mt-0.5">{renderWeatherIcon(weather.id, active)}</div>
                <div className="min-w-0">
                  <div
                    className={`text-xs font-semibold ${
                      active ? 'text-[#E5A93B]' : 'text-zinc-200'
                    }`}
                  >
                    {weather.labelEs}
                  </div>
                  <div className="text-[11px] text-zinc-400 truncate mt-0.5">
                    {weather.hintEs}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Condición de iluminación */}
      <div className="p-5 space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-sm font-semibold text-white">
            Iluminación y hora del día
          </h2>
          <span className="text-xs font-mono tabular-nums text-zinc-400">
            {LIGHTING_OPTIONS.find((l) => l.id === config.lighting)?.kelvinLabel}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {LIGHTING_OPTIONS.map((light) => {
            const active = config.lighting === light.id;
            return (
              <button
                key={light.id}
                type="button"
                onClick={() => onUpdateConfig({ lighting: light.id })}
                className={`flex items-center gap-3 rounded-lg border p-2.5 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-[#E5A93B] bg-[#E5A93B]/10'
                    : 'border-white/[0.07] bg-[#0D0E11]/60 hover:border-white/20 hover:bg-white/[0.04]'
                }`}
              >
                <span
                  className="h-8 w-2 rounded-sm shrink-0"
                  style={{ background: light.swatchGradient }}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-semibold truncate ${
                        active ? 'text-[#E5A93B]' : 'text-zinc-200'
                      }`}
                    >
                      {light.labelEs}
                    </span>
                    {renderLightingIcon(light.id, active)}
                  </div>
                  <div className="text-[11px] text-zinc-400 truncate mt-0.5">
                    {light.hintEs} · {light.kelvinLabel}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Intensidad y Ángulo de sombra */}
      <div className="p-5 space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-sm font-semibold text-white">
            Intensidad y dirección de sombra
          </h2>
          <span className="text-xs text-zinc-400">Brújula solar 360°</span>
        </div>

        <LightAngleCompass
          shadowAngle={config.shadowAngle}
          shadowElevation={config.shadowElevation}
          lightIntensity={config.lightIntensity}
          onChangeAngle={(shadowAngle) => onUpdateConfig({ shadowAngle })}
          onChangeElevation={(shadowElevation) => onUpdateConfig({ shadowElevation })}
          onChangeIntensity={(lightIntensity) => onUpdateConfig({ lightIntensity })}
        />
      </div>

      {/* 5. Sujeto, Estilo y Preservación */}
      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-sm font-semibold text-white">
            Sujeto, estilo y fidelidad
          </h2>
          <button
            type="button"
            onClick={() => onUpdateConfig({ resolution8k: !config.resolution8k })}
            aria-pressed={config.resolution8k}
            className={`px-2.5 py-1 text-xs font-mono rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              config.resolution8k
                ? 'border-[#E5A93B] bg-[#E5A93B]/15 text-[#E5A93B]'
                : 'border-white/10 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            8K
          </button>
        </div>

        {/* Style segmented grid */}
        <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-white/[0.07] bg-[#0D0E11] p-1">
          {STYLE_OPTIONS.map((st) => {
            const active = config.style === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => onUpdateConfig({ style: st.id as StyleId })}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap truncate cursor-pointer ${
                  active
                    ? 'bg-white/[0.1] text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {st.labelEs}
              </button>
            );
          })}
        </div>

        {/* Subject input in active prompt language */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label className="block text-xs font-medium text-zinc-300">
              {config.language === 'en'
                ? 'Descripción de la escena (EN)'
                : 'Descripción de la escena (ES)'}
            </label>

            {isDescribingImage ? (
              <span className="inline-flex items-center gap-1.5 text-[11px] text-[#E5A93B]">
                <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                Analizando foto...
              </span>
            ) : (
              config.customImageUrl &&
              onReanalyzeImage && (
                <button
                  type="button"
                  onClick={onReanalyzeImage}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#E5A93B] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" aria-hidden="true" />
                  Reanalizar imagen
                </button>
              )
            )}
          </div>
          <input
            type="text"
            value={config.language === 'en' ? config.subjectEn : config.subjectEs}
            onChange={(e) =>
              onUpdateConfig(
                config.language === 'en'
                  ? { subjectEn: e.target.value }
                  : { subjectEs: e.target.value }
              )
            }
            placeholder={
              isDescribingImage
                ? 'Generando descripción automática de la escena...'
                : config.language === 'en'
                ? 'e.g. mountain landscape with pine trees'
                : 'ej. paisaje de montaña con pinos'
            }
            className={`w-full rounded-lg border bg-[#0D0E11] px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#E5A93B] focus:outline-none ${
              isDescribingImage ? 'border-[#E5A93B]/45' : 'border-white/[0.08]'
            }`}
          />
          {describeError && (
            <p className="mt-1.5 text-[11px] text-red-400 leading-snug">
              {describeError}
            </p>
          )}
        </div>

        {/* Preservation rules */}
        <div className="space-y-2.5">
          <div className="rounded-lg border border-white/[0.07] bg-[#0D0E11] px-3 py-2.5 text-xs text-zinc-300 leading-relaxed">
            <div className="flex items-center gap-1.5 font-medium text-[#E5A93B] mb-1">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Preservación estricta siempre activa
            </div>
            <p className="text-[11px] text-zinc-400">
              Todos los prompts incluyen instrucciones para mantener rostros, rasgos físicos, poses y posturas de las personas, así como estructuras, edificios, carteles, rótulos y nombres de comercios o calles.
            </p>
          </div>

          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-xs font-medium text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={config.preservationEnabled}
                onChange={(e) =>
                  onUpdateConfig({ preservationEnabled: e.target.checked })
                }
                className="h-4 w-4 rounded border-white/20 bg-[#0D0E11] accent-[#E5A93B]"
              />
              Añadir detalle adicional de silueta / escena
            </label>
          </div>

          {config.preservationEnabled && (
            <input
              type="text"
              value={
                config.language === 'en' ? config.preservationEn : config.preservationEs
              }
              onChange={(e) =>
                onUpdateConfig(
                  config.language === 'en'
                    ? { preservationEn: e.target.value }
                    : { preservationEs: e.target.value }
                )
              }
              placeholder={
                config.language === 'en'
                  ? 'maintaining the mountain silhouettes, houses and trees of the original image'
                  : 'manteniendo las siluetas de las montañas, edificios y árboles de la imagen original'
              }
              className="w-full rounded-lg border border-white/[0.08] bg-[#0D0E11] px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#E5A93B] focus:outline-none"
            />
          )}
        </div>
      </div>
    </aside>
  );
};
