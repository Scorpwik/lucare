"use client";

import { LcButton } from "@/components/lucare/lc-button";
import { useRouter } from "next/navigation";

export function WidgetSoftFail({ name }: { name: string }) {
  const router = useRouter();
  return (
    <div className="rounded-[var(--r)] border border-dashed border-border p-4 text-sm text-muted-foreground bg-surface/50 space-y-2">
      <p>No se pudo cargar «{name}».</p>
      <LcButton type="button" variant="ghost" size="sm" onClick={() => router.refresh()}>
        Reintentar
      </LcButton>
    </div>
  );
}
