"use client";

import * as React from "react";
import type { UserSunscreenSettings } from "@/lib/types";
import {
  clientFetchSunscreenSettings,
  clientGetSunscreenSettings,
  demoSunscreenFallback,
} from "@/lib/data/sunscreen-client";
import { isDemoModeClient } from "@/lib/env";
import {
  formatCountdownMs,
  sunscreenDueAtFromLast,
  sunscreenIsDue,
  sunscreenProgress,
} from "@/lib/sunscreen";
import { scheduleSunscreenClientReminder } from "@/lib/sunscreen-notify-client";

export function useSunscreenCountdown() {
  const [settings, setSettings] = React.useState<UserSunscreenSettings | null>(null);
  const [now, setNow] = React.useState<Date | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const s = isDemoModeClient()
          ? clientGetSunscreenSettings()
          : await clientFetchSunscreenSettings();
        if (!cancelled) setSettings(s ?? demoSunscreenFallback());
      } catch {
        if (!cancelled) setSettings(demoSunscreenFallback());
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  React.useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const derivedDueAt = settings
    ? sunscreenDueAtFromLast(settings.last_applied_at, settings.reapply_interval_minutes)
    : null;
  const due = settings && now ? sunscreenIsDue(settings, now) : false;
  const progress =
    settings && now && derivedDueAt
      ? sunscreenProgress(
          settings.last_applied_at,
          derivedDueAt.toISOString(),
          now,
        )
      : 0;

  const remainingMs =
    derivedDueAt && now && !due
      ? Math.max(0, derivedDueAt.getTime() - now.getTime())
      : null;

  const countdownLabel =
    due || remainingMs === null
      ? null
      : formatCountdownMs(remainingMs);

  const derivedDueIso = derivedDueAt?.toISOString() ?? null;
  React.useEffect(() => {
    if (derivedDueIso) {
      scheduleSunscreenClientReminder(derivedDueIso);
    }
  }, [derivedDueIso]);

  const refresh = React.useCallback(async () => {
    try {
      const s = isDemoModeClient()
        ? clientGetSunscreenSettings()
        : await clientFetchSunscreenSettings();
      setSettings(s ?? demoSunscreenFallback());
    } catch {
      setSettings(demoSunscreenFallback());
    }
  }, []);

  return {
    settings,
    now,
    due,
    progress,
    countdownLabel,
    refresh,
    setSettings,
  };
}