"use client";

import * as React from "react";
import { AsistenteChat, DEFAULT_CHAT_SUGGESTIONS } from "@/components/asistente/asistente-chat";
import { PageHeading } from "@/components/layout/page-heading";
import { GlassCard } from "@/components/lucare/glass-card";

export function AsistentePageClient() {
  const sendRef = React.useRef<(text: string) => void>(() => {});
  const [busy, setBusy] = React.useState(false);

  return (
    <div className="flex flex-col min-h-[calc(100dvh-8rem)] lg:min-h-[calc(100dvh-6rem)]">
      <PageHeading
        module="módulo · ia"
        title="Asistente"
        description="Responde con base en tus registros de LuCare. No sustituye el consejo médico."
      />
      <div className="flex-1 min-h-0 flex flex-col xl:grid xl:grid-cols-12 xl:gap-5 xl:items-stretch">
        <div className="flex-1 min-h-0 flex flex-col xl:col-span-8 max-w-[52rem] xl:max-w-none">
          <AsistenteChat
            className="flex-1 min-h-0"
            onBusyChange={setBusy}
            onReady={(send) => {
              sendRef.current = send;
            }}
          />
        </div>
        <aside className="hidden xl:flex xl:col-span-4 flex-col gap-4 min-h-0">
          <GlassCard className="p-4">
            <p className="silk mb-2">sugerencias</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {DEFAULT_CHAT_SUGGESTIONS.map((p) => (
                <li key={p}>
                  <button
                    type="button"
                    disabled={busy}
                    className="w-full text-left border border-border rounded-2xl px-3 py-2 bg-surface/60 hover:bg-surface hover:text-foreground transition-colors disabled:opacity-50"
                    onClick={() => sendRef.current(p)}
                  >
                    {p}
                  </button>
                </li>
              ))}
            </ul>
          </GlassCard>
          <GlassCard className="p-4">
            <p className="silk mb-2">contexto de hoy</p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              El asistente usa tus datos de sueño, hábitos, gimnasio, cuerpo y agenda (hoy y próximos días) cuando estás conectado.
            </p>
          </GlassCard>
        </aside>
      </div>
    </div>
  );
}