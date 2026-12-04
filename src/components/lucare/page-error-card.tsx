"use client";

import { GlassCard } from "@/components/lucare/glass-card";
import { LcButton } from "@/components/lucare/lc-button";

function hardReloadHoy() {
  // reset() no remonta el layout que lanzó; hace falta recarga completa.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- recarga dura de Hoy
  window.location.assign("/hoy");
}

type Props = {
  title?: string;
  description: string;
};

/** Reintentar recarga de verdad: reset() del error.tsx no remonta el layout que falló. */
export function PageErrorCard({ title = "Algo falló", description }: Props) {
  return (
    <GlassCard className="w-full max-w-md p-6 space-y-4 text-center" raised>
      <p className="silk">error</p>
      <h1 className="font-dot font-black text-4xl">{title}</h1>
      <p className="text-sm text-muted-foreground">{description}</p>
      <div className="flex flex-col sm:flex-row gap-2 justify-center">
        <LcButton type="button" variant="pri" onClick={hardReloadHoy}>
          Reintentar
        </LcButton>
        <LcButton type="button" variant="ghost" onClick={hardReloadHoy}>
          Ir a Hoy
        </LcButton>
      </div>
    </GlassCard>
  );
}
