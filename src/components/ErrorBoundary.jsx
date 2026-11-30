import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[Sharks TrueFind ErrorBoundary Caught Error]:', error, errorInfo);
  }

  handleReload = () => {
    localStorage.removeItem('stf_current_user');
    window.location.hash = '';
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-6 shadow-2xl">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/10 text-rose-500 mx-auto flex items-center justify-center text-3xl font-black border border-rose-500/20">
              ⚠️
            </div>
            <div>
              <h2 className="text-xl font-black text-white">Application Notice</h2>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Sharks TrueFind encountered a display synchronization issue. Click below to reset the view.
              </p>
              {this.state.error && (
                <div className="mt-3 p-3 bg-black/50 border border-slate-800 rounded-xl text-left text-[11px] font-mono text-rose-400 overflow-x-auto">
                  {String(this.state.error.message || this.state.error)}
                </div>
              )}
            </div>
            <button
              onClick={this.handleReload}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold text-xs rounded-xl transition cursor-pointer shadow-lg shadow-blue-600/30"
            >
              🔄 Reload Sharks TrueFind
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
