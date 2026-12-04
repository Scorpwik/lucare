import type * as React from "react";

/** Mensajes de validación nativa del navegador en español. */
export function onSpanishRequiredInvalid(
  e: React.FormEvent<HTMLInputElement | HTMLTextAreaElement>,
) {
  e.currentTarget.setCustomValidity("Completa este campo.");
}

export function clearSpanishFieldValidity(
  e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
) {
  e.currentTarget.setCustomValidity("");
}