import { useEffect, useState } from 'react'
import { Alert, Button, Card, CardContent, Divider, Stack, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { api, apiErrorMessage } from '../services/api'
import type { Datasource } from '../types'
import { pageTitleSx, surfaceFlatSx } from '../theme/surfaces'
import { UI_SPACING } from '../theme/styleConstants'

export const DatasourcesPage = () => {
  const [datasources, setDatasources] = useState<Datasource[]>([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const loadDatasources = async () => {
    setLoading(true)
    try {
      const list = await api.listDatasources()
      setDatasources(list)
    } catch (err) {
      setError(apiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadDatasources()
  }, [])

  const handleTest = async (datasourceID: string) => {
    setError('')
    setMessage('')
    try {
      const result = await api.testDatasource(datasourceID)
      if (result.ok) {
        setMessage('Datasource connection successful')
      }
    } catch (err) {
      setError(apiErrorMessage(err))
    }
  }

  const handleDelete = async (datasourceID: string) => {
    setError('')
    setMessage('')
    try {
      await api.deleteDatasource(datasourceID)
      setMessage('Datasource deleted')
      await loadDatasources()
    } catch (err) {
      setError(apiErrorMessage(err))
    }
  }

  return (
    <Stack spacing={UI_SPACING.sectionStack}>
      <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }}>
        <Stack spacing={0.5}>
          <Typography variant="h5" sx={pageTitleSx}>
            Datasources
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage connectors used by reusable panels.
          </Typography>
        </Stack>
        <Button component={RouterLink} to="/datasources/new" variant="contained">
          Create Datasource
        </Button>
      </Stack>

      {message ? <Alert severity="success">{message}</Alert> : null}
      {error ? <Alert severity="error">{error}</Alert> : null}

      <Card>
        <CardContent>
          <Typography variant="h6">Configured Datasources</Typography>
          <Divider sx={{ my: 2 }} />
          <Stack spacing={1.5}>
            {loading ? <Typography>Loading datasources...</Typography> : null}
            {!loading && datasources.length === 0 ? <Typography>No datasources yet.</Typography> : null}
            {datasources.map((source) => (
              <Stack
                key={source.id}
                direction={{ xs: 'column', md: 'row' }}
                spacing={1}
                alignItems={{ md: 'center' }}
                justifyContent="space-between"
                sx={{ ...surfaceFlatSx, p: UI_SPACING.denseRowPadding }}
              >
                <Stack>
                  <Typography fontWeight={700}>{source.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {source.type}
                  </Typography>
                </Stack>
                <Stack direction="row" spacing={1}>
                  <Button size="small" variant="outlined" onClick={() => void handleTest(source.id)}>
                    Test
                  </Button>
                  <Button size="small" color="error" variant="outlined" onClick={() => void handleDelete(source.id)}>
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
