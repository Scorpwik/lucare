import { Suspense, type ReactNode } from "react";
import { HoyDashboard } from "@/components/hoy/hoy-dashboard";
import { IsolateWidget } from "@/components/hoy/isolate-widget";
import { SaludoWidget } from "@/components/hoy/widgets/saludo-widget";
import { BloqueadorWidget } from "@/components/hoy/widgets/bloqueador-widget";
import { LoadingState } from "@/components/lucare/loading-state";
import { RutinaAmWidget } from "@/components/hoy/widgets/rutina-am-widget";
import { PastillasWidget } from "@/components/hoy/widgets/pastillas-widget";
import { CitasWidget } from "@/components/hoy/widgets/citas-widget";
import { AgendaWidget } from "@/components/hoy/widgets/agenda-widget";
import { TareasWidget } from "@/components/hoy/widgets/tareas-widget";
import { GimnasioWidget } from "@/components/hoy/widgets/gimnasio-widget";
import { CuerpoResumenWidget } from "@/components/hoy/widgets/cuerpo-resumen-widget";
import { SuenoWidget } from "@/components/hoy/widgets/sueno-widget";
import { HabitosRachaWidget } from "@/components/hoy/widgets/habitos-racha-widget";
import { AnimoWidget } from "@/components/hoy/widgets/animo-widget";
import { CuidadoPersonalWidget } from "@/components/hoy/widgets/cuidado-personal-widget";
import { IaInsightWidget } from "@/components/hoy/widgets/ia-insight-widget";
import { WidgetErrorBoundary } from "@/components/hoy/widget-error-boundary";
import { fetchDashboardWidgets } from "@/lib/data/dashboard";
import type { WidgetKey } from "@/lib/types";

function tile(name: string, node: ReactNode) {
  return (
    <WidgetErrorBoundary name={name}>
      <Suspense fallback={<LoadingState />}>{node}</Suspense>
    </WidgetErrorBoundary>
  );
}

function rsc(name: string, render: () => Promise<ReactNode> | ReactNode) {
  return tile(name, <IsolateWidget name={name} render={render} />);
}

export async function HoyPageContent() {
  let initialWidgets = [];
  try {
    initialWidgets = await fetchDashboardWidgets();
  } catch (err) {
    console.error("[hoy] widgets", err);
    throw err;
  }

  const childrenMap: Record<WidgetKey, ReactNode> = {
    saludo: rsc("Saludo", () => SaludoWidget()),
    ia_insight: rsc("Insight", () => IaInsightWidget()),
    bloqueador: tile("Bloqueador", <BloqueadorWidget />),
    rutina_am: rsc("Rutina mañana", () => RutinaAmWidget()),
    pastillas: rsc("Medicación", () => PastillasWidget()),
    citas: rsc("Citas", () => CitasWidget()),
    gimnasio: rsc("Gimnasio", () => GimnasioWidget()),
    cuerpo_resumen: rsc("Cuerpo", () => CuerpoResumenWidget()),
    sueno: rsc("Sueño", () => SuenoWidget()),
    habitos_racha: rsc("Hábitos", () => HabitosRachaWidget()),
    animo: rsc("Ánimo", () => AnimoWidget()),
    cuidado_personal: rsc("Cuidado personal", () => CuidadoPersonalWidget()),
    agenda: rsc("Agenda", () => AgendaWidget()),
    tareas: rsc("Tareas", () => TareasWidget()),
  };

  return <HoyDashboard childrenMap={childrenMap} initialWidgets={initialWidgets} />;
}
