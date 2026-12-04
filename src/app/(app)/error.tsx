"use client";

import { PageErrorCard } from "@/components/lucare/page-error-card";

export default function AppError({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  console.error(error.digest ?? error);
  return (
    <div className="flex items-center justify-center p-4 min-h-[50vh]">
      <PageErrorCard description="Hubo un problema al cargar esta sección. Reintentar recarga Hoy." />
    </div>
  );
}
