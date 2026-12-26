import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Something went wrong while loading MEDIBUDDY.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('MEDIBUDDY ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--bg)] text-[var(--ink)]">
          <div className="max-w-md w-full rounded-3xl border border-[var(--ln)] bg-[var(--card)] p-7 backdrop-blur-md">
            <p className="text-xs uppercase tracking-[0.18em] font-semibold text-[var(--a)] mb-2">
              MEDIBUDDY
            </p>
            <h2 className="text-2xl font-extrabold font-[var(--f1)] tracking-tight mb-2">
              Could not load this view
            </h2>
            <p className="text-sm text-[var(--mut)] mb-5 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              className="es-btn es-btn-p w-full"
              onClick={() => window.location.reload()}
            >
              Reload MEDIBUDDY
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
