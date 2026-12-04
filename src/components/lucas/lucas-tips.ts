"use client";

import { getDemoState } from "@/lib/demo-store";
import { isDemoModeClient } from "@/lib/env";
import {
  formatCountdownMs,
  sunscreenDueAtFromLast,
  sunscreenIsDue,
} from "@/lib/sunscreen";
import type { UserSunscreenSettings } from "@/lib/types";

export type LucasTip = { text: string; source: "data" | "static" };

const STATIC_BY_PREFIX: Record<string, string[]> = {
  "/hoy": [
    "Toca una tarjeta para abrir su sección. Saludo abre Ajustes; los botones internos siguen funcionando.",
    "En Personalizar usa 1/2/3, Alto y las flechas para tamaño y orden. El ⋮⋮ arrastra.",
  ],
  "/asistente": [
    "Pregunta por sueño, gym o agenda; uso tus datos locales.",
    "Las sugerencias de la derecha son buenos primeros mensajes.",
  ],
  "/cuidado-personal": [
    "El bloqueador cuenta desde «Me lo puse».",
    "Ajusta el intervalo entre 1 h y 4 h.",
  ],
  "/cuidado": [
    "Aquí van pastillas y citas médicas.",
    "Los recordatorios respetan tu ventana activa.",
  ],
  "/gimnasio": [
    "Inicia una sesión y registra series al vuelo.",
    "El volumen semanal aparece en Progreso cuando cierras sesiones.",
  ],
  "/cuerpo": [
    "Registra peso y composición cuando puedas.",
    "Las fotos de progreso quedan en la línea de tiempo.",
  ],
  "/sueno-habitos": [
    "El sueño y los hábitos comparten racha.",
    "Un log breve cada noche ayuda al asistente.",
  ],
  "/mente": [
    "Anotar el ánimo toma menos de un minuto.",
    "Revisa patrones en la misma vista.",
  ],
  "/agenda": [
    "Sincroniza Google o Notion en Ajustes si hace falta actualizar.",
    "Las tareas pendientes aparecen en Hoy.",
  ],
  "/ajustes": [
    "Activa notificaciones push para recordatorios.",
    "Puedes ocultarme aquí si prefieres concentrarte.",
  ],
};

function matchPrefix(pathname: string): string {
  const keys = Object.keys(STATIC_BY_PREFIX).sort((a, b) => b.length - a.length);
  return keys.find((k) => pathname === k || pathname.startsWith(`${k}/`)) ?? "/hoy";
}

function dataTipForPath(
  pathname: string,
  now: Date,
  options?: { gymSessionActive?: boolean; sunscreen?: UserSunscreenSettings | null },
): LucasTip | null {
  const prefix = matchPrefix(pathname);
  if (isDemoModeClient() && (prefix === "/hoy" || prefix === "/agenda")) {
    const s = getDemoState();
    const pendingTasks = s.tasks.filter((t) => !t.completed).length;
    const nextEvent = [...s.externalEvents].sort((a, b) =>
      a.starts_at.localeCompare(b.starts_at),
    )[0];
    if (nextEvent) {
      const when = new Intl.DateTimeFormat("es-EC", {
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(nextEvent.starts_at));
      return {
        text: `Próximo en agenda: ${nextEvent.title} (${when}). Tienes ${pendingTasks} pendiente(s).`,
        source: "data",
      };
    }
    if (pendingTasks > 0) {
      return { text: `${pendingTasks} deber(es) pendiente(s) en demo.`, source: "data" };
    }
  }
  if (prefix === "/gimnasio" && options?.gymSessionActive) {
    return { text: "Tienes una sesión activa. Registra series o finaliza cuando termines.", source: "data" };
  }
  if (prefix === "/cuidado-personal" || prefix === "/hoy") {
    const spf = options?.sunscreen;
    if (spf?.last_applied_at) {
      if (sunscreenIsDue(spf, now)) {
        return { text: "Toca reaplicar bloqueador solar.", source: "data" };
      }
      const dueAt = sunscreenDueAtFromLast(
        spf.last_applied_at,
        spf.reapply_interval_minutes,
      );
      if (dueAt) {
        const ms = dueAt.getTime() - now.getTime();
        if (ms > 0) {
          return {
            text: `Reaplica SPF en ${formatCountdownMs(ms)}.`,
            source: "data",
          };
        }
      }
    }
  }
  return null;
}

export function tipsForPath(
  pathname: string,
  now = new Date(),
  options?: { gymSessionActive?: boolean; sunscreen?: UserSunscreenSettings | null },
): LucasTip[] {
  const prefix = matchPrefix(pathname);
  let staticList = [...(STATIC_BY_PREFIX[prefix] ?? STATIC_BY_PREFIX["/hoy"])];
  if (prefix === "/gimnasio" && options?.gymSessionActive) {
    staticList = staticList.filter((t) => !t.toLowerCase().includes("inicia una sesión"));
  }
  const data = dataTipForPath(pathname, now, options);
  const tips: LucasTip[] = data ? [data] : [];
  for (const t of staticList) tips.push({ text: t, source: "static" });
  return tips.length ? tips : [{ text: "¡Hola! Soy Lucas, tu compañero en LuCare.", source: "static" }];
}
