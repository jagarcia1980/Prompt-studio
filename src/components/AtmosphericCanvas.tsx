import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Compass, Eye, EyeOff, Image as ImageIcon, Loader2, Upload } from 'lucide-react';
import { PromptConfig } from '../types/prompt';

interface AtmosphericCanvasProps {
  imageUrl: string;
  sceneName: string;
  config: PromptConfig;
  isDescribingImage?: boolean;
  onUploadCustomImage: (dataUrl: string) => void;
  onClearCustomImage: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

export const AtmosphericCanvas: React.FC<AtmosphericCanvasProps> = ({
  imageUrl,
  sceneName,
  config,
  isDescribingImage = false,
  onUploadCustomImage,
  onClearCustomImage,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [showOriginal, setShowOriginal] = useState(false);
  const [showLightVector, setShowLightVector] = useState(true);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [imageUrl]);

  // Compute CSS optical color grading based on season + lighting + intensity
  const imageFilterStyle = useMemo<React.CSSProperties>(() => {
    if (showOriginal) {
      return { filter: 'none', transition: 'filter 180ms ease' };
    }

    let brightness = 0.72 + (config.lightIntensity / 100) * 0.45;
    let contrast = 1.0;
    let saturate = 1.0;
    let sepia = 0;
    let hueRotate = 0;

    // Season optical signature
    switch (config.season) {
      case 'spring':
        saturate += 0.18;
        brightness += 0.04;
        hueRotate = -4;
        break;
      case 'summer':
        saturate += 0.25;
        contrast += 0.08;
        sepia += 0.08;
        break;
      case 'autumn':
        sepia += 0.32;
        saturate += 0.22;
        hueRotate = -10;
        break;
      case 'winter':
        saturate -= 0.36;
        contrast += 0.06;
        brightness -= 0.03;
        break;
      default:
        break;
    }

    // Lighting optical signature
    switch (config.lighting) {
      case 'golden_hour':
        sepia += 0.24;
        saturate += 0.16;
        contrast += 0.05;
        break;
      case 'blue_hour':
        brightness -= 0.16;
        saturate -= 0.12;
        contrast += 0.08;
        break;
      case 'harsh_sun':
        contrast += 0.24;
        brightness += 0.08;
        break;
      case 'backlight':
        contrast += 0.14;
        brightness -= 0.06;
        break;
      case 'overcast':
        contrast -= 0.14;
        saturate -= 0.12;
        break;
    }

    if (config.weather.includes('snow')) {
      brightness += 0.07;
      saturate -= 0.18;
    }
    if (config.weather.includes('fog')) {
      contrast -= 0.16;
    }
    if (config.weather.includes('rain')) {
      contrast += 0.08;
      brightness -= 0.08;
    }

    return {
      filter: `brightness(${brightness.toFixed(2)}) contrast(${contrast.toFixed(2)}) saturate(${Math.max(0.25, saturate).toFixed(2)}) sepia(${Math.min(0.65, sepia).toFixed(2)}) hue-rotate(${hueRotate}deg)`,
      transition: 'filter 180ms cubic-bezier(0.16, 1, 0.3, 1)',
    };
  }, [config, showOriginal]);

  // Compute directional light origin coordinates in percentage [0..100]
  const lightOrigin = useMemo(() => {
    const rad = ((config.shadowAngle - 90) * Math.PI) / 180;
    const dist = 42 - (config.shadowElevation / 85) * 20;
    return {
      x: 50 + Math.cos(rad) * dist,
      y: 50 + Math.sin(rad) * dist,
    };
  }, [config.shadowAngle, config.shadowElevation]);

  // Real-time atmospheric particle & volumetric simulation on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animId = 0;
    const width = 960;
    const height = 540;
    canvas.width = width;
    canvas.height = height;

    const hasRain = !showOriginal && config.weather.includes('rain');
    const hasSnow = !showOriginal && config.weather.includes('snow');
    const hasFog = !showOriginal && config.weather.includes('fog');
    const hasFrost = !showOriginal && config.weather.includes('frost');

    const rainCount = hasRain ? 180 : 0;
    const snowCount = hasSnow ? 140 : 0;

    const rainParticles: Particle[] = Array.from({ length: rainCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: Math.cos(((config.shadowAngle - 90) * Math.PI) / 180) * -2.2 - 1.2,
      vy: 14 + Math.random() * 8,
      size: 14 + Math.random() * 14,
      alpha: 0.22 + Math.random() * 0.35,
    }));

    const snowParticles: Particle[] = Array.from({ length: snowCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.9,
      vy: 1.1 + Math.random() * 1.8,
      size: 1.5 + Math.random() * 3.2,
      alpha: 0.45 + Math.random() * 0.48,
    }));

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      if (showOriginal) return;

      // 1. Directional Lighting & Color Temperature Wash
      const lx = (lightOrigin.x / 100) * width;
      const ly = (lightOrigin.y / 100) * height;
      const intensityAlpha = (config.lightIntensity / 100) * 0.42;

      if (config.lighting === 'golden_hour') {
        const grad = ctx.createRadialGradient(lx, ly, 10, lx, ly, width * 0.78);
        grad.addColorStop(0, `rgba(255, 196, 92, ${intensityAlpha + 0.14})`);
        grad.addColorStop(0.45, `rgba(234, 118, 38, ${intensityAlpha * 0.55})`);
        grad.addColorStop(1, 'rgba(30, 18, 12, 0.22)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      } else if (config.lighting === 'blue_hour') {
        const grad = ctx.createLinearGradient(0, 0, 0, height);
        grad.addColorStop(0, `rgba(20, 48, 120, ${0.38 + (1 - config.lightIntensity / 100) * 0.16})`);
        grad.addColorStop(1, 'rgba(11, 24, 56, 0.44)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      } else if (config.lighting === 'backlight') {
        const grad = ctx.createRadialGradient(lx, ly, 15, lx, ly, width * 0.62);
        grad.addColorStop(0, `rgba(255, 244, 214, ${intensityAlpha + 0.28})`);
        grad.addColorStop(0.35, `rgba(245, 180, 90, ${intensityAlpha * 0.45})`);
        grad.addColorStop(1, 'rgba(10, 12, 18, 0.35)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      } else if (config.lighting === 'harsh_sun') {
        const grad = ctx.createRadialGradient(lx, ly, 10, lx, ly, width * 0.85);
        grad.addColorStop(0, `rgba(255, 252, 238, ${intensityAlpha * 0.75})`);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0.12)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      } else if (config.lighting === 'overcast') {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
        ctx.fillRect(0, 0, width, height);
      }

      // 2. Cast directional shadow gradient opposite light origin
      const shadowRad = ((config.shadowAngle + 90) * Math.PI) / 180;
      const shadowReach = 0.22 + ((90 - config.shadowElevation) / 80) * 0.28;
      const sx1 = width * 0.5 - Math.cos(shadowRad) * width * 0.45;
      const sy1 = height * 0.5 - Math.sin(shadowRad) * height * 0.45;
      const sx2 = width * 0.5 + Math.cos(shadowRad) * width * 0.55;
      const sy2 = height * 0.5 + Math.sin(shadowRad) * height * 0.55;
      const shadowOverlay = ctx.createLinearGradient(sx1, sy1, sx2, sy2);
      shadowOverlay.addColorStop(0, 'rgba(255, 255, 255, 0)');
      shadowOverlay.addColorStop(0.55, 'rgba(8, 10, 15, 0.04)');
      shadowOverlay.addColorStop(1, `rgba(5, 7, 12, ${config.lighting === 'overcast' ? 0.14 : shadowReach})`);
      ctx.fillStyle = shadowOverlay;
      ctx.fillRect(0, 0, width, height);

      // 3. Seasonal surface tint
      if (config.season === 'winter') {
        ctx.fillStyle = 'rgba(186, 212, 240, 0.12)';
        ctx.fillRect(0, 0, width, height);
      } else if (config.season === 'autumn') {
        ctx.fillStyle = 'rgba(194, 92, 28, 0.10)';
        ctx.fillRect(0, 0, width, height);
      } else if (config.season === 'spring') {
        ctx.fillStyle = 'rgba(134, 219, 158, 0.08)';
        ctx.fillRect(0, 0, width, height);
      }

      // 4. Volumetric Fog simulation
      if (hasFog) {
        const fogGrad = ctx.createLinearGradient(0, height * 0.18, 0, height);
        fogGrad.addColorStop(0, 'rgba(218, 226, 236, 0.12)');
        fogGrad.addColorStop(0.55, 'rgba(218, 226, 236, 0.48)');
        fogGrad.addColorStop(1, 'rgba(205, 215, 228, 0.64)');
        ctx.fillStyle = fogGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // 5. Frost crystalline vignette
      if (hasFrost) {
        const frostGrad = ctx.createRadialGradient(
          width / 2,
          height / 2,
          width * 0.24,
          width / 2,
          height / 2,
          width * 0.62
        );
        frostGrad.addColorStop(0, 'rgba(224, 242, 254, 0)');
        frostGrad.addColorStop(0.75, 'rgba(186, 230, 253, 0.16)');
        frostGrad.addColorStop(1, 'rgba(224, 242, 254, 0.52)');
        ctx.fillStyle = frostGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // 6. Rain streaks
      if (hasRain) {
        ctx.lineCap = 'round';
        for (const p of rainParticles) {
          ctx.strokeStyle = `rgba(210, 228, 250, ${p.alpha})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 1.4, p.y + p.size);
          ctx.stroke();

          if (!prefersReducedMotion) {
            p.x += p.vx;
            p.y += p.vy;
            if (p.y > height + 20) {
              p.y = -20;
              p.x = Math.random() * (width + 80);
            }
            if (p.x < -40) p.x = width + 20;
          }
        }
      }

      // 7. Snowfall particles + soft ground snow veil
      if (hasSnow) {
        const snowVeil = ctx.createLinearGradient(0, height * 0.62, 0, height);
        snowVeil.addColorStop(0, 'rgba(241, 245, 249, 0)');
        snowVeil.addColorStop(1, 'rgba(241, 245, 249, 0.22)');
        ctx.fillStyle = snowVeil;
        ctx.fillRect(0, height * 0.62, width, height * 0.38);

        for (const p of snowParticles) {
          ctx.fillStyle = `rgba(248, 250, 252, ${p.alpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();

          if (!prefersReducedMotion) {
            p.x += p.vx + Math.sin(p.y * 0.02) * 0.35;
            p.y += p.vy;
            if (p.y > height + 10) {
              p.y = -10;
              p.x = Math.random() * width;
            }
          }
        }
      }

      if (!prefersReducedMotion && (hasRain || hasSnow)) {
        animId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [config, lightOrigin, showOriginal]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUploadCustomImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Vector reticle end coordinates
  const castAngleRad = ((config.shadowAngle + 90) * Math.PI) / 180;
  const reticleTargetX = 50 + Math.cos(castAngleRad) * 16;
  const reticleTargetY = 50 + Math.sin(castAngleRad) * 16;

  return (
    <div className="space-y-3">
      {/* Main 16:9 Optical Viewport */}
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#14161B]">
        {!imgError ? (
          <img
            src={imageUrl}
            alt={`Escena base: ${sceneName}`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            style={imageFilterStyle}
            className="h-full w-full object-cover select-none"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#191C24] to-[#0E1015] text-zinc-400">
            <ImageIcon className="h-8 w-8 text-zinc-500" aria-hidden="true" />
            <span className="text-sm font-medium text-zinc-300">{sceneName}</span>
          </div>
        )}

        {/* Canvas Atmosphere Layer */}
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {/* Optical Light & Shadow Vector Reticle */}
        {showLightVector && !showOriginal && (
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <line
              x1={lightOrigin.x}
              y1={lightOrigin.y}
              x2="50"
              y2="50"
              stroke="rgba(229, 169, 59, 0.55)"
              strokeWidth="0.28"
              strokeDasharray="0.9 0.9"
            />
            <line
              x1="50"
              y1="50"
              x2={reticleTargetX}
              y2={reticleTargetY}
              stroke="rgba(255, 255, 255, 0.45)"
              strokeWidth="0.28"
            />
            <circle
              cx={lightOrigin.x}
              cy={lightOrigin.y}
              r="1.35"
              fill="#E5A93B"
              stroke="#0D0E11"
              strokeWidth="0.35"
            />
            <circle cx="50" cy="50" r="0.7" fill="rgba(255,255,255,0.85)" />
          </svg>
        )}

        {/* Measured Scrim & Subtle Viewport Controls */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />

        <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-200/90 font-medium drop-shadow">
            <span>{sceneName}</span>
            <span className="text-zinc-400" aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-zinc-300">
              {showOriginal ? 'Original sin filtros' : `Luz ${config.shadowAngle}° · ${config.lightIntensity}%`}
            </span>
            {isDescribingImage && (
              <>
                <span className="text-zinc-400" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 text-[#E5A93B]">
                  <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                  Describiendo escena...
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowLightVector((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/60 px-2.5 py-1.5 text-xs font-medium text-zinc-200 backdrop-blur-sm transition-colors hover:bg-black/80 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Compass className="h-3.5 w-3.5 text-[#E5A93B]" aria-hidden="true" />
              {showLightVector ? 'Ocultar guía' : 'Guía de luz'}
            </button>

            <button
              type="button"
              onClick={() => setShowOriginal((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium backdrop-blur-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showOriginal
                  ? 'border-[#E5A93B] bg-[#E5A93B] text-[#0D0E11]'
                  : 'border-white/15 bg-black/60 text-zinc-200 hover:bg-black/80'
              }`}
            >
              {showOriginal ? (
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {showOriginal ? 'Viendo original' : 'Comparar original'}
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/60 px-2.5 py-1.5 text-xs font-medium text-zinc-200 backdrop-blur-sm transition-colors hover:bg-black/80 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Subir foto
            </button>

            {config.customImageUrl && (
              <button
                type="button"
                onClick={onClearCustomImage}
                className="rounded-lg border border-white/15 bg-black/60 px-2.5 py-1.5 text-xs font-medium text-zinc-300 backdrop-blur-sm transition-colors hover:bg-black/80 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Quitar foto
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
