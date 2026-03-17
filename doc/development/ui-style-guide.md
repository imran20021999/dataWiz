# DataWiz UI Style Guide

This is the canonical UI style guide for the frontend.

## Source of Truth

- Theme constants: `frontend/src/theme/styleConstants.ts`
- Surface helpers: `frontend/src/theme/surfaces.ts`
- Theme wiring and component overrides: `frontend/src/context/ThemeModeContext.tsx`

## Design Language

- Style direction: Balanced soft neumorphism, compact density.
- Priority: information density and readability for data workflows.
- Dual palette support: light + dark variants with shared token contracts.

## Brand

- Primary: `#156c77`
- Secondary: `#e66b2a`
- Font family: `Manrope, Segoe UI, sans-serif`

## Breakpoints (px)

| Token | Value |
|---|---:|
| `xs` | 0 |
| `sm` | 640 |
| `md` | 960 |
| `lg` | 1280 |
| `xl` | 1536 |

## Typography

| Token | Value |
|---|---|
| Base font size | `13px` |
| `h5` | `1.2rem`, weight `700`, letter spacing `0.005em` |
| `h6` | `0.98rem`, weight `700` |
| `body2` | `0.8rem` |
| Button text | `0.78rem`, weight `600` |
| Chip text | `0.74rem` |

## Spacing and Density

| Token | Value |
|---|---:|
| Card padding | `12px` |
| Section stack spacing | `1.5` (MUI spacing unit) |
| Control stack spacing | `1.25` (MUI spacing unit) |
| Dense row padding | `1` (MUI spacing unit) |
| Input vertical padding | `8px` |
| Button padding | `4px 10px` |
| Button min height | `30px` |
| Table cell vertical padding | `6px` |

## Radii

| Token | Value |
|---|---:|
| Theme radius | `10px` |
| Card radius | `12px` |
| Input field radius | `9px` |
| Button radius | `10px` |
| Nav item radius | `10px` |
| Surface helper radius | `12px` equivalent (`/8` in MUI scale) |

## Layout Constants

| Token | Value |
|---|---|
| Sidebar width | `236px` |
| Main padding | `1.25` mobile, `1.75` desktop (MUI spacing unit) |
| Sidebar header padding | `x=2`, `y=1.5` |
| Sidebar list padding | `x=1`, `y=1.25` |
| Sidebar footer padding | `1.5` |
| Nav item gap | `0.4` |

## Motion

- Standard transition: `all 160ms cubic-bezier(0.2, 0.8, 0.2, 1)`

## Data Density Tokens

| Token | Value |
|---|---:|
| Query preview rows | `60` |
| Query preview max height | `360px` |
| Table panel rows | `150` |
| Query chart height | `360px` |
| Dashboard widget chart height | `220px` |

## Component Guidelines

- Prefer tokenized values; avoid hardcoded sizes/colors in pages.
- Keep data containers (`table`, chart wrappers, previews) flatter and cleaner than decorative surfaces.
- Avoid strong borders unless required for legibility boundaries.
- Keep cards compact: use denser spacing before adding new sections.

## Implementation Rule

When adding or changing UI:

1. Add or adjust values in `styleConstants.ts`.
2. Apply via theme overrides or surface helpers.
3. Use constants in pages/components instead of hardcoded values.
