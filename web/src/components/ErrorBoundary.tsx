import React from 'react'

interface State {
  hasError: boolean
  message: string
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="max-w-xl mx-auto my-16 px-6 py-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-center space-y-4"
        >
          <h1 className="text-xl font-bold text-[var(--text-primary)]">Something went wrong</h1>
          <p className="text-xs text-[var(--text-secondary)]">{this.state.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--accent)] text-white hover:opacity-90 cursor-pointer"
          >
            Reload Page
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
