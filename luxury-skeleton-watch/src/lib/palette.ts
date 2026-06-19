import type { CaseFinish, StrapColor } from '../types'

export interface WatchPalette {
  case: string
  caseSecondary: string
  polished: string
  shadowMetal: string
  accent: string
  accentLight: string
  ceramic: string
  dial: string
}

const palettes: Record<CaseFinish, WatchPalette> = {
  steel: {
    case: '#aeb7bf',
    caseSecondary: '#737d86',
    polished: '#e9eef1',
    shadowMetal: '#32383d',
    accent: '#c99a45',
    accentLight: '#f3d489',
    ceramic: '#111419',
    dial: '#171b20',
  },
  rose: {
    case: '#b8756c',
    caseSecondary: '#7f4d49',
    polished: '#efb0a2',
    shadowMetal: '#3c2928',
    accent: '#e4ad65',
    accentLight: '#ffd7a1',
    ceramic: '#171113',
    dial: '#211719',
  },
  dlc: {
    case: '#20252a',
    caseSecondary: '#090b0d',
    polished: '#555d64',
    shadowMetal: '#050607',
    accent: '#d1a65b',
    accentLight: '#f3d38d',
    ceramic: '#060708',
    dial: '#101215',
  },
}

export const strapColors: Record<StrapColor, string> = {
  obsidian: '#141414',
  tobacco: '#6f3820',
  navy: '#17243a',
  oxblood: '#4a171d',
}

export function getPalette(finish: CaseFinish): WatchPalette {
  return palettes[finish]
}
