export type RenderQuality = 'high' | 'reduced'

interface WebGLProbe {
  available: boolean
  softwareRenderer: boolean
}

let cachedProbe: WebGLProbe | null = null

const probeWebGL2 = (): WebGLProbe => {
  if (cachedProbe) return cachedProbe

  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2', {
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    })

    if (!context) {
      cachedProbe = { available: false, softwareRenderer: false }
      return cachedProbe
    }

    const debugInfo = context.getExtension('WEBGL_debug_renderer_info')
    const renderer = debugInfo
      ? String(context.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) ?? '')
      : String(context.getParameter(context.RENDERER) ?? '')
    const softwareRenderer = /swiftshader|llvmpipe|lavapipe|software|mesa offscreen/i.test(renderer)

    cachedProbe = { available: true, softwareRenderer }
    return cachedProbe
  } catch {
    cachedProbe = { available: false, softwareRenderer: false }
    return cachedProbe
  }
}

export const hasWebGL2Support = () => probeWebGL2().available

export const detectRenderQuality = (): RenderQuality => {
  const requested = new URLSearchParams(window.location.search).get('quality')
  if (requested === 'high') return 'high'
  if (requested === 'low') return 'reduced'

  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
  const cores = navigator.hardwareConcurrency
  const compactViewport =
    window.innerWidth <= 820 || (window.innerHeight <= 520 && window.innerWidth <= 1024)
  const { softwareRenderer } = probeWebGL2()

  if (softwareRenderer) return 'reduced'
  if (typeof memory === 'number' && memory <= 4) return 'reduced'
  if (typeof cores === 'number' && cores <= 4) return 'reduced'
  if (compactViewport) return 'reduced'

  return 'high'
}

export const prefersReducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
