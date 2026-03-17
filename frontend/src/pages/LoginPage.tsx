import { useState } from 'react'
import { Alert, Box, Button, Paper, Stack, TextField, Typography } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api, apiErrorMessage } from '../services/api'
import { pageTitleSx, surfaceRaisedSx } from '../theme/surfaces'
import { UI_SPACING } from '../theme/styleConstants'

export const LoginPage = () => {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('admin123')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const response = await api.login(username, password)
      login(response.token, response.user)
      navigate('/dashboards')
    } catch (err) {
      setError(apiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
      }}
    >
      <Paper sx={{ ...surfaceRaisedSx, width: 420, p: 2.5, borderRadius: 2 }}>
        <Stack spacing={UI_SPACING.sectionStack} component="form" onSubmit={handleSubmit}>
          <Typography variant="h5" sx={pageTitleSx}>
            DataWiz Login
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Use the seeded admin credentials to enter the platform.
          </Typography>

          {error ? <Alert severity="error">{error}</Alert> : null}

          <TextField
            label="Username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
          />
          <TextField
            label="Password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
          </Button>
        </Stack>
      </Paper>
    </Box>
  )
}
