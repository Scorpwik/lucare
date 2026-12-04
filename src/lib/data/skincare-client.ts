"use client";

import { getDemoState, setDemoState } from "@/lib/demo-store";
import { isDemoModeClient } from "@/lib/env";
import type { SkincareRoutine } from "@/lib/types";
import type { RoutineInput } from "@/lib/data/form-types";

export async function clientUpsertRoutine(
  id: string | null,
  input: RoutineInput,
): Promise<SkincareRoutine | null> {
  if (isDemoModeClient()) {
    const t = new Date().toISOString();
    setDemoState((prev) => {
      if (id) {
        return {
          ...prev,
          routines: prev.routines.map((r) =>
            r.id === id ? { ...r, ...input, updated_at: t } : r,
          ),
        };
      }
      const routine: SkincareRoutine = {
        id: crypto.randomUUID(),
        user_id: prev.userId,
        sort_order: prev.routines.length,
        reminder_start_time: input.reminder_start_time ?? null,
        reminder_end_time: input.reminder_end_time ?? null,
        reminder_interval_minutes: input.reminder_interval_minutes ?? null,
        created_at: t,
        updated_at: t,
        ...input,
      };
      return { ...prev, routines: [...prev.routines, routine] };
    });
    const list = getDemoState().routines;
    return id ? (list.find((r) => r.id === id) ?? null) : list[list.length - 1] ?? null;
  }

  const res = await fetch("/api/skincare/routines", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, ...input }),
  });
  if (!res.ok) return null;
  return (await res.json()) as SkincareRoutine;
}

export async function clientDeleteRoutine(id: string): Promise<boolean> {
  if (isDemoModeClient()) {
    setDemoState((prev) => ({
      ...prev,
      routines: prev.routines.filter((r) => r.id !== id),
      steps: prev.steps.filter((s) => s.routine_id !== id),
    }));
    return true;
  }
  const res = await fetch(`/api/skincare/routines?id=${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  return res.ok;
}