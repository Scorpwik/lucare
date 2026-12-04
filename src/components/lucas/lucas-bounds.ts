import type { LucasPosition } from "@/components/lucas/lucas-storage";

const VIEWPORT_MARGIN = 8;

/**
 * Clamp without writing to el.style.transform (that double-applies React's
 * translate and can loop on resize when width/height hit 0).
 */
export function clampLucasOffset(el: HTMLElement, dx: number, dy: number): LucasPosition {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  if (!Number.isFinite(vw) || !Number.isFinite(vh) || vw < 48 || vh < 48) {
    return { dx: 0, dy: 0 };
  }

  const prevInline = el.style.transform;
  el.style.transform = "none";
  const base = el.getBoundingClientRect();
  el.style.transform = prevInline;

  const w = base.width;
  const h = base.height;
  if (w < 1 || h < 1 || !Number.isFinite(w) || !Number.isFinite(h)) {
    return { dx, dy };
  }

  const m = VIEWPORT_MARGIN;
  let nextDx = dx;
  let nextDy = dy;
  let left = base.left + nextDx;
  let top = base.top + nextDy;

  if (left < m) nextDx += m - left;
  if (top < m) nextDy += m - top;
  left = base.left + nextDx;
  top = base.top + nextDy;
  if (left + w > vw - m) nextDx -= left + w - (vw - m);
  if (top + h > vh - m) nextDy -= top + h - (vh - m);

  if (!Number.isFinite(nextDx) || !Number.isFinite(nextDy)) {
    return { dx: 0, dy: 0 };
  }
  return { dx: nextDx, dy: nextDy };
}

export function isOffsetInViewport(el: HTMLElement, pos: LucasPosition): boolean {
  const { dx, dy } = clampLucasOffset(el, pos.dx, pos.dy);
  return Math.abs(dx - pos.dx) < 1 && Math.abs(dy - pos.dy) < 1;
}
