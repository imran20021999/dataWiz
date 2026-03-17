import { useState } from 'react'
import {
  Alert,
  Button,
  Card,
  CardContent,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { api, apiErrorMessage } from '../services/api'
import { pageTitleSx } from '../theme/surfaces'
import { UI_SPACING } from '../theme/styleConstants'

type DatasourceType = 'postgres' | 'opensearch'

export const DatasourceCreatePage = () => {
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [name, setName] = useState('')
  const [type, setType] = useState<DatasourceType>('postgres')
  const [postgresDSN, setPostgresDSN] = useState(
    'postgres://postgres:postgres@localhost:5433/sample_analytics?sslmode=disable',
  )
  const [endpoint, setEndpoint] = useState('http://localhost:9200')
  const [index, setIndex] = useState('sample-logs')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setError('')

    const config = type === 'postgres' ? { dsn: postgresDSN } : { endpoint, index, username, password }

    try {
      await api.createDatasource({ name, type, config })
      navigate('/datasources')
    } catch (err) {
      setError(apiErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Stack spacing={UI_SPACING.sectionStack}>
      <Typography variant="h5" sx={pageTitleSx}>
        Create Datasource
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Add a connector configuration for PostgreSQL or OpenSearch.
      </Typography>

      {error ? <Alert severity="error">{error}</Alert> : null}

      <Card>
        <CardContent>
          <Stack component="form" spacing={UI_SPACING.controlStack} onSubmit={handleCreate}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  fullWidth
                  label="Datasource name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  fullWidth
                  select
                  label="Datasource type"
                  value={type}
                  onChange={(event) => setType(event.target.value as DatasourceType)}
                >
                  <MenuItem value="postgres">PostgreSQL</MenuItem>
                  <MenuItem value="opensearch">OpenSearch</MenuItem>
                </TextField>
              </Grid>

              {type === 'postgres' ? (
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="PostgreSQL DSN"
                    value={postgresDSN}
                    onChange={(event) => setPostgresDSN(event.target.value)}
                    helperText="Format: postgres://user:pass@host:port/db?sslmode=disable"
                    required
                  />
                </Grid>
              ) : (
                <>
                  <Grid size={{ xs: 12, md: 4 }}>
                    <TextField
                      fullWidth
                      label="OpenSearch endpoint"
                      value={endpoint}
                      onChange={(event) => setEndpoint(event.target.value)}
                      required
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 4 }}>
                    <TextField
                      fullWidth
                      label="Index"
                      value={index}
                      onChange={(event) => setIndex(event.target.value)}
                      required
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 2 }}>
                    <TextField
                      fullWidth
                      label="Username"
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 2 }}>
                    <TextField
                      fullWidth
                      label="Password"
                      type="password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                    />
                  </Grid>
                </>
              )}
            </Grid>

            <Stack direction="row" spacing={1}>
              <Button type="submit" variant="contained" disabled={saving}>
                {saving ? 'Creating...' : 'Create Datasource'}
              </Button>
              <Button variant="outlined" onClick={() => navigate('/datasources')}>
                Cancel
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  )
}
