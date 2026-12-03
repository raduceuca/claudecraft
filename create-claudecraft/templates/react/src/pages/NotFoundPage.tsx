import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-paper p-6 text-ink">
      <div className="max-w-md border border-rule bg-surface p-8">
        <p className="text-xs tabular-nums text-muted">404</p>
        <h1 className="mt-2 text-2xl font-bold">Page not found</h1>
        <p className="mt-2 text-sm text-muted">
          The route you opened does not exist in this app. Return to the home screen to continue.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex min-h-11 items-center bg-accent px-4 py-2 text-sm font-medium text-on-accent transition-opacity hover:opacity-90"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
