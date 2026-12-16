import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-8 text-center">
      <p className="text-sm font-semibold text-brand">404</p>
      <h1 className="text-xl font-bold text-fg">Page not found</h1>
      <p className="text-sm text-muted">
        The page you are looking for does not exist.
      </p>
      <Link
        to="/dashboard"
        className="text-sm font-medium text-brand hover:underline"
      >
        Back to dashboard
      </Link>
    </main>
  );
}
