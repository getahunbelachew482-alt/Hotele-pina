import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Unexpected rendering error',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Hotel Pinna Menu ErrorBoundary:', error, info);
  }

  handleReset = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#0D0C0A] p-6 text-[#F6F1E5]">
          <div className="max-w-md rounded-2xl border border-[#D4AF6A]/45 bg-[#171410] p-6 text-center shadow-xl">
            <h1 className="font-crest text-xl font-bold text-[#E8C980]">
              Hotel Pinna · ሆቴል ፒና
            </h1>
            <p className="mt-2 text-sm text-[#C9BEAA]">
              ስህተት ተፈጥሯል። እባክዎ ገጹን እንደገና ይክፈቱ።
            </p>
            <p className="mt-2 rounded-lg bg-black/35 px-3 py-2 font-mono text-xs text-[#E8A598]">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={this.handleReset}
              className="mt-5 min-h-[42px] rounded-xl bg-[#D4AF6A] px-5 text-xs font-semibold text-[#0D0C0A] hover:bg-[#E8D299]"
            >
              Reset &amp; Reload · እንደገና ጀምር
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
