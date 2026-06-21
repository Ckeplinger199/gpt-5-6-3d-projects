import { AlertTriangle, RefreshCw } from 'lucide-react'

export function CitySceneError({
  reducedQuality,
  webglUnavailable = false,
}: {
  reducedQuality: boolean
  webglUnavailable?: boolean
}) {
  const retry = () => {
    if (reducedQuality) {
      window.location.reload()
      return
    }
    const url = new URL(window.location.href)
    url.searchParams.set('quality', 'low')
    window.location.assign(url)
  }

  return (
    <div className="scene-error" role="alert">
      <AlertTriangle size={24} aria-hidden="true" />
      <h2>The 3D scene could not start</h2>
      <p>
        {webglUnavailable
          ? 'This browser or device does not expose WebGL 2. Enable hardware acceleration or try a current browser.'
          : 'WebGL may be unavailable or the graphics context may have been interrupted.'}
      </p>
      <button type="button" onClick={retry}>
        <RefreshCw size={15} aria-hidden="true" />
        {reducedQuality ? 'Reload scene' : 'Retry in reduced mode'}
      </button>
    </div>
  )
}
