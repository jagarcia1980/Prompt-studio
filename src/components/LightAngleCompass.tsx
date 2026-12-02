import React, { useCallback, useRef } from 'react';
import { Sun } from 'lucide-react';

interface LightAngleCompassProps {
  shadowAngle: number;
  shadowElevation: number;
  lightIntensity: number;
  onChangeAngle: (angle: number) => void;
  onChangeElevation: (elevation: number) => void;
  onChangeIntensity: (intensity: number) => void;
}

const QUICK_ANGLES = [
  { label: 'NO', angle: 315 },
  { label: 'NE', angle: 45 },
  { label: 'SE', angle: 135 },
  { label: 'SO', angle: 225 },
];

export const LightAngleCompass: React.FC<LightAngleCompassProps> = ({
  shadowAngle,
  shadowElevation,
  lightIntensity,
  onChangeAngle,
  onChangeElevation,
  onChangeIntensity,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingRef = useRef(false);

  const updateAngleFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = clientX - cx;
      const dy = clientY - cy;
      // 0 deg = North (top), clockwise
      let deg = (Math.atan2(dx, -dy) * 180) / Math.PI;
      if (deg < 0) deg += 360;
      onChangeAngle(Math.round(deg));
    },
    [onChangeAngle]
  );

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateAngleFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingRef.current) return;
    updateAngleFromPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer already released
    }
  };

  // SVG coordinate math (center 100,100; radius 74)
  const rad = ((shadowAngle - 90) * Math.PI) / 180;
  const ringRadius = 72;
  const sunX = 100 + ringRadius * Math.cos(rad);
  const sunY = 100 + ringRadius * Math.sin(rad);

  // Opposite cast shadow vector
  const castRad = ((shadowAngle + 90) * Math.PI) / 180;
  const shadowLength = Math.max(12, Math.min(54, ((90 - shadowElevation) / 80) * 52 + 10));
  const shadowEndX = 100 + shadowLength * Math.cos(castRad);
  const shadowEndY = 100 + shadowLength * Math.sin(castRad);

  // Perpendicular offset for realistic shadow cone width at subject
  const perpX = Math.cos(castRad + Math.PI / 2) * 8;
  const perpY = Math.sin(castRad + Math.PI / 2) * 8;
  const endPerpX = Math.cos(castRad + Math.PI / 2) * 3;
  const endPerpY = Math.sin(castRad + Math.PI / 2) * 3;

  const shadowPolygonPoints = [
    `${100 + perpX},${100 + perpY}`,
    `${100 - perpX},${100 - perpY}`,
    `${shadowEndX - endPerpX},${shadowEndY - endPerpY}`,
    `${shadowEndX + endPerpX},${shadowEndY + endPerpY}`,
  ].join(' ');

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row items-center gap-5">
        {/* Interactive 360 Sun & Shadow Compass */}
        <div className="relative shrink-0 select-none">
          <svg
            ref={svgRef}
            viewBox="0 0 200 200"
            className="w-44 h-44 cursor-crosshair touch-none"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            role="slider"
            aria-label="Ángulo de origen de luz y dirección de sombra"
            aria-valuemin={0}
            aria-valuemax={360}
            aria-valuenow={shadowAngle}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                e.preventDefault();
                onChangeAngle((shadowAngle + 15) % 360);
              } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                e.preventDefault();
                onChangeAngle((shadowAngle + 345) % 360);
              }
            }}
          >
            <defs>
              <radialGradient id="compassGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#E5A93B" stopOpacity={0.16 * (lightIntensity / 100)} />
                <stop offset="100%" stopColor="#E5A93B" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Ambient surface */}
            <circle cx="100" cy="100" r="88" fill="#121419" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
            <circle cx="100" cy="100" r="72" fill="url(#compassGlow)" stroke="rgba(255,255,255,0.12)" strokeDasharray="3 4" strokeWidth="1" />
            <circle cx="100" cy="100" r="38" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />

            {/* Cardinal labels */}
            <text x="100" y="21" textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="9" fontFamily="JetBrains Mono, monospace">N</text>
            <text x="183" y="103" textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="9" fontFamily="JetBrains Mono, monospace">E</text>
            <text x="100" y="186" textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="9" fontFamily="JetBrains Mono, monospace">S</text>
            <text x="17" y="103" textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="9" fontFamily="JetBrains Mono, monospace">O</text>

            {/* Light ray line from sun to subject */}
            <line
              x1={sunX}
              y1={sunY}
              x2="100"
              y2="100"
              stroke="rgba(229, 169, 59, 0.5)"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />

            {/* Live cast shadow cone */}
            <polygon
              points={shadowPolygonPoints}
              fill="rgba(0, 0, 0, 0.72)"
              stroke="rgba(255, 255, 255, 0.14)"
              strokeWidth="0.75"
            />

            {/* Subject monolith in center */}
            <circle cx="100" cy="100" r="8" fill="#E5E7EB" stroke="#0D0E11" strokeWidth="2" />

            {/* Draggable Sun / Key light handle */}
            <circle
              cx={sunX}
              cy={sunY}
              r={12 + (lightIntensity / 100) * 5}
              fill="rgba(229, 169, 59, 0.22)"
            />
            <circle
              cx={sunX}
              cy={sunY}
              r="7.5"
              fill="#E5A93B"
              stroke="#0D0E11"
              strokeWidth="2"
            />
          </svg>
        </div>

        {/* Sliders & Quick Bearings */}
        <div className="flex-1 w-full space-y-4">
          {/* Light Intensity */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-zinc-300 font-medium flex items-center gap-1.5">
                <Sun className="w-3.5 h-3.5 text-[#E5A93B]" aria-hidden="true" />
                Intensidad de luz
              </span>
              <span className="font-mono tabular-nums text-zinc-200">{lightIntensity}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              value={lightIntensity}
              onChange={(e) => onChangeIntensity(Number(e.target.value))}
              className="studio-slider"
              aria-label="Intensidad de luz"
            />
          </div>

          {/* Shadow Angle (Azimuth) */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-zinc-300 font-medium">Ángulo de luz / sombra</span>
              <span className="font-mono tabular-nums text-zinc-200">
                {shadowAngle}° · sombra {(shadowAngle + 180) % 360}°
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              value={shadowAngle}
              onChange={(e) => onChangeAngle(Number(e.target.value))}
              className="studio-slider"
              aria-label="Ángulo de luz en grados"
            />
          </div>

          {/* Shadow Elevation */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-zinc-300 font-medium">Elevación solar (largo de sombra)</span>
              <span className="font-mono tabular-nums text-zinc-200">{shadowElevation}°</span>
            </div>
            <input
              type="range"
              min={10}
              max={85}
              value={shadowElevation}
              onChange={(e) => onChangeElevation(Number(e.target.value))}
              className="studio-slider"
              aria-label="Elevación solar en grados"
            />
          </div>

          {/* Quick direction buttons */}
          <div className="flex items-center gap-1.5 pt-0.5">
            {QUICK_ANGLES.map((item) => {
              const active = Math.abs(shadowAngle - item.angle) <= 10;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onChangeAngle(item.angle)}
                  className={`flex-1 py-1.5 px-2 text-xs font-mono tabular-nums rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#E5A93B]/15 border-[#E5A93B] text-[#E5A93B]'
                      : 'bg-white/[0.03] border-white/[0.08] text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.06]'
                  }`}
                >
                  {item.label} {item.angle}°
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
