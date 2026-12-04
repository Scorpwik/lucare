import { NextResponse } from "next/server";
import {
  addDashboardWidget,
  fetchDashboardWidgets,
  removeDashboardWidget,
  reorderWidgets,
  updateWidgetLayout,
  updateWidgetVisibility,
} from "@/lib/data/dashboard";
import type { WidgetKey } from "@/lib/types";

export async function GET() {
  try {
    const widgets = await fetchDashboardWidgets();
    return NextResponse.json({ widgets });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

type PatchBody = {
  reorder?: WidgetKey[];
  visibility?: { key: WidgetKey; visible: boolean };
  add?: WidgetKey;
  remove?: WidgetKey;
  layout?: { key: WidgetKey; col_span?: number; row_span?: number };
};

export async function PATCH(request: Request) {
  let body: PatchBody;
  try {
    body = (await request.json()) as PatchBody;
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  try {
    if (body.reorder?.length) {
      await reorderWidgets(body.reorder);
    }
    if (body.visibility) {
      await updateWidgetVisibility(body.visibility.key, body.visibility.visible);
    }
    if (body.add) {
      await addDashboardWidget(body.add);
    }
    if (body.remove) {
      await removeDashboardWidget(body.remove);
    }
    if (body.layout) {
      await updateWidgetLayout(body.layout.key, {
        col_span: body.layout.col_span,
        row_span: body.layout.row_span,
      });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}