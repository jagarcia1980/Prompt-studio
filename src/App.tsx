import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CURATED_DEFAULT_PRESETS,
  DEFAULT_CONFIG,
  SCENE_TEMPLATES,
} from './data/presetsAndScenes';
import { AtmosphericCanvas } from './components/AtmosphericCanvas';
import { PresetsAndHistorySection } from './components/PresetsAndHistorySection';
import { PromptComposerBar } from './components/PromptComposerBar';
import { VisualControlPanel } from './components/VisualControlPanel';
import {
  HistoryItem,
  PromptConfig,
  PromptLanguage,
  SavedPreset,
  SceneTemplate,
  WeatherId,
} from './types/prompt';
import { describeImageWithGemini } from './utils/imageDescribe';
import { buildPrompt, buildSummaryLabel } from './utils/promptBuilder';

const STORAGE_KEYS = {
  presets: 'lumiere_studio_presets_v1',
  history: 'lumiere_studio_history_v1',
  activeConfig: 'lumiere_studio_active_config_v1',
};

function loadInitialPresets(): SavedPreset[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.presets);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fallback to curated starter presets
  }
  return CURATED_DEFAULT_PRESETS;
}

function loadInitialHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.history);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fallback to starter history entry
  }
  const initialPrompt = buildPrompt(DEFAULT_CONFIG);
  return [
    {
      id: 'hist-initial-winter',
      timestamp: new Date().toISOString(),
      prompt: initialPrompt,
      language: DEFAULT_CONFIG.language,
      summaryLabel: buildSummaryLabel(DEFAULT_CONFIG),
      config: { ...DEFAULT_CONFIG },
    },
  ];
}

function loadInitialConfig(): PromptConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.activeConfig);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.lighting) {
        return { ...DEFAULT_CONFIG, ...parsed };
      }
    }
  } catch {
    // Fallback to default config
  }
  return DEFAULT_CONFIG;
}

function sanitizeConfigForStorage(cfg: PromptConfig): PromptConfig {
  const { customImageUrl: _ignored, ...rest } = cfg;
  return { ...rest, weather: [...cfg.weather] };
}

export default function App() {
  const [config, setConfig] = useState<PromptConfig>(loadInitialConfig);
  const [presets, setPresets] = useState<SavedPreset[]>(loadInitialPresets);
  const [history, setHistory] = useState<HistoryItem[]>(loadInitialHistory);
  const [copiedJustNow, setCopiedJustNow] = useState(false);
  const [autoCopyEnabled, setAutoCopyEnabled] = useState(true);
  const [autoCopyBlocked, setAutoCopyBlocked] = useState(false);
  const [isDescribingImage, setIsDescribingImage] = useState(false);
  const [describeError, setDescribeError] = useState<string | null>(null);
  const describeSeqRef = useRef(0);

  // Sync persistent browser state (omitting large uploaded data URLs to stay well within localStorage limits)
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.activeConfig,
        JSON.stringify(sanitizeConfigForStorage(config))
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [config]);

  useEffect(() => {
    try {
      const sanitizedPresets = presets.map((p) => ({
        ...p,
        config: sanitizeConfigForStorage(p.config),
      }));
      localStorage.setItem(STORAGE_KEYS.presets, JSON.stringify(sanitizedPresets));
    } catch {
      // Ignore storage quota errors
    }
  }, [presets]);

  useEffect(() => {
    try {
      const sanitizedHistory = history.map((h) => ({
        ...h,
        config: sanitizeConfigForStorage(h.config),
      }));
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(sanitizedHistory));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  const activeScene = useMemo<SceneTemplate>(() => {
    return (
      SCENE_TEMPLATES.find((scene) => scene.id === config.sceneId) ?? SCENE_TEMPLATES[0]
    );
  }, [config.sceneId]);

  const promptText = useMemo(() => buildPrompt(config), [config]);
  const summaryLabel = useMemo(() => buildSummaryLabel(config), [config]);

  const appendToHistory = useCallback(
    (promptToLog: string, snapshotConfig: PromptConfig) => {
      const newEntry: HistoryItem = {
        id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
        prompt: promptToLog,
        language: snapshotConfig.language,
        summaryLabel: buildSummaryLabel(snapshotConfig),
        config: { ...snapshotConfig, weather: [...snapshotConfig.weather] },
      };

      setHistory((prev) => {
        if (prev[0]?.prompt === promptToLog) return prev;
        const filtered = prev.filter((item) => item.prompt !== promptToLog);
        return [newEntry, ...filtered].slice(0, 30);
      });
    },
    []
  );

  const writeToClipboard = useCallback(async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fall through to execCommand fallback
    }
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  }, []);

  // Automatically copy generated prompt to clipboard whenever it changes
  useEffect(() => {
    if (!autoCopyEnabled) return;
    let cancelled = false;
    let feedbackTimer: ReturnType<typeof setTimeout> | undefined;

    const copyTimer = setTimeout(async () => {
      const ok = await writeToClipboard(promptText);
      if (cancelled) return;
      if (ok) {
        setAutoCopyBlocked(false);
        setCopiedJustNow(true);
        feedbackTimer = setTimeout(() => {
          if (!cancelled) setCopiedJustNow(false);
        }, 1600);
      } else {
        setAutoCopyBlocked(true);
      }
    }, 280);

    return () => {
      cancelled = true;
      clearTimeout(copyTimer);
      if (feedbackTimer) clearTimeout(feedbackTimer);
    };
  }, [promptText, autoCopyEnabled, writeToClipboard]);

  // Record settled prompt variations to recent history without spamming slider ticks
  useEffect(() => {
    const historyTimer = setTimeout(() => {
      appendToHistory(promptText, config);
    }, 1800);
    return () => clearTimeout(historyTimer);
  }, [promptText, config, appendToHistory]);

  const handleUpdateConfig = useCallback((patch: Partial<PromptConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleToggleWeather = useCallback((weatherId: WeatherId) => {
    setConfig((prev) => {
      const exists = prev.weather.includes(weatherId);
      const nextWeather = exists
        ? prev.weather.filter((item) => item !== weatherId)
        : [...prev.weather, weatherId];
      return { ...prev, weather: nextWeather };
    });
  }, []);

  const handleSelectScene = useCallback((scene: SceneTemplate) => {
    describeSeqRef.current += 1;
    setIsDescribingImage(false);
    setDescribeError(null);
    setConfig((prev) => ({
      ...prev,
      sceneId: scene.id,
      customImageUrl: undefined,
      subjectEn: scene.defaultSubjectEn,
      subjectEs: scene.defaultSubjectEs,
      preservationEn: scene.defaultPreservationEn,
      preservationEs: scene.defaultPreservationEs,
    }));
  }, []);

  const analyzeUploadedPhoto = useCallback(async (dataUrl: string) => {
    const seq = ++describeSeqRef.current;
    setIsDescribingImage(true);
    setDescribeError(null);
    try {
      const result = await describeImageWithGemini(dataUrl);
      if (describeSeqRef.current !== seq) return;
      setConfig((prev) => ({
        ...prev,
        subjectEn: result.subjectEn || prev.subjectEn,
        subjectEs: result.subjectEs || prev.subjectEs,
        preservationEn: result.preservationEn || prev.preservationEn,
        preservationEs: result.preservationEs || prev.preservationEs,
      }));
    } catch (err: unknown) {
      if (describeSeqRef.current !== seq) return;
      const msg =
        err instanceof Error
          ? err.message
          : 'No se pudo autodescribir la fotografía con Gemini.';
      setDescribeError(msg);
    } finally {
      if (describeSeqRef.current === seq) {
        setIsDescribingImage(false);
      }
    }
  }, []);

  const handleUploadCustomImage = useCallback(
    (dataUrl: string) => {
      setConfig((prev) => ({ ...prev, customImageUrl: dataUrl }));
      void analyzeUploadedPhoto(dataUrl);
    },
    [analyzeUploadedPhoto]
  );

  const handleClearCustomImage = useCallback(() => {
    describeSeqRef.current += 1;
    setIsDescribingImage(false);
    setDescribeError(null);
    setConfig((prev) => ({ ...prev, customImageUrl: undefined }));
  }, []);

  const handleCopyPrompt = useCallback(async () => {
    const ok = await writeToClipboard(promptText);
    if (ok) {
      setAutoCopyBlocked(false);
    }
    setCopiedJustNow(true);
    setTimeout(() => setCopiedJustNow(false), 1800);
    appendToHistory(promptText, config);
  }, [promptText, config, appendToHistory, writeToClipboard]);

  const handleSaveToHistory = useCallback(() => {
    appendToHistory(promptText, config);
  }, [promptText, config, appendToHistory]);

  const handleSavePreset = useCallback(
    (name: string) => {
      const newPreset: SavedPreset = {
        id: `preset-${Date.now()}`,
        name,
        createdAt: new Date().toISOString(),
        config: { ...config, weather: [...config.weather] },
      };
      setPresets((prev) => [newPreset, ...prev]);
    },
    [config]
  );

  const handleApplyConfig = useCallback((targetConfig: PromptConfig) => {
    setConfig({ ...targetConfig, weather: [...targetConfig.weather] });
    const studioEl = document.getElementById('estudio');
    studioEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleDeletePreset = useCallback((id: string) => {
    setPresets((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const handleRestoreDefaultPresets = useCallback(() => {
    setPresets((prev) => {
      const customOnly = prev.filter((p) => !p.isDefault);
      return [...customOnly, ...CURATED_DEFAULT_PRESETS];
    });
  }, []);

  const handleCopyHistoryPrompt = useCallback(
    async (item: HistoryItem) => {
      await writeToClipboard(item.prompt);
    },
    [writeToClipboard]
  );

  const handleDeleteHistoryItem = useCallback((id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleClearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  const viewportImageUrl = config.customImageUrl || activeScene.imageUrl;
  const viewportSceneName = config.customImageUrl ? 'Fotografía propia' : activeScene.nameEs;

  return (
    <div className="min-h-screen bg-[#0D0E11] text-[#F3F4F6]">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#0D0E11]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#estudio"
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            PROMPT Studio
          </a>

          {/* Zone 2: Clean single-line nav links */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-400"
          >
            <a
              href="#estudio"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Estudio
            </a>
            <a
              href="#escenas"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Escenas
            </a>
            <a
              href="#presets"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Presets
            </a>
            <a
              href="#historial"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Historial
            </a>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleCopyPrompt}
              className="rounded-lg bg-[#E5A93B] px-4 py-2 text-xs font-semibold text-[#0D0E11] transition-colors hover:bg-[#eab653] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedJustNow ? 'Copiado' : 'Copiar Prompt'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Workspace */}
      <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8 space-y-10">
        {/* Studio Intro Title */}
        <section id="estudio" className="scroll-mt-20 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white text-balance">
                Estudio gráfico de variaciones estacionales e iluminación
              </h1>
              <p className="mt-1.5 text-sm text-zinc-400 leading-relaxed">
                Combina estación, clima, temperatura de luz y ángulo solar sobre escenas de referencia para generar prompts precisos listos para tu generador de imágenes con IA.
              </p>
            </div>
          </div>

          {/* 2-Column Studio Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Live Atmospheric Viewport + Prompt Composer + Scene Picker */}
            <div className="lg:col-span-7 space-y-6">
              <AtmosphericCanvas
                imageUrl={viewportImageUrl}
                sceneName={viewportSceneName}
                config={config}
                isDescribingImage={isDescribingImage}
                onUploadCustomImage={handleUploadCustomImage}
                onClearCustomImage={handleClearCustomImage}
              />

              <PromptComposerBar
                promptText={promptText}
                language={config.language}
                summaryLabel={summaryLabel}
                copiedJustNow={copiedJustNow}
                autoCopyEnabled={autoCopyEnabled}
                autoCopyBlocked={autoCopyBlocked}
                onToggleAutoCopy={() => setAutoCopyEnabled((v) => !v)}
                onChangeLanguage={(lang: PromptLanguage) =>
                  handleUpdateConfig({ language: lang })
                }
                onCopyPrompt={handleCopyPrompt}
                onSaveToHistory={handleSaveToHistory}
                onSavePreset={handleSavePreset}
                onResetConfig={() => setConfig(DEFAULT_CONFIG)}
              />

              {/* Base Reference Scene Selector */}
              <section id="escenas" className="scroll-mt-20 space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-sm font-semibold text-white">
                    Escena base de previsualización
                  </h2>
                  <span className="text-xs text-zinc-400">
                    O sube tu propia fotografía en el visor
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {SCENE_TEMPLATES.map((scene) => {
                    const active = !config.customImageUrl && config.sceneId === scene.id;
                    return (
                      <button
                        key={scene.id}
                        type="button"
                        onClick={() => handleSelectScene(scene)}
                        className={`group overflow-hidden rounded-lg border text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#E5A93B] bg-[#E5A93B]/10'
                            : 'border-white/[0.08] bg-[#15171C] hover:border-white/25'
                        }`}
                      >
                        <div className="aspect-video w-full overflow-hidden bg-[#1D2028]">
                          <img
                            src={scene.imageUrl}
                            alt={scene.nameEs}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                          />
                        </div>
                        <div className="p-2.5">
                          <div
                            className={`text-xs font-semibold truncate ${
                              active ? 'text-[#E5A93B]' : 'text-zinc-200'
                            }`}
                          >
                            {scene.nameEs}
                          </div>
                          <div className="text-[11px] text-zinc-400 truncate">
                            {scene.categoryEs}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Right Column: Visual Control Panel */}
            <div className="lg:col-span-5">
              <VisualControlPanel
                config={config}
                isDescribingImage={isDescribingImage}
                describeError={describeError}
                onReanalyzeImage={
                  config.customImageUrl
                    ? () => void analyzeUploadedPhoto(config.customImageUrl!)
                    : undefined
                }
                onUpdateConfig={handleUpdateConfig}
                onToggleWeather={handleToggleWeather}
              />
            </div>
          </div>
        </section>

        {/* Lower Section: Saved Presets & Recent History */}
        <PresetsAndHistorySection
          presets={presets}
          history={history}
          onApplyConfig={handleApplyConfig}
          onDeletePreset={handleDeletePreset}
          onRestoreDefaultPresets={handleRestoreDefaultPresets}
          onCopyHistoryPrompt={handleCopyHistoryPrompt}
          onDeleteHistoryItem={handleDeleteHistoryItem}
          onClearHistory={handleClearHistory}
        />
      </main>

      <footer className="border-t border-white/[0.06] mt-12">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-zinc-500 sm:px-6 lg:px-8">
          <span>Prompt Studio · Generador visual de prompts fotográficos</span>
          <span>Configuraciones e historial almacenados localmente en tu navegador</span>
        </div>
      </footer>
    </div>
  );
}
