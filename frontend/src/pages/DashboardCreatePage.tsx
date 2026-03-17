import { useState } from 'react'
import { Alert, Button, Card, CardContent, Stack, TextField, Typography } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { api, apiErrorMessage } from '../services/api'
import { pageTitleSx } from '../theme/surfaces'
import { UI_SPACING } from '../theme/styleConstants'

export const DashboardCreatePage = () => {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const createDashboard = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      await api.createDashboard({
        name,
        layout: { widgets: [] },
      })
      navigate('/dashboards')
    } catch (err) {
      setError(apiErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Stack spacing={UI_SPACING.sectionStack}>
      <Typography variant="h5" sx={pageTitleSx}>
        Create Dashboard
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Create a new dashboard, then add panels from dashboard editor.
      </Typography>

      {error ? <Alert severity="error">{error}</Alert> : null}

      <Card>
        <CardContent>
          <Stack component="form" spacing={UI_SPACING.controlStack} onSubmit={createDashboard}>
            <TextField
              fullWidth
              label="Dashboard name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
            <Stack direction="row" spacing={1}>
              <Button type="submit" variant="contained" disabled={saving}>
                {saving ? 'Creating...' : 'Create Dashboard'}
              </Button>
              <Button variant="outlined" onClick={() => navigate('/dashboards')}>
                Cancel
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  )
}
