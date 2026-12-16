import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div
        role="alert"
        className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-8 text-center"
      >
        <h1 className="text-xl font-bold text-fg">Something went wrong</h1>
        <p className="text-sm text-muted">Reload the page to try again.</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="cursor-pointer rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-on-brand hover:bg-brand-hover"
        >
          Reload
        </button>
      </div>
    );
  }
}
