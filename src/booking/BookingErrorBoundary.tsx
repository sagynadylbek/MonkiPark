import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class BookingErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Ein unerwarteter Fehler ist aufgetreten.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('BookingPortal ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAFBF8] text-[#102A1E] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white rounded-3xl border border-[#102A1E]/12 p-8 space-y-5">
            <p className="text-xs font-semibold text-[#B42318]">Buchungsportal Hinweis</p>
            <h1 className="font-display text-2xl font-extrabold text-[#102A1E]">
              Verbindung unterbrochen
            </h1>
            <p className="text-sm text-[#354E42] leading-relaxed">
              Beim Laden oder Speichern im Buchungssystem ist ein Problem aufgetreten. Bitte lade
              die Seite neu oder kehre zur Monki-Park-Homepage zurück.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-[#144A33] rounded-xl hover:bg-[#1D5E42] transition-colors"
              >
                Seite neu laden
              </button>
              <a
                href="/"
                className="min-h-[44px] inline-flex items-center px-5 py-2.5 text-sm font-semibold text-[#102A1E] bg-[#EFF3EC] rounded-xl hover:bg-[#E1E9DD] transition-colors"
              >
                Zur Monki-Park-Homepage
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
