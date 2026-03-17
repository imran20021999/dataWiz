import {
  Button,
  Card,
  CardContent,
  FormControlLabel,
  Stack,
  Switch,
  Typography,
} from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useThemeMode } from '../context/ThemeModeContext'
import { pageTitleSx } from '../theme/surfaces'
import { UI_SPACING } from '../theme/styleConstants'

export const UserSettingsPage = () => {
  const navigate = useNavigate()
  const { logout, user } = useAuth()
  const { mode, setMode } = useThemeMode()

  const handleSignOut = () => {
    logout()
    navigate('/login')
  }

  return (
    <Stack spacing={UI_SPACING.sectionStack}>
      <Typography variant="h5" sx={pageTitleSx}>
        User Settings
      </Typography>

      <Card>
        <CardContent>
          <Stack spacing={1.5}>
            <Typography variant="h6">Theme Preference</Typography>
            <Typography variant="body2" color="text.secondary">
              Choose your workspace theme.
            </Typography>
            <FormControlLabel
              control={
                <Switch
                  checked={mode === 'dark'}
                  onChange={(event) => setMode(event.target.checked ? 'dark' : 'light')}
                />
              }
              label={mode === 'dark' ? 'Dark mode' : 'Light mode'}
            />
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Stack spacing={1.5}>
            <Typography variant="h6">Account</Typography>
            <Typography variant="body2" color="text.secondary">
              Signed in as {user?.username ?? 'admin'}.
            </Typography>
            <Button variant="outlined" color="error" onClick={handleSignOut} sx={{ width: 'fit-content' }}>
              Sign out
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  )
}
