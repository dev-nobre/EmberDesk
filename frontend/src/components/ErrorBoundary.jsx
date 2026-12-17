import { Component } from "react";
import { LanguageContext } from "../contexts/LanguageContext.js";

export default class ErrorBoundary extends Component {
  static contextType = LanguageContext;

  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    const { t } = this.context;

    return (
      <div
        role="alert"
        className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-8 text-center"
      >
        <h1 className="text-xl font-bold text-fg">{t("errors.title")}</h1>
        <p className="text-sm text-muted">{t("errors.reloadHint")}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="cursor-pointer rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-on-brand hover:bg-brand-hover"
        >
          {t("errors.reload")}
        </button>
      </div>
    );
  }
}
