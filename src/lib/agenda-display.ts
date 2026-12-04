import { TIMEZONE } from "@/lib/env";
import type { AgendaEntry } from "@/lib/types";

type GoogleRawStart = { date?: string; dateTime?: string };

/** Infers all-day Google events from stored raw payload. */
export function isAgendaAllDay(entry: AgendaEntry): boolean {
  if (entry.kind === "notion_task") return false;
  if (entry.all_day) return true;
  if (entry.ends_at) {
    const mins =
      (new Date(entry.ends_at).getTime() - new Date(entry.starts_at).getTime()) / 60_000;
    if (mins >= 36 * 60) return true;
  }
  const raw = entry.raw;
  if (!raw || typeof raw !== "object") return false;
  const start = (raw as { start?: GoogleRawStart }).start;
  return Boolean(start?.date && !start?.dateTime);
}

export function isAgendaDateOnly(entry: AgendaEntry): boolean {
  if (entry.kind === "notion_task") return true;
  return isAgendaAllDay(entry);
}

/** Primary line for the agenda time column (no misleading durations). */
export function formatAgendaTimePrimary(entry: AgendaEntry, wide?: boolean): string {
  const d = new Date(entry.starts_at);
  if (isAgendaAllDay(entry)) {
    if (wide) {
      return new Intl.DateTimeFormat("es-EC", {
        timeZone: TIMEZONE,
        weekday: "short",
        day: "numeric",
        month: "short",
      }).format(d);
    }
    return "Todo el día";
  }
  if (entry.kind === "notion_task" || entry.date_only) {
    return new Intl.DateTimeFormat("es-EC", {
      timeZone: TIMEZONE,
      weekday: wide ? "short" : undefined,
      day: "numeric",
      month: "short",
    }).format(d);
  }
  if (wide) {
    return new Intl.DateTimeFormat("es-EC", {
      timeZone: TIMEZONE,
      weekday: "short",
      day: "numeric",
      month: "short",
    }).format(d);
  }
  return new Intl.DateTimeFormat("es-EC", {
    timeZone: TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function formatAgendaTimeSecondary(entry: AgendaEntry, wide?: boolean): string | null {
  if (isAgendaDateOnly(entry)) return null;
  const start = new Intl.DateTimeFormat("es-EC", {
    timeZone: TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(entry.starts_at));
  if (!wide) return start;
  if (!entry.ends_at) return start;
  const end = new Intl.DateTimeFormat("es-EC", {
    timeZone: TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(entry.ends_at));
  return `${start} – ${end}`;
}

function notionPageHref(entry: AgendaEntry): string | null {
  const raw = entry.raw;
  if (raw && typeof raw === "object") {
    const url = (raw as { url?: unknown }).url;
    if (typeof url === "string" && /^https?:\/\//.test(url)) return url;
    const id = (raw as { id?: unknown }).id;
    if (typeof id === "string" && id.length > 8) {
      return `https://www.notion.so/${id.replace(/-/g, "")}`;
    }
  }
  return null;
}

export function agendaEntryHref(entry: AgendaEntry): { href: string; external: boolean } {
  if (entry.kind === "appointment") return { href: "/cuidado", external: false };
  if (entry.kind === "notion_task") {
    const notion = notionPageHref(entry);
    if (notion) return { href: notion, external: true };
    return { href: "/agenda#deberes", external: false };
  }
  const raw = entry.raw;
  const htmlLink =
    raw && typeof raw === "object" && typeof (raw as { htmlLink?: unknown }).htmlLink === "string"
      ? (raw as { htmlLink: string }).htmlLink
      : null;
  if (htmlLink) return { href: htmlLink, external: true };
  return { href: "/agenda", external: false };
}

export function formatAgendaDuration(entry: AgendaEntry): string | null {
  if (isAgendaDateOnly(entry) || !entry.ends_at) return null;
  const mins = Math.round(
    (new Date(entry.ends_at).getTime() - new Date(entry.starts_at).getTime()) / 60_000,
  );
  if (mins < 1 || mins > 24 * 60) return null;
  return mins >= 60
    ? `${Math.floor(mins / 60)} h ${mins % 60 ? `${mins % 60} min` : ""}`.trim()
    : `${mins} min`;
}