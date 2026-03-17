import {
  AppBar,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemIcon,
  ListItemButton,
  ListItemText,
  SvgIcon,
  Tooltip,
  Toolbar,
  Typography,
  type SvgIconProps,
} from '@mui/material'
import { useState } from 'react'
import { Link as RouterLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { UI_LAYOUT } from '../../theme/styleConstants'

const drawerWidth = UI_LAYOUT.sidebarWidth
const drawerCollapsedWidth = UI_LAYOUT.sidebarCollapsedWidth
const sidebarCollapsedStorageKey = 'datawiz.sidebar.collapsed'

const iconSx = { fontSize: 18 } as const

const DashboardIcon = (props: SvgIconProps) => (
  <SvgIcon {...props}>
    <path d="M3 3h8v8H3V3zm10 0h8v5h-8V3zM13 10h8v11h-8V10zM3 13h8v8H3v-8z" />
  </SvgIcon>
)

const PanelsIcon = (props: SvgIconProps) => (
  <SvgIcon {...props}>
    <path d="M4 5h16v2H4V5zm0 6h10v2H4v-2zm0 6h16v2H4v-2zm12-8h4v4h-4V9z" />
  </SvgIcon>
)

const DatasourceIcon = (props: SvgIconProps) => (
  <SvgIcon {...props}>
    <path d="M12 3c-4.97 0-9 1.79-9 4v10c0 2.21 4.03 4 9 4s9-1.79 9-4V7c0-2.21-4.03-4-9-4zm0 2c4.42 0 7 .99 7 2s-2.58 2-7 2-7-.99-7-2 2.58-2 7-2zm0 9c-4.42 0-7-.99-7-2v-2c1.62 1.04 4.25 1.5 7 1.5s5.38-.46 7-1.5v2c0 1.01-2.58 2-7 2zm0 5c-4.42 0-7-.99-7-2v-2c1.62 1.04 4.25 1.5 7 1.5s5.38-.46 7-1.5v2c0 1.01-2.58 2-7 2z" />
  </SvgIcon>
)

const SettingsIcon = (props: SvgIconProps) => (
  <SvgIcon {...props}>
    <path d="M4 6h10v2H4V6zm12-1h4v4h-4V5zM4 11h4v2H4v-2zm6-1h10v4H10v-4zM4 16h10v2H4v-2zm12-1h4v4h-4v-4z" />
  </SvgIcon>
)

const MenuIcon = (props: SvgIconProps) => (
  <SvgIcon {...props}>
    <path d="M3 6h18v2H3V6zm0 5h18v2H3v-2zm0 5h18v2H3v-2z" />
  </SvgIcon>
)

const ChevronLeftIcon = (props: SvgIconProps) => (
  <SvgIcon {...props}>
    <path d="M15.4 5 9 12l6.4 7 1.6-1.5L12 12l5-5.5L15.4 5z" />
  </SvgIcon>
)

const UserIcon = (props: SvgIconProps) => (
  <SvgIcon {...props}>
    <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-4.42 0-8 2.01-8 4.5V21h16v-2.5c0-2.49-3.58-4.5-8-4.5z" />
  </SvgIcon>
)

const navItems = [
  { to: '/dashboards', label: 'Dashboards', icon: <DashboardIcon sx={iconSx} /> },
  { to: '/panels', label: 'Panels', icon: <PanelsIcon sx={iconSx} /> },
  { to: '/datasources', label: 'Datasources', icon: <DatasourceIcon sx={iconSx} /> },
  { to: '/settings', label: 'User Settings', icon: <SettingsIcon sx={iconSx} /> },
]

const isSelected = (pathname: string, targetPath: string) => {
  if (targetPath === '/settings') {
    return pathname === targetPath
  }
  return pathname === targetPath || pathname.startsWith(`${targetPath}/`)
}

const readDesktopCollapsedState = (): boolean => {
  try {
    return localStorage.getItem(sidebarCollapsedStorageKey) === '1'
  } catch {
    return false
  }
}

export const AppLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [desktopCollapsed, setDesktopCollapsed] = useState<boolean>(() => readDesktopCollapsedState())
  const location = useLocation()
  const { user } = useAuth()
  const desktopDrawerWidth = desktopCollapsed ? drawerCollapsedWidth : drawerWidth

  const toggleMobileDrawer = () => {
    setMobileOpen((prev) => !prev)
  }

  const closeMobileDrawer = () => {
    setMobileOpen(false)
  }

  const toggleDesktopDrawer = () => {
    setDesktopCollapsed((prev) => {
      const next = !prev
      try {
        localStorage.setItem(sidebarCollapsedStorageKey, next ? '1' : '0')
      } catch {
        // ignore storage access issues
      }
      return next
    })
  }

  const renderDrawer = (compact: boolean, mobile: boolean) => (
    <Box sx={{ display: 'flex', height: '100%', flexDirection: 'column' }}>
      <Box
        sx={{
          px: UI_LAYOUT.sidebarPadding.headerX,
          py: UI_LAYOUT.sidebarPadding.headerY,
          display: 'flex',
          alignItems: compact ? 'center' : 'flex-start',
          justifyContent: 'space-between',
          gap: 1,
        }}
      >
        {compact ? (
          <Tooltip title="Open menu" placement="right">
            <Box
              onClick={toggleDesktopDrawer}
              sx={{ minWidth: 0, cursor: 'pointer', userSelect: 'none' }}
              role="button"
              aria-label="open sidebar"
            >
              <Typography variant="h6" sx={{ fontWeight: 800, color: 'primary.main' }}>
                DW
              </Typography>
            </Box>
          </Tooltip>
        ) : (
          <>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h6" sx={{ fontWeight: 800, color: 'primary.main' }}>
                DataWiz
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Analytics workspace
              </Typography>
            </Box>

            {!mobile ? (
              <Tooltip title="Collapse menu" placement="right">
                <IconButton size="small" onClick={toggleDesktopDrawer} aria-label="collapse sidebar">
                  <ChevronLeftIcon sx={iconSx} />
                </IconButton>
              </Tooltip>
            ) : null}
          </>
        )}
      </Box>

      <Divider />

      <List sx={{ px: UI_LAYOUT.sidebarPadding.listX, py: UI_LAYOUT.sidebarPadding.listY, flex: 1 }}>
        {navItems.map((item) => {
          const navButton = (
            <ListItemButton
              key={item.to}
              component={RouterLink}
              to={item.to}
              selected={isSelected(location.pathname, item.to)}
              onClick={closeMobileDrawer}
              sx={{
                borderRadius: 2,
                mb: UI_LAYOUT.navItemGap,
                minHeight: 40,
                px: compact ? 1 : 1.25,
                justifyContent: compact ? 'center' : 'flex-start',
                '&:hover': {
                  backgroundColor: 'var(--surface-flat)',
                },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: compact ? 0 : 34,
                  mr: compact ? 0 : 0.5,
                  color: 'inherit',
                  justifyContent: 'center',
                }}
              >
                {item.icon}
              </ListItemIcon>
              {!compact ? (
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{ variant: 'subtitle2' }}
                />
              ) : null}
            </ListItemButton>
          )

          if (compact && !mobile) {
            return (
              <Tooltip key={item.to} title={item.label} placement="right">
                {navButton}
              </Tooltip>
            )
          }

          return navButton
        })}
      </List>

      <Divider />

      {!compact ? (
        <Box sx={{ p: UI_LAYOUT.sidebarPadding.footer }}>
          <Typography variant="body2" color="text.secondary">
            Signed in as
          </Typography>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            {user?.username ?? 'admin'}
          </Typography>
        </Box>
      ) : (
        <Tooltip title={`Signed in as ${user?.username ?? 'admin'}`} placement="right">
          <Box
            sx={{
              p: 1.1,
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <IconButton size="small" aria-label="active user">
              <UserIcon sx={iconSx} />
            </IconButton>
          </Box>
        </Tooltip>
      )}
    </Box>
  )

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', display: 'flex' }}>
      <AppBar
        position="fixed"
        color="inherit"
        elevation={0}
        sx={{
          display: { xs: 'block', md: 'none' },
          borderBottom: '1px solid',
          borderColor: 'divider',
          backgroundColor: 'var(--surface-raised)',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Typography variant="h6" sx={{ fontWeight: 800, color: 'primary.main' }}>
            DataWiz
          </Typography>
          <Button size="small" onClick={toggleMobileDrawer} startIcon={<MenuIcon sx={iconSx} />}>
            Menu
          </Button>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={closeMobileDrawer}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
          },
        }}
      >
        {renderDrawer(false, true)}
      </Drawer>

      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          width: desktopDrawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: desktopDrawerWidth,
            boxSizing: 'border-box',
            transition: 'width 160ms ease-out',
          },
        }}
        open
      >
        {renderDrawer(desktopCollapsed, false)}
      </Drawer>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          p: { xs: UI_LAYOUT.mainPadding.mobile, md: UI_LAYOUT.mainPadding.desktop },
        }}
      >
        <Toolbar sx={{ display: { xs: 'flex', md: 'none' } }} />
        <Outlet />
      </Box>
    </Box>
  )
}
