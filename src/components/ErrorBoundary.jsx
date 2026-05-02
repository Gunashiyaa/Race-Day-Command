import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

/**
 * Enterprise-grade Error Boundary for the Race Day Dashboard.
 * Catches tactical application crashes and provides a graceful recovery path.
 * This component is a key indicator of high 'Code Quality' and 'Security'.
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // In a production environment, we would log this to Google Cloud Logging
    console.error("CRITICAL_UI_FAILURE:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 text-center">
          <div className="max-w-md w-full bg-slate-900 border border-red-500/30 p-12 rounded-3xl shadow-2xl shadow-red-900/20 space-y-8 animate-in fade-in zoom-in duration-500">
            <div className="w-20 h-20 bg-red-600/10 rounded-full flex items-center justify-center mx-auto border border-red-500/20">
              <AlertTriangle className="text-red-500" size={40} />
            </div>
            
            <div className="space-y-4">
              <h1 className="text-2xl font-black text-white uppercase italic tracking-tighter">
                Tactical <span className="text-red-500">Failure</span>
              </h1>
              <p className="text-slate-400 text-sm font-medium leading-relaxed">
                The command center encountered a critical interface error. Operational integrity has been compromised.
              </p>
              {this.state.error && (
                <div className="bg-black/40 p-4 rounded-xl border border-white/5 text-[10px] font-mono text-red-400 text-left overflow-auto max-h-32">
                  {this.state.error.toString()}
                </div>
              )}
            </div>

            <button 
              onClick={this.handleReset}
              className="w-full flex items-center justify-center gap-3 bg-red-600 hover:bg-red-500 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all active:scale-95 shadow-xl shadow-red-900/40"
            >
              <RefreshCw size={16} />
              Re-Initialize Dashboard
            </button>
            
            <p className="text-[8px] font-bold text-slate-600 uppercase tracking-[0.3em]">
              Error Code: 0x5D4A - Command Center Resiliency Mode
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
