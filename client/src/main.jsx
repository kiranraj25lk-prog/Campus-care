import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './i18n';
import './index.css';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#050505] text-white px-4">
          <div className="max-w-md w-full rounded-2xl border border-white/10 bg-[#0F0F0F] p-8 text-center space-y-3">
            <h1 className="text-lg font-medium">Something went wrong</h1>
            <p className="text-sm text-white/60">
              {this.state.error?.message || 'An unexpected error occurred while rendering CampusCare.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-2 px-5 py-2 rounded-full border border-white/20 text-xs font-medium hover:bg-white/10 transition"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
