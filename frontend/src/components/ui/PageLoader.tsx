import { LoaderCircle } from 'lucide-react';

export function PageLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6"
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10">
        <LoaderCircle
          aria-hidden="true"
          className="h-8 w-8 animate-spin text-primary motion-reduce:animate-none"
        />
      </div>

      <div className="text-center">
        <p className="font-semibold text-text-primary">
          Carregando página
        </p>

        <p className="mt-1 text-sm text-text-muted">
          Preparando sua experiência GameVault...
        </p>
      </div>
    </div>
  );
}