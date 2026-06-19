import type { LiveryName } from '../types'

export interface LiveryPalette {
  shell: string
  pearl: string
  belly: string
  primary: string
  accent: string
  tail: string
  text: string
  cabin: string
  seat: string
}

export const liveryPalettes: Record<LiveryName, LiveryPalette> = {
  aether: { shell: '#e8edef', pearl: '#f8fbfc', belly: '#5e6d74', primary: '#0d3444', accent: '#55d7ec', tail: '#123e50', text: '#0c2934', cabin: '#e9ece8', seat: '#173d4b' },
  polar: { shell: '#eff2f3', pearl: '#ffffff', belly: '#76838a', primary: '#26345d', accent: '#c8ecff', tail: '#283a6e', text: '#1c2950', cabin: '#f1f0eb', seat: '#31416c' },
  carbon: { shell: '#8b969b', pearl: '#c3c9cb', belly: '#1a2023', primary: '#11181b', accent: '#ffb047', tail: '#161d20', text: '#eef1f2', cabin: '#bbbdb8', seat: '#20282c' },
}
