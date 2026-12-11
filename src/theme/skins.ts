export const skins = ['ametista', 'opala', 'high-contrast'] as const

export type Skin = (typeof skins)[number]

export const skinLabels: Record<Skin, string> = {
  ametista: 'Ametista',
  opala: 'Opala',
  'high-contrast': 'Alto contraste',
}

export const densities = ['comfortable', 'compact'] as const

export type Density = (typeof densities)[number]
