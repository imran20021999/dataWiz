export const UI_BRAND = {
  primary: '#156c77',
  secondary: '#e66b2a',
} as const

export const UI_BREAKPOINTS = {
  xs: 0,
  sm: 640,
  md: 960,
  lg: 1280,
  xl: 1536,
} as const

export const UI_TYPOGRAPHY = {
  fontFamily: `'Manrope', 'Segoe UI', sans-serif`,
  baseFontSize: 13,
  weights: {
    regular: 500,
    medium: 600,
    semibold: 700,
    bold: 800,
  },
  h1: { fontSize: '1.95rem', fontWeight: 800, letterSpacing: '-0.015em', lineHeight: 1.15 },
  h2: { fontSize: '1.6rem', fontWeight: 800, letterSpacing: '-0.01em', lineHeight: 1.2 },
  h3: { fontSize: '1.35rem', fontWeight: 700, letterSpacing: '-0.005em', lineHeight: 1.25 },
  h4: { fontSize: '1.2rem', fontWeight: 700, letterSpacing: '-0.003em', lineHeight: 1.3 },
  h5: { fontSize: '1.12rem', fontWeight: 700, letterSpacing: '0.003em', lineHeight: 1.34 },
  h6: { fontSize: '0.98rem', fontWeight: 700, lineHeight: 1.38 },
  subtitle1: { fontSize: '0.91rem', fontWeight: 600, lineHeight: 1.4 },
  subtitle2: { fontSize: '0.84rem', fontWeight: 600, lineHeight: 1.4 },
  body1: { fontSize: '0.86rem', fontWeight: 500, lineHeight: 1.5 },
  body2: { fontSize: '0.79rem', fontWeight: 500, lineHeight: 1.45 },
  caption: { fontSize: '0.72rem', fontWeight: 500, lineHeight: 1.35 },
  button: { fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.01em' },
  chip: { fontSize: '0.74rem', fontWeight: 600 },
} as const

export const UI_RADII = {
  theme: 10,
  card: 12,
  field: 9,
  button: 10,
  navItem: 10,
  paper: 8,
  surface: 12,
} as const

export const UI_MOTION = {
  standard: 'all 160ms cubic-bezier(0.2, 0.8, 0.2, 1)',
} as const

export const UI_LAYOUT = {
  sidebarWidth: 236,
  sidebarCollapsedWidth: 72,
  mainPadding: { mobile: 1.25, desktop: 1.75 },
  sidebarPadding: {
    headerX: 2,
    headerY: 1.5,
    listX: 1,
    listY: 1.25,
    footer: 1.5,
  },
  navItemGap: 0.4,
} as const

export const UI_SPACING = {
  cardPadding: 12,
  sectionStack: 1.5,
  controlStack: 1.25,
  denseRowPadding: 1,
  button: {
    px: 10,
    py: 4,
    minHeight: 30,
  },
  inputY: 8,
  tableCellY: 6,
} as const

export const UI_DATA_DENSITY = {
  previewRows: 60,
  previewMaxHeight: 360,
  tablePanelRows: 150,
  queryChartHeight: 360,
  dashboardWidgetChartHeight: 220,
} as const
