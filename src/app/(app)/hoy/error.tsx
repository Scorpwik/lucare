"use client";

import { PageErrorCard } from "@/components/lucare/page-error-card";

export default function HoyError({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  console.error(error.digest ?? error);
  return (
    <div className="flex items-center justify-center p-4 min-h-[40vh]">
      <PageErrorCard description="No pudimos cargar el panel de Hoy. Reintentar recarga la página." />
    </div>
  );
}
