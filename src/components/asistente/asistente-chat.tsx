"use client";

import * as React from "react";
import { flushSync } from "react-dom";
import { ChatMarkdown } from "@/components/asistente/chat-markdown";
import { AI_MEDICAL_DISCLAIMER } from "@/lib/ai/prompts";
import { GlassCard } from "@/components/lucare/glass-card";
import { LcButton } from "@/components/lucare/lc-button";
import { Input } from "@/components/ui/input";
import { Send } from "lucide-react";
import { friendlyError } from "@/lib/feedback";
import { toast } from "sonner";

export const DEFAULT_CHAT_SUGGESTIONS = [
  "¿Cómo dormí esta semana?",
  "Resumen de mi entrenamiento",
  "¿Qué tengo en la agenda hoy?",
  "Sugerencias para mi rutina de mañana",
] as const;

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  isDemo?: boolean;
};

const BUBBLE_BASE =
  "max-w-[min(100%,40rem)] rounded-2xl px-4 py-3 text-sm leading-relaxed w-fit";

type Props = {
  className?: string;
  suggestions?: readonly string[];
  onBusyChange?: (busy: boolean) => void;
  onReady?: (send: (text: string) => void) => void;
};

export function AsistenteChat({
  className,
  suggestions = DEFAULT_CHAT_SUGGESTIONS,
  onBusyChange,
  onReady,
}: Props) {
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hola, soy tu asistente LuCare. Pregunta por tu sueño, hábitos, entrenamiento o agenda.",
    },
  ]);
  const [input, setInput] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [showTyping, setShowTyping] = React.useState(false);
  const endRef = React.useRef<HTMLDivElement>(null);
  const busyRef = React.useRef(false);
  const messagesRef = React.useRef(messages);
  React.useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  React.useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, showTyping]);

  const sendText = React.useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busyRef.current) return;
    busyRef.current = true;
    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmed,
    };
    const uiMessages = [...messagesRef.current.filter((m) => m.id !== "welcome"), userMsg].map((m) => ({
      id: m.id,
      role: m.role,
      parts: [{ type: "text" as const, text: m.content }],
    }));

    flushSync(() => {
      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setBusy(true);
      setShowTyping(true);
    });
    onBusyChange?.(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: uiMessages }),
      });
      const data = (await res.json()) as {
        content?: string;
        isDemo?: boolean;
        error?: string;
      };
      if (!res.ok) {
        if (res.status === 429) {
          toast.error("Demasiados mensajes. Espera un momento e inténtalo de nuevo.");
        } else {
          toast.error(friendlyError(data.error, "No se pudo enviar el mensaje"));
        }
        return;
      }
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: data.content ?? "",
          isDemo: data.isDemo,
        },
      ]);
    } catch (e) {
      toast.error(friendlyError(e, "Sin conexión. Revisa tu internet."));
    } finally {
      busyRef.current = false;
      setBusy(false);
      setShowTyping(false);
      onBusyChange?.(false);
    }
  }, [onBusyChange]);

  React.useLayoutEffect(() => {
    onReady?.(sendText);
  }, [onReady, sendText]);

  return (
    <GlassCard className={`p-4 flex flex-col min-h-[min(32rem,60dvh)] lg:min-h-0 lg:h-full ${className ?? ""}`}>
      <p className="silk mb-1 shrink-0">conversación</p>
      <p className="text-[10px] text-muted-foreground mb-3 shrink-0">{AI_MEDICAL_DISCLAIMER}</p>
      <div className="flex-1 min-h-0 space-y-3 overflow-y-auto pr-1 mb-3">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={
                m.role === "user"
                  ? `${BUBBLE_BASE} ml-4 bg-[color-mix(in_srgb,var(--led)_10%,var(--surface))]`
                  : `${BUBBLE_BASE} mr-2 border border-border bg-surface`
              }
            >
              <p className="font-mono text-[10px] text-muted-foreground mb-1.5">
                {m.role === "user" ? "Tú" : "LuCare"}
                {m.isDemo ? " · demo" : ""}
              </p>
              {m.role === "assistant" ? (
                <ChatMarkdown content={m.content} />
              ) : (
                <p className="whitespace-pre-wrap">{m.content}</p>
              )}
            </div>
          </div>
        ))}
        {showTyping ? (
          <div className="flex justify-start">
            <div className={`${BUBBLE_BASE} mr-2 border border-dashed border-border bg-surface/80`}>
              <p className="font-mono text-[10px] text-muted-foreground mb-1">LuCare</p>
              <p className="text-sm text-muted-foreground animate-pulse">Escribiendo…</p>
            </div>
          </div>
        ) : null}
        <div ref={endRef} />
      </div>
      {suggestions.length > 0 ? (
        <ul className="flex flex-wrap gap-2 mb-3 shrink-0 xl:hidden">
          {suggestions.map((p) => (
            <li key={p}>
              <button
                type="button"
                disabled={busy}
                className="text-xs border border-border rounded-full px-3 py-1.5 bg-surface/60 text-muted-foreground hover:text-foreground hover:bg-surface transition-colors disabled:opacity-50"
                onClick={() => void sendText(p)}
              >
                {p}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <form
        className="flex gap-2 shrink-0"
        onSubmit={(e) => {
          e.preventDefault();
          void sendText(input);
        }}
      >
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Pregunta algo sobre tus datos…"
          disabled={busy}
          aria-label="Mensaje para el asistente"
        />
        <LcButton type="submit" size="sm" disabled={busy || !input.trim()} aria-label="Enviar">
          <Send className="size-4" />
        </LcButton>
      </form>
    </GlassCard>
  );
}
