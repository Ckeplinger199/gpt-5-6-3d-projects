import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Cpu, MonitorX } from 'lucide-react'

interface Props {
  children: ReactNode
}

interface State {
  failed: boolean
}

export class WebGLErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('F2004 Engine Lab WebGL scene failed to initialize', error, info)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="scene-shell webgl-fallback" role="alert">
        <div>
          <MonitorX size={28} />
          <h2>WebGL renderer unavailable</h2>
          <p>The engineering controls and simulation hooks remain active, but this browser could not create a 3D graphics context.</p>
          <span><Cpu size={14} /> Enable hardware acceleration or use a current desktop browser.</span>
        </div>
      </div>
    )
  }
}
