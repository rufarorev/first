import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

export class SceneErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Gracefully degrade to ambient CSS backdrop if WebGL context is unavailable
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundColor: 'var(--bg-canvas)',
          }}
        />
      )
    }
    return this.props.children
  }
}
