"use client";

import * as React from "react";

type State = { failed: boolean };

export class LucasErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.error("[lucas]", error);
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}
