import Link from "next/link";
import type { AgendaEntry } from "@/lib/types";
import {
  agendaEntryHref,
  formatAgendaDuration,
  formatAgendaTimePrimary,
  formatAgendaTimeSecondary,
} from "@/lib/agenda-display";
import { DomainChip } from "@/components/lucare/domain-chip";
import { EmptyState } from "@/components/lucare/empty-state";

type Props = {
  entries: AgendaEntry[];
  compact?: boolean;
  wide?: boolean;
};

export function AgendaList({ entries, compact, wide }: Props) {
  if (entries.length === 0) {
    return (
      <EmptyState
        title="Agenda vacía"
        description="Añade citas en Cuidado o conecta Google Calendar / Notion en Ajustes."
      />
    );
  }

  return (
    <ul>
      {entries.map((ev) => {
        const duration = wide ? formatAgendaDuration(ev) : null;
        const secondary = formatAgendaTimeSecondary(ev, wide);
        const dest = agendaEntryHref(ev);
        return (
          <li key={`${ev.kind}-${ev.id}`}>
            <Link
              href={dest.href}
              target={dest.external ? "_blank" : undefined}
              rel={dest.external ? "noreferrer" : undefined}
              className={`flex gap-3 items-start py-2.5 border-b border-border text-sm lc-card-interactive rounded-[var(--r-sm)] px-1 -mx-1 hover:bg-surface/40 ${
                compact ? "gap-2" : ""
              }`}
            >
            <div
              className={`font-mono text-xs text-muted-foreground tabular-nums shrink-0 leading-snug ${
                compact ? "w-[4.25rem]" : wide ? "w-[6.75rem]" : "w-[5rem]"
              }`}
            >
              <time dateTime={ev.starts_at} className="block whitespace-nowrap">
                {formatAgendaTimePrimary(ev, wide)}
              </time>
              {wide && secondary ? (
                <span className="block whitespace-nowrap text-[10px] mt-0.5">{secondary}</span>
              ) : null}
            </div>
            <div className="flex-1 min-w-0">
              <span className="lc-card-title font-medium block leading-snug">{ev.title}</span>
              {wide && duration ? (
                <span className="text-xs font-mono text-muted-foreground">{duration}</span>
              ) : null}
            </div>
            <DomainChip
              label={ev.source_label}
              domain={
                ev.kind === "notion_task"
                  ? "sleep"
                  : ev.kind === "appointment"
                    ? "pill"
                    : undefined
              }
            />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}