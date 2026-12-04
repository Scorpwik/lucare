"use client";

import * as React from "react";
import type {
  MedicalAppointment,
  Medication,
  SkincareRoutine,
  SkincareStep,
} from "@/lib/types";
import { LcButton } from "@/components/lucare/lc-button";
import { GlassCard } from "@/components/lucare/glass-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  clientDeleteAppointment,
  clientUpsertAppointment,
  clientUpsertMedication,
} from "@/lib/data/medications-client";
import {
  clientDeleteRoutine,
  clientUpsertRoutine,
} from "@/lib/data/skincare-client";
import {
  clearSpanishFieldValidity,
  onSpanishRequiredInvalid,
} from "@/lib/spanish-field-validation";
import { EmptyState } from "@/components/lucare/empty-state";
import { getDemoState } from "@/lib/demo-store";
import { isDemoModeClient } from "@/lib/env";
import { useRouter } from "next/navigation";
import { confirmDelete } from "@/lib/feedback";
import { toast } from "sonner";

type Props = {
  routines: SkincareRoutine[];
  steps: SkincareStep[];
  medications: Medication[];
  appointments: MedicalAppointment[];
};

export function CuidadoTabs({
  routines: initialRoutines,
  steps: initialSteps,
  medications: initialMeds,
  appointments: initialAppts,
}: Props) {
  const router = useRouter();
  const [tab, setTab] = React.useState<"rutinas" | "medicamentos" | "citas">(
    "rutinas",
  );
  const [routines, setRoutines] = React.useState(initialRoutines);
  const [steps, setSteps] = React.useState(initialSteps);
  const [editRoutineId, setEditRoutineId] = React.useState<string | null>(null);
  const [routineBusy, setRoutineBusy] = React.useState(false);

  const [meds, setMeds] = React.useState(initialMeds);
  const [appts, setAppts] = React.useState(initialAppts);
  const [editApptId, setEditApptId] = React.useState<string | null>(null);

  const [apptForm, setApptForm] = React.useState({
    title: "",
    provider: "",
    location: "",
    start_date: "",
    start_time: "",
    end_date: "",
    end_time: "",
    notes: "",
    reminder_enabled: true,
    reminder_minutes_before: 60,
  });

  const [routineForm, setRoutineForm] = React.useState({
    name: "",
    period: "am" as SkincareRoutine["period"],
    reminder_enabled: false,
    reminder_start_time: "07:00",
    reminder_end_time: "09:00",
    reminder_interval_minutes: 30,
  });

  const [medForm, setMedForm] = React.useState({
    name: "",
    dosage: "",
    reminder_enabled: true,
    reminder_start_time: "08:00",
    reminder_end_time: "10:00",
    reminder_interval_minutes: 60,
  });

  const tabs = [
    { id: "rutinas" as const, label: "Rutinas" },
    { id: "medicamentos" as const, label: "Medicamentos" },
    { id: "citas" as const, label: "Citas" },
  ];

  const resetRoutineForm = () => {
    setEditRoutineId(null);
    setRoutineForm({
      name: "",
      period: "am",
      reminder_enabled: false,
      reminder_start_time: "07:00",
      reminder_end_time: "09:00",
      reminder_interval_minutes: 30,
    });
  };

  const saveRoutine = async (e: React.FormEvent) => {
    e.preventDefault();
    setRoutineBusy(true);
    try {
      const saved = await clientUpsertRoutine(editRoutineId, routineForm);
      if (!saved && !isDemoModeClient()) {
        toast.error("No se pudo guardar la rutina");
        return;
      }
      if (isDemoModeClient()) {
        setRoutines(getDemoState().routines);
      } else if (saved) {
        setRoutines((prev) => {
          const next = editRoutineId
            ? prev.map((r) => (r.id === saved.id ? saved : r))
            : [...prev, saved];
          return [...next].sort((a, b) => a.sort_order - b.sort_order);
        });
        router.refresh();
      }
      toast.success(editRoutineId ? "Rutina actualizada" : "Rutina guardada");
      resetRoutineForm();
    } finally {
      setRoutineBusy(false);
    }
  };

  const startEditRoutine = (r: SkincareRoutine) => {
    setEditRoutineId(r.id);
    setRoutineForm({
      name: r.name,
      period: r.period,
      reminder_enabled: r.reminder_enabled,
      reminder_start_time: r.reminder_start_time?.slice(0, 5) ?? "07:00",
      reminder_end_time: r.reminder_end_time?.slice(0, 5) ?? "09:00",
      reminder_interval_minutes: r.reminder_interval_minutes ?? 30,
    });
  };

  const removeRoutine = async (id: string) => {
    if (!confirmDelete("¿Eliminar esta rutina y sus pasos asociados?")) return;
    setRoutineBusy(true);
    try {
      const ok = await clientDeleteRoutine(id);
      if (!ok) {
        toast.error("No se pudo eliminar la rutina");
        return;
      }
      if (isDemoModeClient()) {
        setRoutines(getDemoState().routines);
        setSteps(getDemoState().steps);
      } else {
        setRoutines((prev) => prev.filter((r) => r.id !== id));
        setSteps((prev) => prev.filter((s) => s.routine_id !== id));
        router.refresh();
      }
      if (editRoutineId === id) resetRoutineForm();
      toast.success("Rutina eliminada");
    } finally {
      setRoutineBusy(false);
    }
  };

  const resetApptForm = () => {
    setEditApptId(null);
    setApptForm({
      title: "",
      provider: "",
      location: "",
      start_date: "",
      start_time: "",
      end_date: "",
      end_time: "",
      notes: "",
      reminder_enabled: true,
      reminder_minutes_before: 60,
    });
  };

  const toIsoEc = (date: string, time: string) =>
    new Date(`${date}T${time || "09:00"}:00-05:00`).toISOString();

  const saveAppt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apptForm.start_date) {
      toast.error("Indica la fecha de la cita");
      return;
    }
    const starts = toIsoEc(apptForm.start_date, apptForm.start_time || "09:00");
    const ends =
      apptForm.end_date && apptForm.end_time
        ? toIsoEc(apptForm.end_date, apptForm.end_time)
        : null;
    const saved = await clientUpsertAppointment(editApptId, {
      title: apptForm.title,
      provider: apptForm.provider || null,
      location: apptForm.location || null,
      starts_at: starts,
      ends_at: ends,
      notes: apptForm.notes || null,
      reminder_enabled: apptForm.reminder_enabled,
      reminder_minutes_before: apptForm.reminder_minutes_before,
    });
    if (isDemoModeClient()) {
      setAppts(
        getDemoState().appointments.sort(
          (a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime(),
        ),
      );
    } else if (saved) {
      setAppts((prev) => {
        const next = editApptId
          ? prev.map((a) => (a.id === saved.id ? saved : a))
          : [...prev, saved];
        return next.sort(
          (a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime(),
        );
      });
      router.refresh();
    }
    toast.success(editApptId ? "Cita actualizada" : "Cita guardada");
    resetApptForm();
  };

  const removeAppt = async (id: string) => {
    if (!confirmDelete("¿Eliminar esta cita?")) return;
    const ok = await clientDeleteAppointment(id);
    if (!ok) {
      toast.error("No se pudo eliminar la cita");
      return;
    }
    if (isDemoModeClient()) {
      setAppts(
        getDemoState().appointments.sort(
          (a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime(),
        ),
      );
    } else {
      setAppts((prev) => prev.filter((a) => a.id !== id));
      router.refresh();
    }
    if (editApptId === id) resetApptForm();
    toast.success("Cita eliminada");
  };

  const startEditAppt = (a: MedicalAppointment) => {
    setEditApptId(a.id);
    const startLocal = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Guayaquil",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(a.starts_at));
    const startTime = new Intl.DateTimeFormat("en-GB", {
      timeZone: "America/Guayaquil",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date(a.starts_at));
    let endDate = "";
    let endTime = "";
    if (a.ends_at) {
      endDate = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Guayaquil",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date(a.ends_at));
      endTime = new Intl.DateTimeFormat("en-GB", {
        timeZone: "America/Guayaquil",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(new Date(a.ends_at));
    }
    setApptForm({
      title: a.title,
      provider: a.provider ?? "",
      location: a.location ?? "",
      start_date: startLocal,
      start_time: startTime,
      end_date: endDate,
      end_time: endTime,
      notes: a.notes ?? "",
      reminder_enabled: a.reminder_enabled,
      reminder_minutes_before: a.reminder_minutes_before ?? 60,
    });
  };

  const saveMed = (e: React.FormEvent) => {
    e.preventDefault();
    clientUpsertMedication(null, {
      ...medForm,
      dosage: medForm.dosage || null,
    });
    setMeds(getDemoState().medications.filter((m) => m.is_active));
    toast.success("Medicamento guardado");
    setMedForm({
      name: "",
      dosage: "",
      reminder_enabled: true,
      reminder_start_time: "08:00",
      reminder_end_time: "10:00",
      reminder_interval_minutes: 60,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <LcButton
            key={t.id}
            type="button"
            variant={tab === t.id ? "pri" : "ghost"}
            size="sm"
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </LcButton>
        ))}
      </div>

      {tab === "rutinas" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <GlassCard className="p-4 space-y-3">
            <p className="silk">tus rutinas</p>
            {routines.length === 0 ? (
              <EmptyState
                title="Sin rutinas"
                description="Crea una rutina de mañana, noche o personalizada."
              />
            ) : (
            <ul className="space-y-2 text-sm">
              {routines.map((r) => (
                <li key={r.id} className="border-b border-border pb-2">
                  <div className="flex justify-between gap-2 items-start">
                  <p className="font-medium">{r.name}</p>
                  <div className="flex gap-1 shrink-0">
                    <LcButton type="button" variant="ghost" size="sm" disabled={routineBusy} onClick={() => startEditRoutine(r)}>
                      Editar
                    </LcButton>
                    <LcButton type="button" variant="ghost" size="sm" disabled={routineBusy} onClick={() => void removeRoutine(r.id)}>
                      Eliminar
                    </LcButton>
                  </div>
                  </div>
                  <p className="font-mono text-xs text-muted-foreground uppercase">
                    {r.period}
                    {r.reminder_enabled &&
                      ` · ${r.reminder_start_time?.slice(0, 5)}–${r.reminder_end_time?.slice(0, 5)} cada ${r.reminder_interval_minutes} min`}
                  </p>
                  <ul className="mt-1 text-xs text-muted-foreground">
                    {steps
                      .filter((s) => s.routine_id === r.id)
                      .map((s) => (
                        <li key={s.id}>· {s.title}</li>
                      ))}
                  </ul>
                </li>
              ))}
            </ul>
            )}
          </GlassCard>
          <GlassCard className="p-4">
            <p className="silk mb-3">{editRoutineId ? "editar rutina" : "nueva rutina"}</p>
            <form className="space-y-3" onSubmit={(e) => void saveRoutine(e)}>
              <div>
                <Label htmlFor="r-name">Nombre</Label>
                <Input
                  id="r-name"
                  required
                  value={routineForm.name}
                  onInvalid={onSpanishRequiredInvalid}
                  onChange={(e) => {
                    clearSpanishFieldValidity(e);
                    setRoutineForm((f) => ({ ...f, name: e.target.value }));
                  }}
                />
              </div>
              <div>
                <Label htmlFor="r-period">Periodo</Label>
                <select
                  id="r-period"
                  className="w-full h-10 rounded-md border border-border bg-surface px-3 text-sm"
                  value={routineForm.period}
                  onChange={(e) =>
                    setRoutineForm((f) => ({
                      ...f,
                      period: e.target.value as "am" | "pm" | "custom",
                    }))
                  }
                >
                  <option value="am">Mañana</option>
                  <option value="pm">Noche</option>
                  <option value="custom">Personalizada</option>
                </select>
              </div>
              <ReminderFields
                enabled={routineForm.reminder_enabled}
                onEnabled={(v) =>
                  setRoutineForm((f) => ({ ...f, reminder_enabled: v }))
                }
                start={routineForm.reminder_start_time}
                end={routineForm.reminder_end_time}
                interval={routineForm.reminder_interval_minutes}
                onStart={(v) => setRoutineForm((f) => ({ ...f, reminder_start_time: v }))}
                onEnd={(v) => setRoutineForm((f) => ({ ...f, reminder_end_time: v }))}
                onInterval={(v) =>
                  setRoutineForm((f) => ({ ...f, reminder_interval_minutes: v }))
                }
              />
              <div className="flex gap-2">
                <LcButton type="submit" variant="pri" className="flex-1" disabled={routineBusy}>
                  {editRoutineId ? "Actualizar rutina" : "Guardar rutina"}
                </LcButton>
                {editRoutineId ? (
                  <LcButton type="button" variant="ghost" onClick={resetRoutineForm}>
                    Cancelar
                  </LcButton>
                ) : null}
              </div>
            </form>
          </GlassCard>
        </div>
      )}

      {tab === "medicamentos" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <GlassCard className="p-4 space-y-2 min-h-0">
            <p className="silk">activos</p>
            {meds.length === 0 ? (
              <EmptyState
                title="Sin medicamentos"
                description="Añade uno con el formulario de la derecha."
              />
            ) : null}
            {meds.map((m) => (
              <div key={m.id} className="border-b border-border pb-2 text-sm">
                <p className="font-medium">
                  {m.name} {m.dosage && <span className="text-muted-foreground">({m.dosage})</span>}
                </p>
                {m.reminder_enabled && (
                  <p className="font-mono text-xs text-muted-foreground">
                    {m.reminder_start_time?.slice(0, 5)}–{m.reminder_end_time?.slice(0, 5)} · cada{" "}
                    {m.reminder_interval_minutes} min
                  </p>
                )}
              </div>
            ))}
          </GlassCard>
          <GlassCard className="p-4">
            <p className="silk mb-3">nuevo medicamento</p>
            <form className="space-y-3" onSubmit={saveMed}>
              <div>
                <Label htmlFor="m-name">Nombre</Label>
                <Input
                  id="m-name"
                  required
                  value={medForm.name}
                  onChange={(e) => setMedForm((f) => ({ ...f, name: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="m-dose">Dosis</Label>
                <Input
                  id="m-dose"
                  value={medForm.dosage}
                  onChange={(e) => setMedForm((f) => ({ ...f, dosage: e.target.value }))}
                />
              </div>
              <ReminderFields
                enabled={medForm.reminder_enabled}
                onEnabled={(v) => setMedForm((f) => ({ ...f, reminder_enabled: v }))}
                start={medForm.reminder_start_time}
                end={medForm.reminder_end_time}
                interval={medForm.reminder_interval_minutes}
                onStart={(v) => setMedForm((f) => ({ ...f, reminder_start_time: v }))}
                onEnd={(v) => setMedForm((f) => ({ ...f, reminder_end_time: v }))}
                onInterval={(v) => setMedForm((f) => ({ ...f, reminder_interval_minutes: v }))}
              />
              <LcButton type="submit" variant="pri" className="w-full">
                Guardar medicamento
              </LcButton>
            </form>
          </GlassCard>
        </div>
      )}

      {tab === "citas" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <GlassCard className="p-4">
            <p className="silk mb-3">próximas citas</p>
            <ul className="space-y-3 text-sm">
              {appts.length === 0 ? (
                <EmptyState title="Sin citas" description="Programa una cita con el formulario." />
              ) : null}
              {appts.map((a) => (
                <li key={a.id} className="flex flex-col gap-1 border-b border-border pb-2">
                  <div className="flex justify-between gap-2">
                    <span className="font-medium">{a.title}</span>
                    <div className="flex gap-1">
                      <LcButton type="button" variant="ghost" size="sm" onClick={() => startEditAppt(a)}>
                        Editar
                      </LcButton>
                      <LcButton type="button" variant="ghost" size="sm" onClick={() => removeAppt(a.id)}>
                        Eliminar
                      </LcButton>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-muted-foreground">
                    {new Intl.DateTimeFormat("es-EC", {
                      timeZone: "America/Guayaquil",
                      dateStyle: "medium",
                      timeStyle: "short",
                    }).format(new Date(a.starts_at))}
                  </span>
                  {a.provider && (
                    <span className="text-muted-foreground">{a.provider}</span>
                  )}
                </li>
              ))}
            </ul>
          </GlassCard>
          <GlassCard className="p-4">
            <p className="silk mb-3">{editApptId ? "editar cita" : "nueva cita"}</p>
            <form className="space-y-3" onSubmit={saveAppt}>
              <div>
                <Label htmlFor="a-title">Título</Label>
                <Input
                  id="a-title"
                  required
                  value={apptForm.title}
                  onChange={(e) => setApptForm((f) => ({ ...f, title: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="a-prov">Profesional / centro</Label>
                <Input
                  id="a-prov"
                  value={apptForm.provider}
                  onChange={(e) => setApptForm((f) => ({ ...f, provider: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="a-loc">Ubicación</Label>
                <Input
                  id="a-loc"
                  value={apptForm.location}
                  onChange={(e) => setApptForm((f) => ({ ...f, location: e.target.value }))}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="a-start-date">Fecha</Label>
                  <Input
                    id="a-start-date"
                    type="date"
                    required
                    lang="es-EC"
                    value={apptForm.start_date}
                    onInvalid={onSpanishRequiredInvalid}
                    onChange={(e) => {
                      clearSpanishFieldValidity(e);
                      setApptForm((f) => ({ ...f, start_date: e.target.value }));
                    }}
                  />
                </div>
                <div>
                  <Label htmlFor="a-start-time">Hora</Label>
                  <Input
                    id="a-start-time"
                    type="time"
                    lang="es-EC"
                    value={apptForm.start_time}
                    onChange={(e) => setApptForm((f) => ({ ...f, start_time: e.target.value }))}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="a-end-date">Fin — fecha (opc.)</Label>
                  <Input
                    id="a-end-date"
                    type="date"
                    lang="es-EC"
                    value={apptForm.end_date}
                    onChange={(e) => setApptForm((f) => ({ ...f, end_date: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="a-end-time">Fin — hora</Label>
                  <Input
                    id="a-end-time"
                    type="time"
                    lang="es-EC"
                    value={apptForm.end_time}
                    onChange={(e) => setApptForm((f) => ({ ...f, end_time: e.target.value }))}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 items-center">
                <Label>Recordatorio</Label>
                <Switch
                  checked={apptForm.reminder_enabled}
                  onCheckedChange={(v) => setApptForm((f) => ({ ...f, reminder_enabled: v }))}
                />
              </div>
              {apptForm.reminder_enabled && (
                <div>
                  <Label htmlFor="a-rem">Minutos antes</Label>
                  <Input
                    id="a-rem"
                    type="number"
                    min={5}
                    step={5}
                    value={apptForm.reminder_minutes_before}
                    onChange={(e) =>
                      setApptForm((f) => ({
                        ...f,
                        reminder_minutes_before: Number(e.target.value),
                      }))
                    }
                  />
                </div>
              )}
              <div className="flex gap-2">
                <LcButton type="submit" variant="pri" className="flex-1">
                  Guardar cita
                </LcButton>
                {editApptId && (
                  <LcButton type="button" variant="ghost" onClick={resetApptForm}>
                    Cancelar
                  </LcButton>
                )}
              </div>
            </form>
          </GlassCard>
        </div>
      )}
    </div>
  );
}

function ReminderFields({
  enabled,
  onEnabled,
  start,
  end,
  interval,
  onStart,
  onEnd,
  onInterval,
}: {
  enabled: boolean;
  onEnabled: (v: boolean) => void;
  start: string;
  end: string;
  interval: number;
  onStart: (v: string) => void;
  onEnd: (v: string) => void;
  onInterval: (v: number) => void;
}) {
  return (
    <fieldset className="space-y-2 border border-border rounded-[var(--r)] p-3">
      <legend className="text-xs font-mono text-muted-foreground px-1">
        Recordatorio (inicio · fin · frecuencia)
      </legend>
      <LinkRow label="Recordatorios" checked={enabled} onCheckedChange={onEnabled} />
      {enabled && (
        <>
          <FieldRow label="Inicio">
            <Input
              type="time"
              lang="es-EC"
              value={start}
              onChange={(e) => onStart(e.target.value)}
            />
          </FieldRow>
          <FieldRow label="Fin">
            <Input type="time" lang="es-EC" value={end} onChange={(e) => onEnd(e.target.value)} />
          </FieldRow>
          <FieldRow label="Cada (min)">
            <Input
              type="number"
              min={5}
              step={5}
              value={interval}
              onChange={(e) => onInterval(Number(e.target.value))}
            />
          </FieldRow>
        </>
      )}
    </fieldset>
  );
}

function LinkRow({
  label,
  checked,
  onCheckedChange,
}: {
  label: string;
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
}) {
  return (
    <FieldRow label={label}>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </FieldRow>
  );
}

function FieldRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[1fr_auto] gap-2 items-center text-sm">
      <Label>{label}</Label>
      {children}
    </div>
  );
}