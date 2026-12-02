import { Component, type ErrorInfo, type ReactNode } from 'react';
import { STORAGE_KEY } from '../state/storage';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Jazz Code error boundary caught an error:', error, errorInfo);
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  private handleDownloadBackup = (): void => {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
    } catch {
      raw = null;
    }
    const blob = new Blob([raw ?? '{}'], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'jazz-code-backup.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  private handleResetProgress = (): void => {
    const confirmed = window.confirm(
      'Reset all Jazz Code progress stored in this browser? You may want to download a backup first.'
    );
    if (!confirmed) return;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors in restricted environments
    }
    window.location.reload();
  };

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <main
        className="jm-container jm-stack"
        style={{ padding: 'var(--jm-space-7) var(--jm-space-4)' }}
      >
        <h1>Something went wrong</h1>
        <p className="jm-secondary-text" style={{ maxWidth: 'var(--jm-measure)' }}>
          Jazz Code encountered an unexpected error while displaying this page. Your saved
          progress in this browser is still intact. You can reload the page, download a
          backup of your local progress, or reset your progress if the issue persists.
        </p>
        <div className="jm-cluster">
          <button type="button" className="jm-button" onClick={this.handleReload}>
            Reload
          </button>
          <button
            type="button"
            className="jm-button jm-button--secondary"
            onClick={this.handleDownloadBackup}
          >
            Download backup
          </button>
          <button
            type="button"
            className="jm-button jm-button--warning"
            onClick={this.handleResetProgress}
          >
            Reset progress
          </button>
        </div>
      </main>
    );
  }
}
