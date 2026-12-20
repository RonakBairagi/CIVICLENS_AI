import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Log error type/message safely without user input or credentials
    console.error('[CivicLens UI] Uncaught rendering error:', error.name, error.message, info.componentStack);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleReset = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#f8f9fa] px-4 py-12 text-[#0f172a]">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm space-y-4">
            <div className="flex items-center gap-2.5 text-amber-800">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <h1 className="text-lg font-bold text-[#0c2340]">
                CivicLens AI hit an unexpected error
              </h1>
            </div>
            <p className="text-sm leading-relaxed text-slate-600">
              The interface paused to prevent a blank screen. Your saved local data has not been
              deleted.
            </p>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-700 break-words">
              {this.state.message}
            </div>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0c2340] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0d6e66] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reload Page
              </button>
              <button
                type="button"
                onClick={this.handleReset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0c2340] hover:bg-slate-50 cursor-pointer"
              >
                Try Resuming
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
