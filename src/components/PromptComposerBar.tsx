import React, { useState } from 'react';
import { BookmarkPlus, Check, Copy, History, RotateCcw } from 'lucide-react';
import { PromptLanguage } from '../types/prompt';

interface PromptComposerBarProps {
  promptText: string;
  language: PromptLanguage;
  summaryLabel: string;
  copiedJustNow: boolean;
  autoCopyEnabled: boolean;
  autoCopyBlocked: boolean;
  onToggleAutoCopy: () => void;
  onChangeLanguage: (lang: PromptLanguage) => void;
  onCopyPrompt: () => void;
  onSaveToHistory: () => void;
  onSavePreset: (name: string) => void;
  onResetConfig: () => void;
}

export const PromptComposerBar: React.FC<PromptComposerBarProps> = ({
  promptText,
  language,
  summaryLabel,
  copiedJustNow,
  autoCopyEnabled,
  autoCopyBlocked,
  onToggleAutoCopy,
  onChangeLanguage,
  onCopyPrompt,
  onSaveToHistory,
  onSavePreset,
  onResetConfig,
}) => {
  const [isSavingPreset, setIsSavingPreset] = useState(false);
  const [presetName, setPresetName] = useState('');
  const [presetSavedFeedback, setPresetSavedFeedback] = useState(false);

  const handleConfirmSavePreset = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = presetName.trim();
    if (!trimmed) return;
    onSavePreset(trimmed);
    setPresetName('');
    setIsSavingPreset(false);
    setPresetSavedFeedback(true);
    setTimeout(() => setPresetSavedFeedback(false), 2000);
  };

  return (
    <section
      aria-label="Prompt generado"
      className="rounded-xl border border-white/[0.08] bg-[#15171C] p-5 space-y-4"
    >
      {/* Top row: Header + Language Segmented Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-display text-base font-semibold text-white">
              Prompt resultante
            </h2>
            {autoCopyEnabled && (
              <span className="text-xs text-[#E5A93B]">
                {autoCopyBlocked
                  ? '· Pulsa copiar para autorizar portapapeles'
                  : copiedJustNow
                  ? '· Copiado al portapapeles'
                  : '· Auto-copia activa'}
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-400 mt-0.5 font-mono tabular-nums">
            {summaryLabel}
          </p>
        </div>

        {/* Language Toggle + Auto-copy Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleAutoCopy}
            aria-pressed={autoCopyEnabled}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              autoCopyEnabled
                ? 'border-[#E5A93B]/50 bg-[#E5A93B]/10 text-[#E5A93B]'
                : 'border-white/[0.08] bg-[#0D0E11] text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {autoCopyEnabled ? 'Auto-copiar: Sí' : 'Auto-copiar: No'}
          </button>

          <div
            className="inline-flex items-center rounded-lg border border-white/[0.08] bg-[#0D0E11] p-1"
            role="group"
            aria-label="Idioma del prompt"
          >
            <button
              type="button"
              onClick={() => onChangeLanguage('en')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                language === 'en'
                  ? 'bg-[#E5A93B] text-[#0D0E11] font-semibold'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              English (EN)
            </button>
            <button
              type="button"
              onClick={() => onChangeLanguage('es')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                language === 'es'
                  ? 'bg-[#E5A93B] text-[#0D0E11] font-semibold'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Español (ES)
            </button>
          </div>
        </div>
      </div>

      {/* Prompt Display Box */}
      <div className="rounded-lg border border-white/[0.07] bg-[#0D0E11] p-4">
        <p className="text-sm sm:text-[15px] leading-relaxed text-zinc-100 select-all">
          {promptText}
        </p>
      </div>

      {/* Inline Save Preset Form */}
      {isSavingPreset && (
        <form
          onSubmit={handleConfirmSavePreset}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1"
        >
          <input
            type="text"
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            placeholder="Nombre de la configuración (ej. Atardecer lluvioso)"
            autoFocus
            maxLength={60}
            className="flex-1 rounded-lg border border-white/15 bg-[#0D0E11] px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-[#E5A93B] focus:outline-none"
          />
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={!presetName.trim()}
              className="rounded-lg bg-[#E5A93B] px-4 py-2 text-xs font-semibold text-[#0D0E11] transition-opacity hover:opacity-90 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Confirmar
            </button>
            <button
              type="button"
              onClick={() => {
                setIsSavingPreset(false);
                setPresetName('');
              }}
              className="rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-zinc-300 hover:bg-white/[0.05] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {/* Action Buttons Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onCopyPrompt}
            className="inline-flex items-center gap-2 rounded-lg bg-[#E5A93B] px-4 py-2 text-xs font-semibold text-[#0D0E11] transition-colors hover:bg-[#eab653] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedJustNow ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                Copiado al portapapeles
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                Copiar prompt
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsSavingPreset((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.07] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookmarkPlus className="h-4 w-4 text-[#E5A93B]" aria-hidden="true" />
            {presetSavedFeedback ? 'Configuración guardada' : 'Guardar configuración'}
          </button>

          <button
            type="button"
            onClick={onSaveToHistory}
            className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.07] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <History className="h-4 w-4 text-zinc-400" aria-hidden="true" />
            Registrar en historial
          </button>
        </div>

        <button
          type="button"
          onClick={onResetConfig}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-zinc-400 transition-colors hover:text-zinc-200 hover:bg-white/[0.04] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Restablecer
        </button>
      </div>
    </section>
  );
};
