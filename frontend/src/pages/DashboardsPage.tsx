/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from 'react'
import { Alert, Button, Card, CardContent, Divider, Stack, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { api, apiErrorMessage } from '../services/api'
import type { Dashboard } from '../types'
import { pageTitleSx, surfaceFlatSx } from '../theme/surfaces'
import { UI_SPACING } from '../theme/styleConstants'

export const DashboardsPage = () => {
  const [dashboards, setDashboards] = useState<Dashboard[]>([])
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadDashboards = async () => {
    try {
      const result = await api.listDashboards()
      setDashboards(result)
    } catch (err) {
      setError(apiErrorMessage(err))
    }
  }

  useEffect(() => {
    void loadDashboards()
  }, [])

  const deleteDashboard = async (id: string) => {
    setError('')
    setMessage('')
    try {
      await api.deleteDashboard(id)
      setMessage('Dashboard deleted')
      await loadDashboards()
    } catch (err) {
      setError(apiErrorMessage(err))
    }
  }

  return (
    <Stack spacing={UI_SPACING.sectionStack}>
      <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }}>
        <Stack spacing={0.5}>
          <Typography variant="h5" sx={pageTitleSx}>
            Dashboards
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage dashboards and compose them using panels.
          </Typography>
        </Stack>
        <Button component={RouterLink} to="/dashboards/new" variant="contained">
          Create Dashboard
        </Button>
      </Stack>

      {message ? <Alert severity="success">{message}</Alert> : null}
      {error ? <Alert severity="error">{error}</Alert> : null}

      <Card>
        <CardContent>
          <Typography variant="h6">Saved Dashboards</Typography>
          <Divider sx={{ my: 2 }} />

          <Stack spacing={1.5}>
            {dashboards.length === 0 ? <Typography>No dashboards yet.</Typography> : null}
            {dashboards.map((dashboard) => (
              <Stack
                key={dashboard.id}
                direction={{ xs: 'column', md: 'row' }}
                justifyContent="space-between"
                alignItems={{ md: 'center' }}
                spacing={1}
                sx={{ ...surfaceFlatSx, p: UI_SPACING.denseRowPadding }}
              >
                <Stack>
                  <Typography fontWeight={700}>{dashboard.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Updated {new Date(dashboard.updated_at).toLocaleString()}
                  </Typography>
                </Stack>
                <Stack direction="row" spacing={1}>
                  <Button component={RouterLink} to={`/dashboards/${dashboard.id}`} variant="outlined">
                    Open
                  </Button>
                  <Button component={RouterLink} to="/panels/new" variant="outlined">
                    Create Panel
                  </Button>
                  <Button variant="outlined" color="error" onClick={() => void deleteDashboard(dashboard.id)}>
                    Delete
                  </Button>
                </Stack>
              </Stack>
            ))}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  )
}
