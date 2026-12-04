import { Suspense } from "react";
import { PageHeading } from "@/components/layout/page-heading";
import { GlassCard } from "@/components/lucare/glass-card";
import { LoadingState } from "@/components/lucare/loading-state";
import { CuidadoPageContent } from "@/components/cuidado/cuidado-page-content";

export const metadata = { title: "Cuidado" };

export default function CuidadoPage() {
  return (
    <div>
      <PageHeading
        module="módulo · piel"
        title="Cuidado"
        description="Rutinas, medicamentos y citas con recordatorios."
      />
      <Suspense
        fallback={
          <GlassCard className="p-6 min-h-[8rem] flex items-center">
            <LoadingState className="py-2" />
          </GlassCard>
        }
      >
        <CuidadoPageContent />
      </Suspense>
    </div>
  );
}