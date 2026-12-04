"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { clampLucasOffset } from "@/components/lucas/lucas-bounds";
import { LucasMascot } from "@/components/lucas/lucas-mascot";
import {
  readLucasCollapsed,
  readLucasPosition,
  readLucasVisible,
  writeLucasCollapsed,
  writeLucasPosition,
  type LucasPosition,
} from "@/components/lucas/lucas-storage";
import { tipsForPath } from "@/components/lucas/lucas-tips";
import { clientGetActiveSession } from "@/lib/data/gym-client";
import {
  clientFetchSunscreenSettings,
  clientGetSunscreenSettings,
} from "@/lib/data/sunscreen-client";
import { isDemoModeClient } from "@/lib/env";
import type { UserSunscreenSettings } from "@/lib/types";
import { LcButton } from "@/components/lucare/lc-button";
import { ChevronRight, Minimize2, X } from "lucide-react";
import { useMediaQuery } from "@/lib/use-media-query";

const COMPANION_EVENT = "lucare-lucas-visibility";
const ZERO_OFFSET: LucasPosition = { dx: 0, dy: 0 };

const ANCHOR_BASE =
  "fixed z-10 w-[10.75rem] max-w-[10.75rem]";

export function LucasCompanion() {
  const pathname = usePathname() ?? "/hoy";
  const [compactPanel, setCompactPanel] = React.useState(false);
  React.useEffect(() => {
    const sync = () =>
      setCompactPanel(document.documentElement.dataset.lucasCompact === "1");
    sync();
    window.addEventListener("lucare-lucas-compact", sync);
    return () => window.removeEventListener("lucare-lucas-compact", sync);
  }, []);
  const coverControls =
    pathname.startsWith("/agenda") ||
    pathname.startsWith("/ajustes") ||
    pathname.startsWith("/mente") ||
    compactPanel;
  const anchorBottom =
    "bottom-[calc(env(safe-area-inset-bottom,0px)+5.75rem)] lg:bottom-5";
  const anchorSide = "right-2 lg:right-3";
  const isMobile = useMediaQuery("(max-width: 1023px)");
  const [hydrated, setHydrated] = React.useState(false);
  const [visible, setVisible] = React.useState(true);
  const [collapsed, setCollapsed] = React.useState(false);
  const [offset, setOffset] = React.useState<LucasPosition>(ZERO_OFFSET);
  const dragRef = React.useRef<{ startX: number; startY: number; odx: number; ody: number } | null>(
    null,
  );
  const boxRef = React.useRef<HTMLDivElement>(null);

  const offsetRef = React.useRef(offset);
  React.useEffect(() => {
    offsetRef.current = offset;
  }, [offset]);

  const reclamp = React.useCallback((next: LucasPosition): LucasPosition => {
    const el = boxRef.current;
    if (!el) return next;
    return clampLucasOffset(el, next.dx, next.dy);
  }, []);

  React.useEffect(() => {
    const on = visible && hydrated;
    document.documentElement.dataset.lucasRail = on ? "1" : "";
    return () => {
      delete document.documentElement.dataset.lucasRail;
    };
  }, [visible, hydrated]);

  React.useLayoutEffect(() => {
    if (!hydrated || !visible || collapsed) return;
    if (compactPanel || coverControls || !isMobile) return;
    const current = offsetRef.current;
    const clamped = reclamp(current);
    if (Math.hypot(clamped.dx - current.dx, clamped.dy - current.dy) < 1) return;
    setOffset(clamped);
    writeLucasPosition(clamped);
  }, [hydrated, visible, collapsed, reclamp, isMobile, compactPanel, coverControls]);

  React.useEffect(() => {
    if (!hydrated) return;
    const onResize = () => {
      if (window.innerWidth >= 1024) return;
      if (document.documentElement.dataset.lucasCompact === "1") return;
      setOffset((prev) => {
        const clamped = reclamp(prev);
        if (clamped.dx !== prev.dx || clamped.dy !== prev.dy) {
          writeLucasPosition(clamped);
        }
        return clamped;
      });
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [hydrated, reclamp]);

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate prefs from localStorage after mount
    setVisible(readLucasVisible());
    setCollapsed(readLucasCollapsed());
    const stored = readLucasPosition() ?? ZERO_OFFSET;
    setOffset(stored);
    setHydrated(true);
  }, []);

  React.useEffect(() => {
    const onVis = () => setVisible(readLucasVisible());
    window.addEventListener(COMPANION_EVENT, onVis);
    return () => window.removeEventListener(COMPANION_EVENT, onVis);
  }, []);

  const transformStyle =
    isMobile && !compactPanel && !coverControls
      ? { transform: `translate(${offset.dx}px, ${offset.dy}px)` }
      : undefined;

  const onPointerDown = (e: React.PointerEvent) => {
    if (!isMobile) return;
    if ((e.target as HTMLElement).closest("button")) return;
    if (!boxRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      odx: offset.dx,
      ody: offset.dy,
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current || !boxRef.current) return;
    const dx = dragRef.current.odx + (e.clientX - dragRef.current.startX);
    const dy = dragRef.current.ody + (e.clientY - dragRef.current.startY);
    setOffset(clampLucasOffset(boxRef.current, dx, dy));
  };

  const onPointerUp = () => {
    if (dragRef.current) {
      const clamped = boxRef.current ? reclamp(offset) : offset;
      setOffset(clamped);
      writeLucasPosition(clamped);
    }
    dragRef.current = null;
  };

  if (!hydrated || !visible) return null;

  if (collapsed) {
    return (
      <button
        type="button"
        className={`${ANCHOR_BASE} ${anchorSide} ${anchorBottom} size-11 w-11 pointer-events-auto rounded-full border border-border bg-glass shadow-[var(--shadow-3)] flex items-center justify-center`}
        style={transformStyle}
        aria-label="Mostrar a Lucas"
        onClick={() => {
          setCollapsed(false);
          writeLucasCollapsed(false);
        }}
      >
        <span className="font-dot text-lg">🐾</span>
      </button>
    );
  }

  return (
    <div
      ref={boxRef}
      data-lucas-companion
      className={`${ANCHOR_BASE} ${anchorSide} ${anchorBottom} flex flex-col items-end gap-1.5 pointer-events-none`}
      style={transformStyle}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <LucasTipRotator key={pathname} pathname={pathname} />
      <div
        className="relative pointer-events-auto cursor-grab active:cursor-grabbing drop-shadow-[0_8px_20px_rgba(0,0,0,0.22)]"
        onPointerDown={onPointerDown}
      >
        <LucasMascot size="sm" />
        <LcButton
          type="button"
          variant="ghost"
          size="sm"
          className="absolute -top-1 -left-1 h-7 w-7 p-0 rounded-full bg-surface/90 border border-border shadow-sm"
          aria-label="Minimizar Lucas"
          onClick={() => {
            setCollapsed(true);
            writeLucasCollapsed(true);
          }}
        >
          <Minimize2 className="size-3.5" />
        </LcButton>
      </div>
    </div>
  );
}

function LucasTipRotator({ pathname }: { pathname: string }) {
  const [dismissed, setDismissed] = React.useState(false);
  const [tipIndex, setTipIndex] = React.useState(0);
  const [gymSessionActive, setGymSessionActive] = React.useState(() =>
    Boolean(clientGetActiveSession()),
  );
  const [sunscreen, setSunscreen] = React.useState<UserSunscreenSettings | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const s = isDemoModeClient()
          ? clientGetSunscreenSettings()
          : await clientFetchSunscreenSettings();
        if (!cancelled) setSunscreen(s);
      } catch {
        if (!cancelled) setSunscreen(null);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  React.useEffect(() => {
    let cancelled = false;
    void fetch("/api/gym/sessions")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { active?: unknown } | null) => {
        if (cancelled || !data) return;
        setGymSessionActive(Boolean(data.active) || Boolean(clientGetActiveSession()));
      })
      .catch(() => {
        if (!cancelled) setGymSessionActive(Boolean(clientGetActiveSession()));
      });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  const tips = React.useMemo(() => {
    const raw = tipsForPath(pathname, new Date(), { gymSessionActive, sunscreen });
    const seen = new Set<string>();
    return raw.filter((t) => {
      if (seen.has(t.text)) return false;
      seen.add(t.text);
      return true;
    });
  }, [pathname, gymSessionActive, sunscreen]);
  const tip = tips[tipIndex % tips.length];

  const advance = React.useCallback(() => {
    setTipIndex((i) => {
      if (tips.length <= 1) return i;
      let next = (i + 1) % tips.length;
      let guard = 0;
      while (tips[next]?.text === tips[i % tips.length]?.text && guard < tips.length) {
        next = (next + 1) % tips.length;
        guard += 1;
      }
      return next;
    });
  }, [tips]);

  React.useEffect(() => {
    const id = window.setInterval(() => {
      if (document.hidden) return;
      advance();
    }, 20_000);
    return () => window.clearInterval(id);
  }, [advance]);

  if (dismissed) return null;

  return (
    <LucasTipBubble
      tip={tip.text}
      onNext={advance}
      onClose={() => setDismissed(true)}
    />
  );
}

function LucasTipBubble({
  tip,
  onNext,
  onClose,
}: {
  tip: string;
  onNext: () => void;
  onClose: () => void;
}) {
  return (
    <div
      data-lucas-bubble
      className="pointer-events-auto relative mr-0 w-full max-w-full self-end rounded-[18px] border border-border/80 bg-glass/90 backdrop-blur-[var(--blur-strong)] px-3 py-2 shadow-[var(--shadow-3)] text-[12px] leading-snug"
    >
      <p className="pr-6 text-foreground/95">{tip}</p>
      <div className="mt-2 flex items-center justify-between gap-2">
        <button
          type="button"
          className="inline-flex items-center gap-1 text-[11px] font-mono text-muted-foreground hover:text-foreground transition-colors"
          onClick={onNext}
        >
          <ChevronRight className="size-3.5" aria-hidden />
          Otro tip
        </button>
      </div>
      <button
        type="button"
        className="absolute top-2 right-2 rounded-full p-1 text-muted-foreground hover:text-foreground hover:bg-surface/80"
        aria-label="Cerrar tip"
        onClick={onClose}
      >
        <X className="size-3.5" />
      </button>
      <span
        className="pointer-events-none absolute -bottom-2 right-10 size-3 rotate-45 border-b border-r border-border/80 bg-glass/90"
        aria-hidden
      />
    </div>
  );
}

export function notifyLucasVisibilityChanged() {
  window.dispatchEvent(new Event(COMPANION_EVENT));
}