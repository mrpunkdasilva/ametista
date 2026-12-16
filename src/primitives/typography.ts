export const typographyColors = {
  foreground: 'text-am-foreground',
  muted: 'text-am-muted',
  primary: 'text-am-primary',
  success: 'text-am-success',
  danger: 'text-am-danger',
} as const

export type TypographyColor = keyof typeof typographyColors
