import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RefreshCw, Home, ShieldAlert, ArrowRight } from 'lucide-react';
import { playTap } from '../utils/soundEngine';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  showDetails: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
    showDetails: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null, showDetails: false };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('TrueNest Uncaught Application Error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReload = () => {
    try {
      playTap();
    } catch {}
    window.location.reload();
  };

  private handleGoHome = () => {
    try {
      playTap();
    } catch {}
    window.location.href = '/';
  };

  private toggleDetails = () => {
    this.setState(prev => ({ showDetails: !prev.showDetails }));
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen bg-[#F8F7F3] flex items-center justify-center p-6 text-[#14221E]">
          <div className="max-w-md w-full bg-white rounded-[32px] p-8 border border-[#252B28]/10 shadow-[0_24px_64px_rgba(20,34,30,0.08)] text-center relative overflow-hidden">
            {/* Top Accent Bar */}
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#345348] via-[#DCE7DC] to-[#345348]" />

            <div className="w-14 h-14 rounded-2xl bg-[#DCE7DC] text-[#345348] flex items-center justify-center mx-auto mb-5 shadow-minimal-xs">
              <ShieldAlert className="w-7 h-7 text-[#345348]" strokeWidth={1.8} />
            </div>

            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#345348] block mb-1">
              TrueNest Protection Shield
            </span>

            <h2 className="font-serif font-bold text-2xl text-[#14221E] mb-2 leading-tight">
              Something unexpected occurred
            </h2>

            <p className="text-xs text-[#5A6560] leading-relaxed mb-6">
              TrueNest caught an unexpected interface exception. Your saved data, verified badges, and living ledger records remain safely secured in Supabase.
            </p>

            {/* Action Buttons */}
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={this.handleReload}
                className="w-full py-3.5 px-4 rounded-2xl bg-[#345348] hover:bg-[#243B35] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-minimal-md transition active:scale-[0.98]"
              >
                <RefreshCw className="w-4 h-4 text-[#DCE7DC]" />
                <span>Reload Workspace</span>
              </button>

              <button
                type="button"
                onClick={this.handleGoHome}
                className="w-full py-3 px-4 rounded-2xl bg-[#F4F5F1] hover:bg-[#EAEBE6] text-[#252B28] text-xs font-semibold flex items-center justify-center gap-2 transition active:scale-[0.98]"
              >
                <Home className="w-4 h-4 text-[#5A6560]" />
                <span>Return to Home</span>
              </button>
            </div>

            {/* Error Diagnostics Toggle */}
            {this.state.error && (
              <div className="mt-6 pt-5 border-t border-[#252B28]/10 text-left">
                <button
                  type="button"
                  onClick={this.toggleDetails}
                  className="text-[11px] font-mono text-[#5A6560] hover:text-[#14221E] flex items-center gap-1 transition"
                >
                  <span>{this.state.showDetails ? 'Hide Diagnostics' : 'View Diagnostics'}</span>
                  <ArrowRight className={`w-3 h-3 transition-transform ${this.state.showDetails ? 'rotate-90' : ''}`} />
                </button>

                {this.state.showDetails && (
                  <pre className="mt-2.5 p-3 rounded-xl bg-[#F8F7F3] border border-[#252B28]/10 text-[10px] font-mono text-rose-800 overflow-x-auto whitespace-pre-wrap max-h-36">
                    {this.state.error.toString()}
                    {this.state.errorInfo?.componentStack}
                  </pre>
                )}
              </div>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
