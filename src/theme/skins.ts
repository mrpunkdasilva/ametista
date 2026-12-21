export const skins = [
  'ametista',
  'opala',
  'esmeralda',
  'safira',
  'quartzo',
  'rubi',
  'ambar',
  'carbon-light',
  'midnight',
  'obsidian',
  'ocean-dark',
  'aurora-dark',
  'high-contrast',
] as const

export type Skin = (typeof skins)[number]

export const skinLabels: Record<Skin, string> = {
  ametista: 'Ametista',
  opala: 'Opala',
  esmeralda: 'Esmeralda',
  safira: 'Safira',
  quartzo: 'Quartzo',
  rubi: 'Rubi',
  ambar: 'Âmbar',
  'carbon-light': 'Carbon Light',
  midnight: 'Midnight',
  obsidian: 'Obsidian',
  'ocean-dark': 'Ocean Dark',
  'aurora-dark': 'Aurora Dark',
  'high-contrast': 'High Contrast',
}

export const densities = ['comfortable', 'compact'] as const

export type Density = (typeof densities)[number]
