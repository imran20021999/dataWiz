import { UI_RADII } from './styleConstants'

export const pageTitleSx = {
  fontWeight: 700,
  color: 'text.primary',
} as const

export const surfaceRaisedSx = {
  backgroundColor: 'var(--surface-raised)',
  border: 'none',
  boxShadow: 'var(--shadow-raised)',
  borderRadius: UI_RADII.surface / 8,
} as const

export const surfaceInsetSx = {
  backgroundColor: 'var(--surface-inset)',
  border: 'none',
  boxShadow: 'var(--shadow-inset)',
  borderRadius: UI_RADII.surface / 8,
} as const

export const surfaceFlatSx = {
  backgroundColor: 'var(--surface-flat)',
  border: 'none',
  boxShadow: 'none',
  borderRadius: UI_RADII.surface / 8,
} as const
