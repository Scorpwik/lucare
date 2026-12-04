"use client";

import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import type { WidgetKey } from "@/lib/types";
import { WIDGET_LINK_LABEL, widgetSectionHref } from "@/lib/widget-routes";

type Props = {
  widgetKey: WidgetKey;
  personalize: boolean;
  toolbar: React.ReactNode;
  children: React.ReactNode;
};

export function WidgetTileShell({ widgetKey, personalize, toolbar, children }: Props) {
  const router = useRouter();
  const href = widgetSectionHref(widgetKey);
  const navigable = Boolean(href) && !personalize;

  return (
    <div
      className={cn(
        "relative group min-h-0",
        navigable && "cursor-pointer",
      )}
      role={navigable ? "link" : undefined}
      tabIndex={navigable ? 0 : undefined}
      aria-label={navigable ? WIDGET_LINK_LABEL[widgetKey] : undefined}
      onClick={(e) => {
        if (!navigable || !href) return;
        const target = e.target as HTMLElement;
        if (target.closest("button, a, input, select, textarea, label, [role='slider']")) return;
        router.push(href);
      }}
      onKeyDown={(e) => {
        if (!navigable || !href) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          router.push(href);
        }
      }}
    >
      {personalize ? (
        <div className="relative z-20 flex flex-wrap items-center justify-end gap-1 mb-1 px-1 py-1 rounded-[var(--pill)] bg-surface/80 border border-border">
          {toolbar}
        </div>
      ) : null}
      <div className="relative z-[1] min-h-0 [&_button]:relative [&_button]:z-[2] [&_a]:relative [&_a]:z-[2] [&_input]:relative [&_input]:z-[2] [&_label]:relative [&_select]:relative [&_textarea]:relative">
        {children}
      </div>
    </div>
  );
}