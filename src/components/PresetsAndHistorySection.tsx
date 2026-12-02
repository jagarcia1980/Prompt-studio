import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Check, Copy, RotateCcw, Search, Trash2 } from 'lucide-react';
import { LIGHTING_OPTIONS, SEASON_OPTIONS } from '../data/presetsAndScenes';
import { HistoryItem, PromptConfig, SavedPreset } from '../types/prompt';
import { buildSummaryLabel } from '../utils/promptBuilder';

interface PresetsAndHistorySectionProps {
  presets: SavedPreset[];
  history: HistoryItem[];
  onApplyConfig: (config: PromptConfig) => void;
  onDeletePreset: (id: string) => void;
  onRestoreDefaultPresets: () => void;
  onCopyHistoryPrompt: (item: HistoryItem) => void;
  onDeleteHistoryItem: (id: string) => void;
  onClearHistory: () => void;
}

function getPresetGradient(config: PromptConfig): string {
  const season = SEASON_OPTIONS.find((s) => s.id === config.season);
  const lighting = LIGHTING_OPTIONS.find((l) => l.id === config.lighting);
  if (lighting && season && season.id !== 'none') {
    return `linear-gradient(110deg, ${
      season.id === 'winter'
        ? '#334155'
        : season.id === 'autumn'
        ? '#9A3412'
        : season.id === 'spring'
        ? '#3F624D'
        : '#2D6A4F'
    } 0%, ${
      lighting.id === 'golden_hour'
        ? '#E5A93B'
        : lighting.id === 'blue_hour'
        ? '#2563EB'
        : lighting.id === 'harsh_sun'
        ? '#FDE68A'
        : lighting.id === 'backlight'
        ? '#D97706'
        : '#64748B'
    } 100%)`;
  }
  return lighting?.swatchGradient ?? 'linear-gradient(110deg, #334155 0%, #64748B 100%)';
}

function formatTime(iso: string): string {
  try {
    const date = new Date(iso);
    return date.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export const PresetsAndHistorySection: React.FC<PresetsAndHistorySectionProps> = ({
  presets,
  history,
  onApplyConfig,
  onDeletePreset,
  onRestoreDefaultPresets,
  onCopyHistoryPrompt,
  onDeleteHistoryItem,
  onClearHistory,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);

  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return history;
    return history.filter(
      (item) =>
        item.prompt.toLowerCase().includes(q) ||
        item.summaryLabel.toLowerCase().includes(q)
    );
  }, [history, searchQuery]);

  const handleCopyItem = (item: HistoryItem) => {
    onCopyHistoryPrompt(item);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId((curr) => (curr === item.id ? null : curr)), 1600);
  };

  return (
    <div className="space-y-12 border-t border-white/[0.08] pt-10">
      {/* Saved Custom & Curated Presets */}
      <section id="presets" className="scroll-mt-20 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-white">
              Configuraciones guardadas
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Aplica al instante tus combinaciones favoritas de estación, clima e iluminación.
            </p>
          </div>

          <button
            type="button"
            onClick={onRestoreDefaultPresets}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/[0.05] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
            Restaurar ejemplos base
          </button>
        </div>

        {presets.length === 0 ? (
          <div className="rounded-xl border border-white/[0.08] bg-[#15171C] p-8 text-center">
            <p className="text-sm text-zinc-300">
              No tienes configuraciones guardadas en este momento.
            </p>
            <p className="text-xs text-zinc-500 mt-1">
              Ajusta los controles en el estudio y pulsa &ldquo;Guardar configuración&rdquo;.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {presets.map((preset) => (
              <article
                key={preset.id}
                className="flex flex-col justify-between overflow-hidden rounded-xl border border-white/[0.08] bg-[#15171C] transition-colors hover:border-white/20"
              >
                <div>
                  {/* Visual atmosphere color bar */}
                  <div
                    className="h-3 w-full"
                    style={{ background: getPresetGradient(preset.config) }}
                    aria-hidden="true"
                  />
                  <div className="p-4 space-y-1.5">
                    <h3 className="font-display text-sm font-semibold text-white truncate">
                      {preset.name}
                    </h3>
                    <p className="text-xs text-zinc-400 font-mono tabular-nums leading-relaxed">
                      {buildSummaryLabel(preset.config)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-white/[0.06] px-4 py-2.5">
                  <button
                    type="button"
                    onClick={() => onApplyConfig(preset.config)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#E5A93B] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Aplicar al estudio
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeletePreset(preset.id)}
                    aria-label={`Eliminar configuración ${preset.name}`}
                    className="rounded-md p-1.5 text-zinc-500 transition-colors hover:bg-white/[0.06] hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Recent Prompt History */}
      <section id="historial" className="scroll-mt-20 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-white">
              Historial de prompts recientes
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Cada prompt copiado o registrado queda guardado localmente para reutilizarlo o recuperar sus ajustes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filtrar historial..."
                className="w-52 rounded-lg border border-white/[0.08] bg-[#15171C] py-1.5 pl-8 pr-3 text-xs text-zinc-200 placeholder:text-zinc-500 focus:border-[#E5A93B] focus:outline-none"
              />
            </div>

            {history.length > 0 && (
              <>
                {!confirmClearHistory ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClearHistory(true)}
                    className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/[0.05] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Vaciar historial
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onClearHistory();
                        setConfirmClearHistory(false);
                      }}
                      className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Confirmar vaciado
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearHistory(false)}
                      className="rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-white/[0.05] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="rounded-xl border border-white/[0.08] bg-[#15171C] p-8 text-center">
            <p className="text-sm text-zinc-300">
              {history.length === 0
                ? 'Aún no hay prompts en el historial.'
                : 'No se encontraron prompts que coincidan con tu búsqueda.'}
            </p>
            <p className="text-xs text-zinc-500 mt-1">
              {history.length === 0
                ? 'Pulsa "Copiar prompt" o "Registrar en historial" en el estudio para guardar tu primer prompt.'
                : 'Prueba con otro término como "winter", "golden hour" o "niebla".'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.07] overflow-hidden rounded-xl border border-white/[0.08] bg-[#15171C]">
            {filteredHistory.map((item) => {
              const isCopied = copiedId === item.id;
              return (
                <div
                  key={item.id}
                  className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 transition-colors hover:bg-white/[0.02]"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 font-mono tabular-nums">
                      <span>{formatTime(item.timestamp)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.summaryLabel}</span>
                    </div>
                    <p className="text-sm text-zinc-100 leading-relaxed break-words">
                      {item.prompt}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopyItem(item)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#E5A93B]" aria-hidden="true" />
                          Copiado
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          Copiar
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onApplyConfig(item.config)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.07] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#E5A93B] hover:text-[#0D0E11] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Cargar ajustes
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteHistoryItem(item.id)}
                      aria-label="Eliminar elemento del historial"
                      className="rounded-md p-1.5 text-zinc-500 transition-colors hover:bg-white/[0.06] hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
