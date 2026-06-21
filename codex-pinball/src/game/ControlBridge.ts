import type Phaser from 'phaser';

export type ControlFlipperSide = 'left' | 'right';
export type NudgeDirection = 'left' | 'right' | 'up';

export interface CodexPinballControls {
  start: () => void;
  setFlipper: (side: ControlFlipperSide, active: boolean) => void;
  setPlunger: (active: boolean) => void;
  nudge: (direction: NudgeDirection) => void;
  togglePause: () => void;
  toggleMute: () => boolean;
  toggleFullscreen: () => void;
  releaseAll: () => void;
}

export interface CodexRenderedState {
  mode: string;
  score: number;
  highScore: number;
  activeBalls: number;
  audioMuted?: boolean;
  alert?: string;
  focusY?: number;
  ballCount: {
    current: number;
    total: number;
    remaining: number;
  };
  ballPositions?: Array<{ id: number; x: number; y: number }>;
}

declare global {
  interface Window {
    render_game_to_text: () => string;
    advanceTime: (ms: number) => string;
    codexPinball: Phaser.Game;
    codexPinballControls?: CodexPinballControls;
  }
}
