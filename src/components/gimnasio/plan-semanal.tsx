"use client";

import * as React from "react";
import type { WorkoutExercise, WorkoutSet, WorkoutTemplate } from "@/lib/types";
import { GlassCard } from "@/components/lucare/glass-card";
import { LcButton } from "@/components/lucare/lc-button";
import { MuscleMap, TempoBar } from "@/components/gimnasio/muscle-map";
import { clientUpsertExercise, clientUpsertTemplate } from "@/lib/data/gym-client";
import {
  MESOCYCLE,
  MUSCLE_LABEL,
  MUSCLE_TARGET,
  PLAN_DAYS,
  PROGRESSION_RULES,
  ROUTINE_NAME,
  SOURCES,
  daySetCount,
  normalizeExerciseName,
  prescriptionLabel,
  progressionHint,
  templateNameFor,
  weeklyVolume,
  type PlanDay,
  type PlanExercise,
} from "@/lib/gym/rutina-5-dias";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const MESO_KEY = "lucare.gym.mesoWeek";
const MESO_EVENT = "lucare:gym-meso";

function readMeso(): number {
  const saved = Number(window.localStorage.getItem(MESO_KEY));
  return saved >= 1 && saved <= MESOCYCLE.length ? saved : 1;
}

function subscribeMeso(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(MESO_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(MESO_EVENT, cb);
  };
}

type Props = {
  templates: WorkoutTemplate[];
  exercises: WorkoutExercise[];
  sets: WorkoutSet[];
  weekday: number;
  onInstalled: (templates: WorkoutTemplate[], exercises: WorkoutExercise[]) => void;
  onOpenDay: (templateId: string | null) => void;
};

function formatRest(sec: number) {
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s ? `${m}:${String(s).padStart(2, "0")} min` : `${m} min`;
}

export function historyForPlanExercise(
  ex: PlanExercise,
  exercises: WorkoutExercise[],
  sets: WorkoutSet[],
) {
  const key = normalizeExerciseName(ex.name);
  const ids = new Set(
    exercises.filter((e) => normalizeExerciseName(e.name) === key).map((e) => e.id),
  );
  return sets.filter((s) => ids.has(s.exercise_id));
}

export function PlanSemanal({
  templates,
  exercises,
  sets,
  weekday,
  onInstalled,
  onOpenDay,
}: Props) {
  const initialDay =
    PLAN_DAYS.find((d) => d.weekday === weekday)?.weekday ?? PLAN_DAYS[0].weekday;
  const [dayNum, setDayNum] = React.useState<number>(initialDay);
  const [openSlug, setOpenSlug] = React.useState<string | null>(null);
  const mesoWeek = React.useSyncExternalStore(subscribeMeso, readMeso, () => 1);
  const [installing, setInstalling] = React.useState(false);
  const [warmDone, setWarmDone] = React.useState<Record<string, boolean>>({});

  const chooseWeek = (w: number) => {
    window.localStorage.setItem(MESO_KEY, String(w));
    window.dispatchEvent(new Event(MESO_EVENT));
  };

  const day = PLAN_DAYS.find((d) => d.weekday === dayNum) ?? PLAN_DAYS[0];
  const meso = MESOCYCLE[mesoWeek - 1];
  const volume = React.useMemo(() => weeklyVolume(), []);
  const maxVol = Math.max(...volume.map((v) => v.sets), 20);

  const templateByDay = (d: PlanDay) =>
    templates.find((t) => t.name === templateNameFor(d)) ?? null;
  const installedCount = PLAN_DAYS.filter((d) => templateByDay(d)).length;
  const fullyInstalled = installedCount === PLAN_DAYS.length;

  const install = async () => {
    setInstalling(true);
    const newTemplates: WorkoutTemplate[] = [];
    const newExercises: WorkoutExercise[] = [];
    try {
      for (const d of PLAN_DAYS) {
        if (templateByDay(d)) continue;
        const tpl = await clientUpsertTemplate(null, {
          name: templateNameFor(d),
          weekday: d.weekday,
          notes: `${ROUTINE_NAME} · ${d.focus}`,
        });
        if (!tpl) throw new Error(`No se pudo crear ${templateNameFor(d)}`);
        newTemplates.push(tpl);
        for (const ex of d.exercises) {
          const row = await clientUpsertExercise(null, {
            template_id: tpl.id,
            name: ex.name,
            machine: prescriptionLabel(ex),
            default_rest_seconds: ex.restSeconds,
          });
          if (!row) throw new Error(`No se pudo crear ${ex.name}`);
          newExercises.push(row);
        }
      }
      toast.success("Rutina de 5 días añadida a tus plantillas");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo instalar la rutina");
    } finally {
      onInstalled(newTemplates, newExercises);
      setInstalling(false);
    }
  };

  const toggleWarm = (k: string) =>
    setWarmDone((prev) => ({ ...prev, [k]: !prev[k] }));

  return (
    <div className="space-y-4">
      {/* Hero */}
      <GlassCard domain="gym" gradientBorder className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="silk">plan · hipertrofia máxima</p>
            <h2 className="text-xl font-semibold tracking-tight">{ROUTINE_NAME}</h2>
            <p className="text-sm text-muted-foreground">
              Lunes a viernes · 90–120 min · cada músculo 2–3 veces por semana
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {fullyInstalled ? (
              <span className="text-xs font-mono rounded-full border border-gym/40 text-gym px-3 py-1.5">
                ✓ en tus plantillas
              </span>
            ) : (
              <LcButton
                type="button"
                variant="pri"
                size="sm"
                disabled={installing}
                onClick={() => void install()}
              >
                {installing
                  ? "Añadiendo…"
                  : installedCount > 0
                    ? "Completar plantillas"
                    : "Añadir a mis plantillas"}
              </LcButton>
            )}
          </div>
        </div>

        {/* Semana Lun–Vie */}
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2" role="tablist" aria-label="Días del plan">
          {PLAN_DAYS.map((d) => {
            const active = d.weekday === dayNum;
            const isToday = d.weekday === weekday;
            return (
              <button
                key={d.weekday}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setDayNum(d.weekday);
                  setOpenSlug(null);
                }}
                className={cn(
                  "rounded-xl border px-1.5 py-2 text-left transition-colors",
                  active
                    ? "border-gym bg-gym/15"
                    : "border-border hover:bg-surface/60",
                )}
              >
                <span className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase text-muted-foreground">
                    {d.short}
                  </span>
                  {isToday ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-gym" aria-label="hoy" />
                  ) : null}
                </span>
                <span className="block text-xs sm:text-sm font-medium leading-tight mt-0.5">
                  {d.name}
                </span>
                <span className="block text-[10px] font-mono text-muted-foreground mt-0.5">
                  {daySetCount(d)} series
                </span>
              </button>
            );
          })}
        </div>

        {/* Bloque de 6 semanas */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-mono text-muted-foreground">bloque de 6 semanas</p>
            <p className="text-xs font-mono">
              Semana {mesoWeek}: <span className="text-gym">{meso.label}</span> · RIR {meso.rir}
            </p>
          </div>
          <div className="grid grid-cols-6 gap-1">
            {MESOCYCLE.map((w) => (
              <button
                key={w.week}
                type="button"
                onClick={() => chooseWeek(w.week)}
                aria-label={`Semana ${w.week}: ${w.label}`}
                className={cn(
                  "h-2 rounded-full transition-colors",
                  w.week <= mesoWeek ? "bg-gym" : "bg-foreground/10",
                  w.week === 6 && "opacity-70",
                )}
              />
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            {meso.sets}. {meso.note}
          </p>
        </div>
      </GlassCard>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Día seleccionado */}
        <div className="space-y-4 lg:col-span-2">
          <GlassCard className="p-4 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="silk">{day.short} · {day.name}</p>
                <p className="font-medium">{day.focus}</p>
                <p className="text-xs font-mono text-muted-foreground">
                  ~{day.minutes[0]}–{day.minutes[1]} min · {daySetCount(day)} series efectivas
                </p>
              </div>
              <LcButton
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onOpenDay(templateByDay(day)?.id ?? null)}
                title={
                  templateByDay(day)
                    ? "Abrir en Rutina hoy"
                    : "Primero añade la rutina a tus plantillas"
                }
                disabled={!templateByDay(day)}
              >
                Entrenar este día →
              </LcButton>
            </div>

            {/* Calentamiento */}
            <details className="rounded-xl border border-border px-3 py-2 group" open>
              <summary className="cursor-pointer list-none flex items-center justify-between">
                <span className="font-medium text-sm">🔥 Calentamiento · 12–15 min</span>
                <span className="text-xs font-mono text-muted-foreground group-open:hidden">ver</span>
              </summary>
              <div className="mt-2 grid gap-3 sm:grid-cols-3 text-sm">
                {(
                  [
                    ["General", day.warmup.general],
                    ["Movilidad", day.warmup.specific],
                    ["Series de aproximación", day.warmup.ramp],
                  ] as const
                ).map(([label, items]) => (
                  <div key={label} className="space-y-1">
                    <p className="text-xs font-mono text-muted-foreground">{label}</p>
                    <ul className="space-y-1">
                      {items.map((it) => {
                        const k = `${day.weekday}-${it}`;
                        return (
                          <li key={k}>
                            <label className="flex gap-2 items-start cursor-pointer">
                              <input
                                type="checkbox"
                                className="mt-1 accent-[var(--gym)]"
                                checked={!!warmDone[k]}
                                onChange={() => toggleWarm(k)}
                              />
                              <span className={cn(warmDone[k] && "line-through text-muted-foreground")}>
                                {it}
                              </span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </details>

            {/* Ejercicios */}
            <ol className="space-y-2">
              {day.exercises.map((ex, i) => {
                const open = openSlug === ex.slug;
                const hint = progressionHint(ex, historyForPlanExercise(ex, exercises, sets));
                const weekSets =
                  mesoWeek === 1
                    ? Math.max(1, ex.sets - 1)
                    : mesoWeek === 6
                      ? Math.max(1, Math.ceil(ex.sets / 2))
                      : ex.sets;
                return (
                  <li
                    key={ex.slug}
                    className={cn(
                      "rounded-xl border transition-colors",
                      open ? "border-gym/60 bg-gym/5" : "border-border",
                    )}
                  >
                    <button
                      type="button"
                      className="w-full text-left px-3 py-2.5 flex items-center gap-3"
                      aria-expanded={open}
                      onClick={() => setOpenSlug(open ? null : ex.slug)}
                    >
                      <span className="font-dot font-black text-2xl text-gym w-7 shrink-0 tabular-nums">
                        {i + 1}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block font-medium text-sm leading-tight">
                          {ex.name}
                          {ex.optional ? (
                            <span className="ml-2 text-[10px] font-mono text-muted-foreground">opcional</span>
                          ) : null}
                        </span>
                        <span className="block text-xs font-mono text-muted-foreground mt-0.5">
                          {weekSets}×{ex.repMin}–{ex.repMax} · RIR {mesoWeek === 6 ? "4" : ex.rir} · desc. {formatRest(ex.restSeconds)}
                        </span>
                      </span>
                      <span className="hidden sm:flex flex-wrap gap-1 justify-end max-w-[40%]">
                        {ex.primary.map((m) => (
                          <span key={m} className="text-[10px] rounded-full bg-gym/15 text-foreground px-2 py-0.5">
                            {MUSCLE_LABEL[m]}
                          </span>
                        ))}
                      </span>
                      <span className="text-muted-foreground text-xs" aria-hidden>
                        {open ? "▲" : "▼"}
                      </span>
                    </button>

                    {open ? (
                      <div className="px-3 pb-3 grid gap-3 sm:grid-cols-[180px_1fr]">
                        <div className="space-y-2">
                          <MuscleMap primary={ex.primary} secondary={ex.secondary} className="max-w-[260px] mx-auto sm:max-w-none" />
                          <div className="flex flex-wrap gap-1">
                            {ex.primary.map((m) => (
                              <span key={m} className="text-[10px] rounded-full bg-gym text-background px-2 py-0.5">
                                {MUSCLE_LABEL[m]}
                              </span>
                            ))}
                            {ex.secondary.map((m) => (
                              <span key={m} className="text-[10px] rounded-full border border-gym/50 px-2 py-0.5">
                                {MUSCLE_LABEL[m]}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="space-y-3 text-sm">
                          <div className="grid grid-cols-4 gap-2 text-center">
                            {[
                              ["series", String(weekSets)],
                              ["reps", `${ex.repMin}–${ex.repMax}`],
                              ["RIR", mesoWeek === 6 ? "4" : ex.rir],
                              ["descanso", formatRest(ex.restSeconds)],
                            ].map(([k, v]) => (
                              <div key={k} className="rounded-lg border border-border py-1.5">
                                <p className="font-mono text-sm tabular-nums">{v}</p>
                                <p className="text-[10px] text-muted-foreground">{k}</p>
                              </div>
                            ))}
                          </div>
                          <TempoBar tempo={ex.tempo} />
                          <div
                            className={cn(
                              "rounded-lg px-3 py-2 text-xs",
                              hint.kind === "subir"
                                ? "bg-gym/20"
                                : "bg-foreground/5",
                            )}
                          >
                            <span className="font-mono text-[10px] uppercase text-muted-foreground mr-1">
                              próxima vez
                            </span>
                            {hint.text}
                          </div>
                          <div>
                            <p className="text-xs font-mono text-muted-foreground mb-1">cómo hacerlo</p>
                            <ol className="list-decimal pl-4 space-y-1">
                              {ex.cues.map((c) => (
                                <li key={c}>{c}</li>
                              ))}
                            </ol>
                          </div>
                          <div>
                            <p className="text-xs font-mono text-muted-foreground mb-1">errores comunes</p>
                            <ul className="space-y-0.5">
                              {ex.mistakes.map((m) => (
                                <li key={m}>✕ {m}</li>
                              ))}
                            </ul>
                          </div>
                          <p className="text-xs">
                            <span className="font-mono text-muted-foreground">ejemplo · </span>
                            {ex.example}
                          </p>
                          <p className="text-xs">
                            <span className="font-mono text-muted-foreground">equipo · </span>
                            {ex.equipment}
                            <span className="font-mono text-muted-foreground"> · alternativa · </span>
                            {ex.alternative}
                          </p>
                          {ex.note ? (
                            <p className="text-[11px] text-muted-foreground">{ex.note}</p>
                          ) : null}
                        </div>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ol>
            <p className="text-xs text-muted-foreground">
              Al terminar: 5 min de caminata suave y estiramientos ligeros de lo trabajado.
            </p>
          </GlassCard>
        </div>

        {/* Columna lateral */}
        <div className="space-y-4">
          <GlassCard className="p-4 space-y-2">
            <p className="silk">series por músculo / semana</p>
            <p className="text-[11px] text-muted-foreground">
              Directas cuentan 1, indirectas 0,5. Franja = rango óptimo.
            </p>
            <ul className="space-y-1.5">
              {volume.map((v) => {
                const [lo, hi] = MUSCLE_TARGET[v.muscle];
                const inRange = v.sets >= lo && v.sets <= hi + 1;
                return (
                  <li key={v.muscle} className="text-xs">
                    <div className="flex justify-between">
                      <span>{MUSCLE_LABEL[v.muscle]}</span>
                      <span className="font-mono tabular-nums">
                        {v.sets} · {v.days}×
                      </span>
                    </div>
                    <div className="relative h-1.5 rounded-full bg-foreground/10 mt-0.5">
                      <span
                        className="absolute inset-y-0 rounded-full bg-gym/20"
                        style={{ left: `${(lo / maxVol) * 100}%`, width: `${((hi - lo) / maxVol) * 100}%` }}
                        aria-hidden
                      />
                      <span
                        className={cn(
                          "absolute inset-y-0 left-0 rounded-full",
                          inRange ? "bg-gym" : "bg-foreground/50",
                        )}
                        style={{ width: `${Math.min(100, (v.sets / maxVol) * 100)}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </GlassCard>

          <GlassCard className="p-4 space-y-2">
            <p className="silk">cómo progresar</p>
            <ul className="text-xs space-y-1.5 list-disc pl-4">
              {PROGRESSION_RULES.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </GlassCard>

          <GlassCard className="p-4 space-y-2">
            <p className="silk">bloque y descarga</p>
            <ul className="text-xs space-y-1">
              {MESOCYCLE.map((w) => (
                <li key={w.week} className={cn("flex gap-2", w.week === mesoWeek && "text-gym")}>
                  <span className="font-mono w-10 shrink-0">S{w.week}</span>
                  <span>
                    <span className="font-medium">{w.label}</span> · RIR {w.rir} · {w.sets}
                  </span>
                </li>
              ))}
            </ul>
          </GlassCard>

          <GlassCard className="p-4 space-y-2">
            <p className="silk">base científica</p>
            <ul className="text-xs space-y-1">
              {SOURCES.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
