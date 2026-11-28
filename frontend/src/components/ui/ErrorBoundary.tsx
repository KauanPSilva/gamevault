import {
  Component,
  type ErrorInfo,
  type ReactNode,
} from 'react';

import {
  AlertTriangle,
  RefreshCw,
  Home,
} from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
  };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return {
      hasError: true,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error(
        'GameVault rendering error:',
        error,
        errorInfo,
      );
    }
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <section
        role="alert"
        className="flex min-h-[60vh] items-center justify-center px-6 py-16"
      >
        <div className="w-full max-w-lg rounded-2xl border border-border bg-surface p-8 text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-warning/20 bg-warning/10">
            <AlertTriangle
              aria-hidden="true"
              className="h-8 w-8 text-warning"
            />
          </div>

          <h1 className="text-2xl font-bold text-text-primary">
            Algo deu errado
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-text-muted">
            Não foi possível carregar esta página.
            Tente atualizar ou retornar à loja.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 font-semibold text-background transition-opacity hover:opacity-90"
            >
              <RefreshCw className="h-4 w-4" />
              Tentar novamente
            </button>

            <a
              href="/"
              className="flex items-center justify-center gap-2 rounded-lg border border-border px-5 py-3 font-semibold text-text-secondary transition-colors hover:bg-elevated"
            >
              <Home className="h-4 w-4" />
              Voltar à loja
            </a>
          </div>
        </div>
      </section>
    );
  }
}