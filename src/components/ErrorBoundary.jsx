import React from 'react'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('Otto ErrorBoundary caught:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 p-6">
          <div className="max-w-sm w-full bg-white rounded-2xl shadow-xl p-6 text-center space-y-4">
            <div className="text-4xl">🦉</div>
            <h1 className="text-lg font-bold text-gray-900">Something went wrong</h1>
            <p className="text-sm text-gray-600">
              Otto ran into an unexpected error. Your saved progress and encrypted documents are safe on your device.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="w-full bg-primary text-white font-bold py-3 rounded-xl"
            >
              Reload app
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
