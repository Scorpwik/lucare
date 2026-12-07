"use client";

import type { Muscle } from "@/lib/gym/rutina-5-dias";

type Shape =
  | { k: "e"; cx: number; cy: number; rx: number; ry: number; r?: number }
  | { k: "r"; x: number; y: number; w: number; h: number; rr: number };

/** Siluetas esquemáticas propias (sin imágenes con derechos de autor). */
const FRONT: Partial<Record<Muscle, Shape[]>> = {
  cuello: [{ k: "r", x: 45, y: 26, w: 10, h: 8, rr: 3 }],
  trapecio: [
    { k: "e", cx: 40, cy: 35, rx: 6, ry: 3 },
    { k: "e", cx: 60, cy: 35, rx: 6, ry: 3 },
  ],
  hombro_frontal: [
    { k: "e", cx: 31, cy: 42, rx: 6, ry: 6 },
    { k: "e", cx: 69, cy: 42, rx: 6, ry: 6 },
  ],
  hombro_lateral: [
    { k: "e", cx: 25, cy: 43, rx: 3.5, ry: 6 },
    { k: "e", cx: 75, cy: 43, rx: 3.5, ry: 6 },
  ],
  pecho: [
    { k: "r", x: 36, y: 40, w: 13, h: 13, rr: 5 },
    { k: "r", x: 51, y: 40, w: 13, h: 13, rr: 5 },
  ],
  biceps: [
    { k: "e", cx: 25, cy: 60, rx: 4.5, ry: 9 },
    { k: "e", cx: 75, cy: 60, rx: 4.5, ry: 9 },
  ],
  antebrazo: [
    { k: "e", cx: 21, cy: 82, rx: 4, ry: 10 },
    { k: "e", cx: 79, cy: 82, rx: 4, ry: 10 },
  ],
  abdomen: [{ k: "r", x: 42, y: 56, w: 16, h: 30, rr: 5 }],
  aductores: [
    { k: "e", cx: 46, cy: 106, rx: 3, ry: 10 },
    { k: "e", cx: 54, cy: 106, rx: 3, ry: 10 },
  ],
  cuadriceps: [
    { k: "e", cx: 39, cy: 114, rx: 6.5, ry: 18 },
    { k: "e", cx: 61, cy: 114, rx: 6.5, ry: 18 },
  ],
  pantorrillas: [
    { k: "e", cx: 39, cy: 156, rx: 4.5, ry: 13 },
    { k: "e", cx: 61, cy: 156, rx: 4.5, ry: 13 },
  ],
};

const BACK: Partial<Record<Muscle, Shape[]>> = {
  cuello: [{ k: "r", x: 45, y: 26, w: 10, h: 8, rr: 3 }],
  trapecio: [{ k: "r", x: 38, y: 32, w: 24, h: 12, rr: 6 }],
  hombro_posterior: [
    { k: "e", cx: 31, cy: 43, rx: 6, ry: 5.5 },
    { k: "e", cx: 69, cy: 43, rx: 6, ry: 5.5 },
  ],
  hombro_lateral: [
    { k: "e", cx: 25, cy: 43, rx: 3.5, ry: 6 },
    { k: "e", cx: 75, cy: 43, rx: 3.5, ry: 6 },
  ],
  espalda_alta: [{ k: "r", x: 40, y: 44, w: 20, h: 10, rr: 4 }],
  dorsal: [
    { k: "e", cx: 40, cy: 62, rx: 6, ry: 12 },
    { k: "e", cx: 60, cy: 62, rx: 6, ry: 12 },
  ],
  triceps: [
    { k: "e", cx: 25, cy: 60, rx: 4.5, ry: 9 },
    { k: "e", cx: 75, cy: 60, rx: 4.5, ry: 9 },
  ],
  antebrazo: [
    { k: "e", cx: 21, cy: 82, rx: 4, ry: 10 },
    { k: "e", cx: 79, cy: 82, rx: 4, ry: 10 },
  ],
  lumbar: [{ k: "r", x: 44, y: 74, w: 12, h: 12, rr: 4 }],
  gluteos: [
    { k: "e", cx: 43, cy: 95, rx: 7.5, ry: 7 },
    { k: "e", cx: 57, cy: 95, rx: 7.5, ry: 7 },
  ],
  isquios: [
    { k: "e", cx: 40, cy: 120, rx: 6.5, ry: 15 },
    { k: "e", cx: 60, cy: 120, rx: 6.5, ry: 15 },
  ],
  pantorrillas: [
    { k: "e", cx: 39, cy: 154, rx: 5.5, ry: 12 },
    { k: "e", cx: 61, cy: 154, rx: 5.5, ry: 12 },
  ],
};

function Silhouette() {
  return (
    <g fill="color-mix(in srgb, var(--foreground) 7%, transparent)">
      <circle cx="50" cy="15" r="10" />
      <rect x="28" y="34" width="44" height="58" rx="14" />
      <rect x="18" y="38" width="12" height="58" rx="6" />
      <rect x="70" y="38" width="12" height="58" rx="6" />
      <rect x="31" y="88" width="17" height="86" rx="8" />
      <rect x="52" y="88" width="17" height="86" rx="8" />
    </g>
  );
}

function Shapes({
  map,
  primary,
  secondary,
}: {
  map: Partial<Record<Muscle, Shape[]>>;
  primary: Set<Muscle>;
  secondary: Set<Muscle>;
}) {
  return (
    <>
      {(Object.keys(map) as Muscle[]).map((m) => {
        const isP = primary.has(m);
        const isS = secondary.has(m);
        const fill = isP
          ? "var(--gym)"
          : isS
            ? "color-mix(in srgb, var(--gym) 45%, transparent)"
            : "color-mix(in srgb, var(--foreground) 12%, transparent)";
        return (
          <g
            key={m}
            fill={fill}
            className={isP ? "lc-muscle-pulse" : undefined}
          >
            {map[m]!.map((s, i) =>
              s.k === "e" ? (
                <ellipse key={i} cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} />
              ) : (
                <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} rx={s.rr} />
              ),
            )}
          </g>
        );
      })}
    </>
  );
}

export function MuscleMap({
  primary,
  secondary = [],
  className,
}: {
  primary: Muscle[];
  secondary?: Muscle[];
  className?: string;
}) {
  const p = new Set(primary);
  const s = new Set(secondary);
  return (
    <div className={className}>
      <svg
        viewBox="0 0 220 180"
        role="img"
        aria-label="Mapa muscular: en color fuerte los músculos principales y en suave los secundarios"
        className="w-full h-auto"
      >
        <g>
          <Silhouette />
          <Shapes map={FRONT} primary={p} secondary={s} />
          <text x="50" y="179" textAnchor="middle" fontSize="7" fill="currentColor" opacity="0.6">
            frente
          </text>
        </g>
        <g transform="translate(120 0)">
          <Silhouette />
          <Shapes map={BACK} primary={p} secondary={s} />
          <text x="50" y="179" textAnchor="middle" fontSize="7" fill="currentColor" opacity="0.6">
            espalda
          </text>
        </g>
      </svg>
    </div>
  );
}

/** Barra animada que marca el tempo: bajar · pausa · subir. */
export function TempoBar({ tempo }: { tempo: [number, number, number] }) {
  const [down, hold, up] = tempo;
  const total = Math.max(1, down + hold + up);
  const steps = [
    { label: `bajar ${down}s`, w: (down / total) * 100 },
    { label: `pausa ${hold}s`, w: (hold / total) * 100 },
    { label: `subir ${up}s`, w: (up / total) * 100 },
  ].filter((s) => s.w > 0);
  return (
    <div className="space-y-1">
      <div
        className="relative h-2 rounded-full overflow-hidden bg-foreground/10 flex"
        aria-label={`Tempo ${down}-${hold}-${up}`}
      >
        {steps.map((s, i) => (
          <span
            key={s.label}
            className="h-full"
            style={{
              width: `${s.w}%`,
              background:
                i === 0
                  ? "color-mix(in srgb, var(--gym) 55%, transparent)"
                  : i === 1 && s.label.startsWith("pausa")
                    ? "color-mix(in srgb, var(--gym) 25%, transparent)"
                    : "var(--gym)",
            }}
          />
        ))}
        <span
          className="lc-tempo-dot absolute top-0 h-2 w-2 rounded-full bg-foreground"
          style={{ animationDuration: `${total}s` }}
          aria-hidden
        />
      </div>
      <div className="flex justify-between text-[10px] font-mono text-muted-foreground">
        {steps.map((s) => (
          <span key={s.label}>{s.label}</span>
        ))}
      </div>
    </div>
  );
}
