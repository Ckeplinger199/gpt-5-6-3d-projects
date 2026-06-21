import type { RenderTextState } from './simulator';

declare global {
  interface Window {
    render_tbm_to_text: () => string;
    advanceTime: (milliseconds: number) => RenderTextState;
  }
}

export {};
