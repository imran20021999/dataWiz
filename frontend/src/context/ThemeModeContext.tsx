/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material'
import type { PaletteMode } from '@mui/material'
import {
  UI_BRAND,
  UI_BREAKPOINTS,
  UI_MOTION,
  UI_RADII,
  UI_SPACING,
  UI_TYPOGRAPHY,
} from '../theme/styleConstants'

type ThemeModeContextValue = {
  mode: PaletteMode
  setMode: (mode: PaletteMode) => void
  toggleMode: () => void
}

type ThemeTokens = {
  canvas: string
  canvasAlt: string
  surfaceRaised: string
  surfaceInset: string
  surfaceFlat: string
  borderSoft: string
  borderStrong: string
  textPrimary: string
  textSecondary: string
  shadowRaised: string
  shadowRaisedHover: string
  shadowInset: string
  focusRing: string
  selection: string
}

const STORAGE_KEY = 'datawiz.theme.mode'
const FALLBACK_MODE: PaletteMode = 'light'

const ThemeModeContext = createContext<ThemeModeContextValue | null>(null)

const readStoredMode = (): PaletteMode => {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored === 'light' || stored === 'dark') {
    return stored
  }
  return FALLBACK_MODE
}

const getTokens = (mode: PaletteMode): ThemeTokens => {
  if (mode === 'dark') {
    return {
      canvas: '#0f161d',
      canvasAlt: '#131e29',
      surfaceRaised: '#1a2430',
      surfaceInset: '#141d27',
      surfaceFlat: '#1b2733',
      borderSoft: 'rgba(139, 162, 186, 0.12)',
      borderStrong: 'rgba(166, 188, 209, 0.2)',
      textPrimary: '#e7eef7',
      textSecondary: '#a8bbce',
      shadowRaised: 'none',
      shadowRaisedHover: 'none',
      shadowInset: 'none',
      focusRing: '0 0 0 3px rgba(21, 108, 119, 0.42)',
      selection: 'rgba(21, 108, 119, 0.36)',
    }
  }

  return {
    canvas: '#e8edf4',
    canvasAlt: '#dbe4ee',
    surfaceRaised: '#edf2f8',
    surfaceInset: '#e6edf6',
    surfaceFlat: '#f8fbfe',
    borderSoft: 'rgba(135, 154, 174, 0.14)',
    borderStrong: 'rgba(126, 144, 165, 0.22)',
    textPrimary: '#173246',
    textSecondary: '#4f6679',
    shadowRaised: 'none',
    shadowRaisedHover: 'none',
    shadowInset: 'none',
    focusRing: '0 0 0 3px rgba(21, 108, 119, 0.3)',
    selection: 'rgba(21, 108, 119, 0.2)',
  }
}

export const ThemeModeProvider = ({ children }: { children: ReactNode }) => {
  const [mode, setModeState] = useState<PaletteMode>(() => readStoredMode())

  const setMode = useCallback((nextMode: PaletteMode) => {
    localStorage.setItem(STORAGE_KEY, nextMode)
    setModeState(nextMode)
  }, [])

  const toggleMode = useCallback(() => {
    setMode(mode === 'light' ? 'dark' : 'light')
  }, [mode, setMode])

  const value = useMemo(() => ({ mode, setMode, toggleMode }), [mode, setMode, toggleMode])

  const theme = useMemo(() => {
    const tokens = getTokens(mode)

    return createTheme({
      palette: {
        mode,
        primary: { main: UI_BRAND.primary },
        secondary: { main: UI_BRAND.secondary },
        background: {
          default: tokens.canvas,
          paper: tokens.surfaceRaised,
        },
        text: {
          primary: tokens.textPrimary,
          secondary: tokens.textSecondary,
        },
        divider: tokens.borderSoft,
      },
      breakpoints: {
        values: UI_BREAKPOINTS,
      },
      typography: {
        fontFamily: UI_TYPOGRAPHY.fontFamily,
        fontSize: UI_TYPOGRAPHY.baseFontSize,
        h1: UI_TYPOGRAPHY.h1,
        h2: UI_TYPOGRAPHY.h2,
        h3: UI_TYPOGRAPHY.h3,
        h4: UI_TYPOGRAPHY.h4,
        h5: UI_TYPOGRAPHY.h5,
        h6: UI_TYPOGRAPHY.h6,
        subtitle1: UI_TYPOGRAPHY.subtitle1,
        subtitle2: UI_TYPOGRAPHY.subtitle2,
        body1: UI_TYPOGRAPHY.body1,
        body2: UI_TYPOGRAPHY.body2,
        caption: UI_TYPOGRAPHY.caption,
        button: UI_TYPOGRAPHY.button,
      },
      shape: { borderRadius: UI_RADII.theme },
      components: {
        MuiCssBaseline: {
          styleOverrides: {
            ':root': {
              '--surface-raised': tokens.surfaceRaised,
              '--surface-inset': tokens.surfaceInset,
              '--surface-flat': tokens.surfaceFlat,
              '--surface-border': tokens.borderSoft,
              '--surface-border-strong': tokens.borderStrong,
              '--shadow-raised': tokens.shadowRaised,
              '--shadow-raised-hover': tokens.shadowRaisedHover,
              '--shadow-inset': tokens.shadowInset,
              '--focus-ring': tokens.focusRing,
              '--motion-standard': UI_MOTION.standard,
            },
            body: {
              margin: 0,
              background: `radial-gradient(circle at 4% -10%, rgba(21, 108, 119, 0.24), transparent 40%), radial-gradient(circle at 96% -4%, rgba(230, 107, 42, 0.2), transparent 38%), linear-gradient(150deg, ${tokens.canvasAlt} 0%, ${tokens.canvas} 100%)`,
              color: tokens.textPrimary,
              transition: 'background 160ms ease-out, color 160ms ease-out',
            },
            '::selection': {
              backgroundColor: tokens.selection,
            },
          },
        },
        MuiCard: {
          styleOverrides: {
            root: {
              backgroundColor: 'var(--surface-raised)',
              border: 'none',
              borderRadius: UI_RADII.card,
              boxShadow: 'none',
              transition: 'var(--motion-standard)',
              '&:hover': {
                boxShadow: 'none',
              },
            },
          },
        },
        MuiCardContent: {
          styleOverrides: {
            root: {
              padding: UI_SPACING.cardPadding,
              '&:last-child': {
                paddingBottom: UI_SPACING.cardPadding,
              },
            },
          },
        },
        MuiPaper: {
          styleOverrides: {
            root: {
              backgroundImage: 'none',
              border: 'none',
            },
          },
        },
        MuiButton: {
          defaultProps: {
            size: 'small',
          },
          styleOverrides: {
            root: {
              borderRadius: UI_RADII.button,
              textTransform: 'none',
              fontWeight: UI_TYPOGRAPHY.button.fontWeight,
              fontSize: UI_TYPOGRAPHY.button.fontSize,
              padding: `${UI_SPACING.button.py}px ${UI_SPACING.button.px}px`,
              minHeight: UI_SPACING.button.minHeight,
              transition: 'var(--motion-standard)',
              boxShadow: 'none',
            },
            contained: {
              boxShadow: 'none',
              '&:hover': {
                boxShadow: 'none',
              },
              '&:focus-visible': {
                outline: '2px solid currentColor',
                outlineOffset: 2,
              },
            },
            outlined: {
              backgroundColor: 'var(--surface-raised)',
              borderColor: 'transparent',
              '&:hover': {
                backgroundColor: 'var(--surface-flat)',
                borderColor: 'transparent',
              },
            },
          },
        },
        MuiTextField: {
          defaultProps: {
            size: 'small',
            variant: 'outlined',
          },
        },
        MuiFormControl: {
          defaultProps: {
            size: 'small',
            variant: 'outlined',
          },
        },
        MuiOutlinedInput: {
          styleOverrides: {
            root: {
              backgroundColor: 'var(--surface-inset)',
              boxShadow: 'none',
              borderRadius: UI_RADII.field,
              transition: 'var(--motion-standard)',
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: 'var(--surface-border)',
              },
              '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: 'var(--surface-border-strong)',
              },
              '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                borderColor: UI_BRAND.primary,
                borderWidth: 1,
              },
              '&.Mui-focused': {
                boxShadow: 'none',
              },
            },
            input: {
              paddingTop: UI_SPACING.inputY,
              paddingBottom: UI_SPACING.inputY,
              '&::placeholder': {
                color: tokens.textSecondary,
                opacity: 0.9,
              },
            },
            inputSizeSmall: {
              paddingTop: UI_SPACING.inputY,
              paddingBottom: UI_SPACING.inputY,
            },
          },
        },
        MuiInputLabel: {
          styleOverrides: {
            root: {
              color: tokens.textSecondary,
            },
          },
        },
        MuiSelect: {
          styleOverrides: {
            select: {
              minHeight: '1.5rem',
            },
          },
        },
        MuiDrawer: {
          styleOverrides: {
            paper: {
              background: `linear-gradient(170deg, ${tokens.surfaceRaised} 0%, ${tokens.surfaceInset} 100%)`,
              boxShadow: 'none',
              borderRight: 'none',
            },
          },
        },
        MuiAppBar: {
          styleOverrides: {
            root: {
              backgroundColor: 'var(--surface-raised)',
              boxShadow: 'none',
              borderBottom: 'none',
            },
          },
        },
        MuiAlert: {
          styleOverrides: {
            root: {
              borderRadius: UI_RADII.theme,
              border: 'none',
              boxShadow: 'none',
            },
          },
        },
        MuiTableCell: {
          styleOverrides: {
            root: {
              borderBottom: '1px solid rgba(127, 145, 165, 0.16)',
              paddingTop: UI_SPACING.tableCellY,
              paddingBottom: UI_SPACING.tableCellY,
            },
            head: {
              fontWeight: 700,
              backgroundColor: 'var(--surface-flat)',
            },
          },
        },
        MuiChip: {
          styleOverrides: {
            root: {
              backgroundColor: 'var(--surface-flat)',
              border: 'none',
              boxShadow: 'none',
              fontSize: UI_TYPOGRAPHY.chip.fontSize,
              fontWeight: UI_TYPOGRAPHY.chip.fontWeight,
              height: 24,
            },
          },
        },
        MuiListItemButton: {
          styleOverrides: {
            root: {
              borderRadius: UI_RADII.navItem,
              transition: 'var(--motion-standard)',
              '&.Mui-selected': {
                backgroundColor: mode === 'dark' ? 'rgba(21, 108, 119, 0.34)' : 'rgba(21, 108, 119, 0.18)',
                color: tokens.textPrimary,
                border: 'none',
              },
            },
          },
        },
      },
    })
  }, [mode])

  return (
    <ThemeModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeModeContext.Provider>
  )
}

export const useThemeMode = () => {
  const context = useContext(ThemeModeContext)
  if (!context) {
    throw new Error('useThemeMode must be used inside ThemeModeProvider')
  }
  return context
}
