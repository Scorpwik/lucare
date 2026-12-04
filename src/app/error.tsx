"use client";

import { PageErrorCard } from "@/components/lucare/page-error-card";

export default function Error({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  console.error(error.digest ?? error);
  return (
    <div className="min-h-dvh flex items-center justify-center p-4">
      <PageErrorCard description="No pudimos cargar esta página. Reintentar recarga Hoy por completo." />
    </div>
  );
}
