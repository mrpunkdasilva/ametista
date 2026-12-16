export const skins = [
  'ametista',
  'opala',
  'esmeralda',
  'safira',
  'quartzo',
  'midnight',
  'obsidian',
  'ocean-dark',
  'high-contrast',
] as const

export type Skin = (typeof skins)[number]

export const skinLabels: Record<Skin, string> = {
  ametista: 'Ametista',
  opala: 'Opala',
  esmeralda: 'Esmeralda',
  safira: 'Safira',
  quartzo: 'Quartzo',
  midnight: 'Midnight',
  obsidian: 'Obsidian',
  'ocean-dark': 'Ocean Dark',
  'high-contrast': 'High Contrast',
}

export const densities = ['comfortable', 'compact'] as const

export type Density = (typeof densities)[number]
