import { Component, type ReactNode } from "react";

/**
 * Renders nothing if the WebGL board fails to load or render, so the DOM
 * board underneath simply stays. `onError` lets the hero show its DOM cells
 * again if they were hidden behind a board that was already live.
 */
export class BoardErrorBoundary extends Component<
  { children: ReactNode; onError?: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
