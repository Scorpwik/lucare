import Link from "next/link";
import { fetchAgendaEntries } from "@/lib/data/agenda";
import { fetchIntegrationStatuses } from "@/lib/data/integrations";
import { AgendaList } from "@/components/agenda/agenda-list";
import { AgendaTimeline } from "@/components/agenda/agenda-timeline";
import { GlassCard } from "@/components/lucare/glass-card";

export async function AgendaWidget() {
  const [entries, statuses] = await Promise.all([
    fetchAgendaEntries({ limit: 10 }),
    fetchIntegrationStatuses(),
  ]);

  const anyConnected = statuses.some((s) => s.connected);
  const subtitle =
    anyConnected || entries.length > 0 ? "sincronizada" : "demo / sin conectar";

  return (
    <GlassCard
      className="p-4 sm:p-5 flex flex-col min-h-0 max-h-[min(22rem,52vh)] @container"
      domain="sleep"
    >
      <p className="silk mb-3 shrink-0">agenda · {subtitle}</p>
      <div className="hidden @lg:block min-h-0 flex-1 overflow-y-auto pr-0.5">
        <AgendaTimeline entries={entries} daysAhead={4} />
      </div>
      <div className="@lg:hidden min-h-0 flex-1 overflow-y-auto">
        <AgendaList entries={entries.slice(0, 5)} compact />
      </div>
      <Link
        href="/agenda"
        className="silk mt-3 shrink-0 text-[11px] text-muted-foreground hover:text-foreground"
      >
        Ver todos →
      </Link>
    </GlassCard>
  );
}