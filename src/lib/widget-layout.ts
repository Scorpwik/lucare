import type { DashboardWidget, WidgetKey } from "@/lib/types";

/** Ancho relativo en la rejilla (1 estrecho · 2 medio · 3 ancho). */
export type WidgetWidth = 1 | 2 | 3;
export type WidgetHeight = 1 | 2;

export const DEFAULT_WIDGET_WIDTH: Record<WidgetKey, WidgetWidth> = {
  saludo: 3,
  ia_insight: 2,
  bloqueador: 1,
  rutina_am: 1,
  pastillas: 1,
  citas: 1,
  gimnasio: 1,
  cuerpo_resumen: 1,
  sueno: 1,
  habitos_racha: 2,
  animo: 2,
  cuidado_personal: 2,
  agenda: 2,
  tareas: 2,
};

export const DEFAULT_WIDGET_HEIGHT: Record<WidgetKey, WidgetHeight> = {
  saludo: 1,
  ia_insight: 1,
  bloqueador: 1,
  rutina_am: 1,
  pastillas: 1,
  citas: 1,
  gimnasio: 1,
  cuerpo_resumen: 1,
  sueno: 1,
  habitos_racha: 1,
  animo: 1,
  cuidado_personal: 1,
  agenda: 2,
  tareas: 2,
};

export function resolvedWidgetWidth(w: Pick<DashboardWidget, "widget_key" | "col_span">): WidgetWidth {
  if (w.col_span >= 1 && w.col_span <= 3) return w.col_span as WidgetWidth;
  return DEFAULT_WIDGET_WIDTH[w.widget_key] ?? 1;
}

export function resolvedWidgetHeight(w: Pick<DashboardWidget, "widget_key" | "row_span">): WidgetHeight {
  if (w.row_span === 2) return 2;
  if (w.row_span === 1) return 1;
  return DEFAULT_WIDGET_HEIGHT[w.widget_key] ?? 1;
}

const WIDTH_CLASS: Record<WidgetWidth, string> = {
  1: "col-span-1 sm:col-span-1 lg:col-span-1 xl:col-span-2 3xl:col-span-4",
  2: "col-span-2 sm:col-span-2 lg:col-span-2 xl:col-span-4 3xl:col-span-8",
  3: "col-span-2 sm:col-span-2 lg:col-span-4 xl:col-span-6 3xl:col-span-12",
};

/** Clases Tailwind para la celda del widget según su layout guardado. */
export function widgetLayoutClasses(w: DashboardWidget): string {
  const width = resolvedWidgetWidth(w);
  const height = resolvedWidgetHeight(w);
  return [
    "min-w-0 self-start",
    WIDTH_CLASS[width],
    height === 2 ? "xl:row-span-2" : "",
  ]
    .filter(Boolean)
    .join(" ");
}