"use client";

import * as React from "react";

type Props = {
  id: string;
  accept?: string;
  onChange: (file: File | null) => void;
  className?: string;
};

/** Native file chrome stays in the browser language; this replaces it with es-EC copy. */
export function SpanishFileInput({ id, accept, onChange, className }: Props) {
  const [label, setLabel] = React.useState("Ningún archivo elegido");
  const inputRef = React.useRef<HTMLInputElement>(null);

  return (
    <div className={className}>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0] ?? null;
          setLabel(file ? file.name : "Ningún archivo elegido");
          onChange(file);
        }}
      />
      <div className="mt-1 flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="rounded-[var(--pill)] border border-border bg-surface px-3 py-2 text-sm hover:bg-surface-raised"
          onClick={() => inputRef.current?.click()}
        >
          Elegir archivo
        </button>
        <span className="text-xs text-muted-foreground break-all">{label}</span>
      </div>
    </div>
  );
}
