"use client";

import * as React from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  pointerWithin,
  rectIntersection,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
  type KeyboardCoordinateGetter,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { DashboardWidget, WidgetKey } from "@/lib/types";
import {
  clientFetchWidgets,
  clientGetWidgets,
  clientRemoveWidget,
  clientReorderWidgets,
  clientToggleWidget,
  clientUpdateWidgetLayout,
} from "@/lib/data/dashboard-client";
import { isDemoModeClient } from "@/lib/env";
import { friendlyError } from "@/lib/feedback";
import { EmptyState } from "@/components/lucare/empty-state";
import { ErrorState } from "@/components/lucare/error-state";
import { LoadingState } from "@/components/lucare/loading-state";
import { LcButton } from "@/components/lucare/lc-button";
import { ArrowDown, ArrowUp, EyeOff, GripVertical, X } from "lucide-react";
import {
  resolvedWidgetHeight,
  widgetLayoutClasses,
  type WidgetWidth,
} from "@/lib/widget-layout";
import { useDndReady } from "@/lib/use-client-time";
import { WidgetTileShell } from "@/components/hoy/widget-tile-shell";
import { WidgetCatalogPanel } from "@/components/hoy/widget-catalog-panel";

type Props = {
  childrenMap: Record<WidgetKey, React.ReactNode>;
  initialWidgets: DashboardWidget[];
  personalize: boolean;
};

const KEYBOARD_STEP = 28;

const compactKeyboardCoordinates: KeyboardCoordinateGetter = (
  event,
  { currentCoordinates },
) => {
  switch (event.code) {
    case "ArrowRight":
      return { ...currentCoordinates, x: currentCoordinates.x + KEYBOARD_STEP };
    case "ArrowLeft":
      return { ...currentCoordinates, x: currentCoordinates.x - KEYBOARD_STEP };
    case "ArrowDown":
      return { ...currentCoordinates, y: currentCoordinates.y + KEYBOARD_STEP };
    case "ArrowUp":
      return { ...currentCoordinates, y: currentCoordinates.y - KEYBOARD_STEP };
    default:
      return undefined;
  }
};

const pointerFirstCollision: CollisionDetection = (args) => {
  const rest = {
    ...args,
    droppableContainers: args.droppableContainers.filter((c) => c.id !== args.active.id),
  };
  const pointerHits = pointerWithin(rest);
  if (pointerHits.length > 0) return pointerHits;
  const intersections = rectIntersection(rest);
  if (intersections.length > 0) return intersections;
  return closestCenter(rest);
};

function normalizeWidget(w: DashboardWidget): DashboardWidget {
  return {
    ...w,
    col_span: w.col_span ?? 0,
    row_span: w.row_span ?? 1,
  };
}

function SortableTile({
  widget,
  onRemove,
  onResize,
  onMove,
  canMoveUp,
  canMoveDown,
  personalize,
  children,
}: {
  widget: DashboardWidget;
  onRemove: () => void;
  onResize: (patch: { col_span?: number; row_span?: number }) => void;
  onMove: (dir: -1 | 1) => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
  personalize: boolean;
  children: React.ReactNode;
}) {
  const id = widget.widget_key;
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id, disabled: !personalize, animateLayoutChanges: () => false });

  const height = resolvedWidgetHeight(widget);

  const style: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.2 : 1,
    pointerEvents: isDragging ? "none" : undefined,
  };

  const toolbar = (
    <>
      <LcButton
        type="button"
        variant="ghost"
        size="sm"
        className="h-7 px-1.5 bg-surface/90 text-[10px] font-mono"
        aria-label="Ancho estrecho"
        onClick={() => onResize({ col_span: 1 })}
      >
        1
      </LcButton>
      <LcButton
        type="button"
        variant="ghost"
        size="sm"
        className="h-7 px-1.5 bg-surface/90 text-[10px] font-mono"
        aria-label="Ancho medio"
        onClick={() => onResize({ col_span: 2 })}
      >
        2
      </LcButton>
      <LcButton
        type="button"
        variant="ghost"
        size="sm"
        className="h-7 px-1.5 bg-surface/90 text-[10px] font-mono"
        aria-label="Ancho completo"
        onClick={() => onResize({ col_span: 3 as WidgetWidth })}
      >
        3
      </LcButton>
      <LcButton
        type="button"
        variant="ghost"
        size="sm"
        className="h-7 px-1.5 bg-surface/90"
        aria-label={height === 2 ? "Altura compacta" : "Altura alta"}
        onClick={() => onResize({ row_span: height === 2 ? 1 : 2 })}
      >
        Alto {height}
      </LcButton>
      <LcButton
        type="button"
        variant="ghost"
        size="sm"
        className="h-7 px-1.5 bg-surface/90"
        aria-label="Subir tarjeta"
        disabled={!canMoveUp}
        onClick={() => onMove(-1)}
      >
        <ArrowUp className="size-3.5" />
      </LcButton>
      <LcButton
        type="button"
        variant="ghost"
        size="sm"
        className="h-7 px-1.5 bg-surface/90"
        aria-label="Bajar tarjeta"
        disabled={!canMoveDown}
        onClick={() => onMove(1)}
      >
        <ArrowDown className="size-3.5" />
      </LcButton>
      <LcButton
        type="button"
        variant="ghost"
        size="sm"
        className="h-7 px-2 bg-surface/90"
        aria-label="Quitar del panel"
        onClick={onRemove}
      >
        <X className="size-3.5" />
      </LcButton>
      <LcButton
        type="button"
        variant="ghost"
        size="sm"
        className="h-7 px-2 cursor-grab active:cursor-grabbing bg-surface/90 touch-none"
        aria-label="Arrastrar para reordenar. Con teclado usa las flechas Subir y Bajar."
        {...attributes}
        {...listeners}
      >
        <GripVertical className="size-3.5" />
      </LcButton>
    </>
  );

  return (
    <div ref={setNodeRef} style={style} className={`${widgetLayoutClasses(widget)} ${isDragging ? "z-10" : ""}`}>
      <WidgetTileShell widgetKey={id} personalize={personalize} toolbar={toolbar}>
        {children}
      </WidgetTileShell>
    </div>
  );
}

function StaticTile({
  widget,
  onHide,
  personalize,
  children,
}: {
  widget: DashboardWidget;
  onHide: () => void;
  personalize: boolean;
  children: React.ReactNode;
}) {
  const toolbar = !personalize ? (
    <LcButton
      type="button"
      variant="ghost"
      size="sm"
      className="h-7 px-2 bg-surface/90"
      aria-label="Ocultar tarjeta"
      onClick={onHide}
    >
      <EyeOff className="size-3.5" />
    </LcButton>
  ) : null;

  return (
    <div className={widgetLayoutClasses(widget)}>
      <WidgetTileShell widgetKey={widget.widget_key} personalize={personalize} toolbar={toolbar}>
        {children}
      </WidgetTileShell>
    </div>
  );
}

function WidgetGridBody({
  dndReady,
  personalize,
  visibleWidgets,
  orderedKeys,
  childrenMap,
  sensors,
  activeKey,
  overlayWidth,
  onDragStart,
  onDragEnd,
  onDragCancel,
  onRemove,
  onResize,
  onMove,
  onHide,
}: {
  dndReady: boolean;
  personalize: boolean;
  visibleWidgets: DashboardWidget[];
  orderedKeys: WidgetKey[];
  childrenMap: Record<WidgetKey, React.ReactNode>;
  sensors: ReturnType<typeof useSensors>;
  activeKey: WidgetKey | null;
  overlayWidth: number | null;
  onDragStart: (event: DragStartEvent) => void;
  onDragEnd: (event: DragEndEvent) => void;
  onDragCancel: () => void;
  onRemove: (key: WidgetKey) => void;
  onResize: (key: WidgetKey, patch: { col_span?: number; row_span?: number }) => void;
  onMove: (key: WidgetKey, dir: -1 | 1) => void;
  onHide: (key: WidgetKey) => void;
}) {
  const grid = (
    <div className="lc-hoy-widget-grid grid items-start grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4 xl:grid-cols-6 xl:gap-5 3xl:grid-cols-12 3xl:gap-6 auto-rows-min overflow-x-hidden">
      {visibleWidgets.map((w) =>
        dndReady && personalize ? (
          <SortableTile
            key={w.widget_key}
            widget={w}
            personalize={personalize}
            onRemove={() => onRemove(w.widget_key)}
            onResize={(patch) => onResize(w.widget_key, patch)}
            onMove={(dir) => onMove(w.widget_key, dir)}
            canMoveUp={orderedKeys.indexOf(w.widget_key) > 0}
            canMoveDown={orderedKeys.indexOf(w.widget_key) < orderedKeys.length - 1}
          >
            {childrenMap[w.widget_key]}
          </SortableTile>
        ) : (
          <StaticTile
            key={w.widget_key}
            widget={w}
            personalize={personalize}
            onHide={() => onHide(w.widget_key)}
          >
            {childrenMap[w.widget_key]}
          </StaticTile>
        ),
      )}
    </div>
  );

  if (!dndReady || !personalize) return grid;

  const activeWidget = activeKey ? visibleWidgets.find((w) => w.widget_key === activeKey) : null;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerFirstCollision}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={onDragCancel}
    >
      <SortableContext items={orderedKeys} strategy={rectSortingStrategy}>
        {grid}
      </SortableContext>
      <DragOverlay dropAnimation={null} adjustScale={false}>
        {activeWidget ? (
          <div
            className="pointer-events-none opacity-95 shadow-lg overflow-hidden rounded-[var(--r)] border border-border bg-surface"
            style={{ width: overlayWidth ?? 280, maxWidth: "min(36rem, calc(100vw - 1.5rem))" }}
          >
            <div className="max-h-36 overflow-hidden p-3 scale-95 origin-top-left">
              {childrenMap[activeWidget.widget_key]}
            </div>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

export function WidgetGrid({ childrenMap, initialWidgets, personalize }: Props) {
  const dndReady = useDndReady();
  const demo = isDemoModeClient();
  const [widgets, setWidgets] = React.useState(() =>
    (demo ? clientGetWidgets() : initialWidgets).map(normalizeWidget),
  );
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [activeKey, setActiveKey] = React.useState<WidgetKey | null>(null);
  const [overlayWidth, setOverlayWidth] = React.useState<number | null>(null);

  const reload = React.useCallback(async () => {
    if (demo) {
      setWidgets(clientGetWidgets().map(normalizeWidget));
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const next = await clientFetchWidgets();
      setWidgets(next.map(normalizeWidget));
    } catch (e) {
      setError(friendlyError(e, "Error al cargar tarjetas"));
    } finally {
      setLoading(false);
    }
  }, [demo]);

  const visibleWidgets = React.useMemo(
    () =>
      [...widgets]
        .filter((w) => w.visible)
        .sort((a, b) => a.sort_order - b.sort_order),
    [widgets],
  );

  const orderedKeys = visibleWidgets.map((w) => w.widget_key);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: compactKeyboardCoordinates,
    }),
  );

  const applyOrder = (next: WidgetKey[]) => {
    setWidgets((prev) =>
      [...prev]
        .map((w) => ({
          ...w,
          sort_order: next.indexOf(w.widget_key) >= 0 ? next.indexOf(w.widget_key) : w.sort_order,
        }))
        .sort((a, b) => a.sort_order - b.sort_order),
    );
  };

  const onDragStart = (event: DragStartEvent) => {
    setActiveKey(event.active.id as WidgetKey);
    const measured = event.active.rect.current.initial?.width;
    setOverlayWidth(typeof measured === "number" ? measured : 280);
  };

  const onDragEnd = (event: DragEndEvent) => {
    setActiveKey(null);
    setOverlayWidth(null);
    const { active, over } = event;
    if (!over) return;
    const oldIndex = orderedKeys.indexOf(active.id as WidgetKey);
    const newIndex = orderedKeys.indexOf(over.id as WidgetKey);
    if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return;
    const next = arrayMove(orderedKeys, oldIndex, newIndex);
    applyOrder(next);
    setSaving(true);
    void clientReorderWidgets(next)
      .then(() => {
        if (demo) setWidgets(clientGetWidgets().map(normalizeWidget));
      })
      .catch(() => {
        applyOrder(orderedKeys);
      })
      .finally(() => setSaving(false));
  };

  const removeFromPanel = (key: WidgetKey) => {
    if (!window.confirm("¿Quitar esta tarjeta del panel? Podrás volver a añadirla desde el catálogo.")) return;
    setSaving(true);
    void clientRemoveWidget(key)
      .then(() => {
        if (demo) setWidgets(clientGetWidgets().map(normalizeWidget));
        else setWidgets((prev) => prev.filter((w) => w.widget_key !== key));
      })
      .finally(() => setSaving(false));
  };

  const hideWidget = (key: WidgetKey) => {
    setSaving(true);
    void clientToggleWidget(key, false)
      .then(() => {
        if (demo) {
          setWidgets(clientGetWidgets().map(normalizeWidget));
        } else {
          setWidgets((prev) =>
            prev.map((x) =>
              x.widget_key === key
                ? { ...x, visible: false, updated_at: new Date().toISOString() }
                : x,
            ),
          );
        }
      })
      .finally(() => setSaving(false));
  };

  const resizeWidget = (key: WidgetKey, patch: { col_span?: number; row_span?: number }) => {
    setWidgets((prev) =>
      prev.map((w) =>
        w.widget_key === key
          ? { ...w, ...patch, updated_at: new Date().toISOString() }
          : w,
      ),
    );
    setSaving(true);
    void clientUpdateWidgetLayout(key, patch)
      .then(() => {
        if (demo) setWidgets(clientGetWidgets().map(normalizeWidget));
      })
      .catch(() => {
        /* toast ya emitido; el tamaño local se mantiene si la columna aún no existe */
      })
      .finally(() => setSaving(false));
  };

  const moveWidget = (key: WidgetKey, dir: -1 | 1) => {
    const oldIndex = orderedKeys.indexOf(key);
    const newIndex = oldIndex + dir;
    if (oldIndex < 0 || newIndex < 0 || newIndex >= orderedKeys.length) return;
    const next = arrayMove(orderedKeys, oldIndex, newIndex);
    setSaving(true);
    void clientReorderWidgets(next)
      .then(() => {
        if (demo) setWidgets(clientGetWidgets().map(normalizeWidget));
        else applyOrder(next);
      })
      .finally(() => setSaving(false));
  };

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState message={error} retry={() => void reload()} />;
  }

  if (widgets.length === 0) {
    return (
      <EmptyState
        title="Sin tarjetas"
        description="Usa Personalizar y el catálogo para añadir tarjetas a tu panel."
      />
    );
  }

  return (
    <div className="space-y-4 overflow-x-hidden" aria-busy={saving}>
      {personalize && (
        <WidgetCatalogPanel
          widgets={widgets}
          onAdded={() => void reload()}
          onRemoved={() => void reload()}
          saving={saving}
          setSaving={setSaving}
        />
      )}

      {visibleWidgets.length === 0 ? (
        <EmptyState
          title="Panel vacío"
          description="Activa Personalizar y añade tarjetas desde el catálogo."
        />
      ) : (
        <WidgetGridBody
          dndReady={dndReady}
          personalize={personalize}
          visibleWidgets={visibleWidgets}
          orderedKeys={orderedKeys}
          childrenMap={childrenMap}
          sensors={sensors}
          activeKey={activeKey}
          overlayWidth={overlayWidth}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
          onDragCancel={() => {
            setActiveKey(null);
            setOverlayWidth(null);
          }}
          onRemove={removeFromPanel}
          onResize={resizeWidget}
          onMove={moveWidget}
          onHide={hideWidget}
        />
      )}
    </div>
  );
}