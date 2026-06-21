import { engineSimulation } from './simulation'

declare global {
  interface Window {
    render_engine_to_text: () => string
    advanceTime: (milliseconds: number) => string
  }
}

export const installWindowHooks = (): void => {
  window.render_engine_to_text = () => engineSimulation.renderEngineToText()
  window.advanceTime = (milliseconds: number) => {
    engineSimulation.advance(milliseconds)
    return engineSimulation.renderEngineToText()
  }
}
