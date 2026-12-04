"use client";

import * as React from "react";

type Props = {
  name: string;
  children: React.ReactNode;
};

type State = { failed: boolean };

export class WidgetErrorBoundary extends React.Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.error(`[hoy:widget:${this.props.name}]`, error);
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="rounded-[var(--r)] border border-dashed border-border p-4 text-sm text-muted-foreground bg-surface/50 space-y-2">
          <p>No se pudo cargar «{this.props.name}».</p>
          <button
            type="button"
            className="text-xs font-mono underline"
            onClick={() => this.setState({ failed: false })}
          >
            Reintentar
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}