import { useEffect, useState } from 'react'
import {
  Alert,
  Button,
  Card,
  CardContent,
  Divider,
  Stack,
  Typography,
} from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { api, apiErrorMessage } from '../services/api'
import type { Chart, ChartConfig } from '../types'
import { pageTitleSx, surfaceFlatSx } from '../theme/surfaces'
import { UI_SPACING } from '../theme/styleConstants'
import { parseChartConfig } from '../utils/chartConfig'

const chartTypeLabel = (seriesType: ChartConfig['seriesType']): string => {
  const labels: Record<ChartConfig['seriesType'], string> = {
    line: 'Line',
    area: 'Area',
    bar: 'Bar',
    horizontal_bar: 'Horizontal Bar',
    scatter: 'Scatter',
    pie: 'Pie',
    donut: 'Donut',
    table: 'Table',
  }
  return labels[seriesType]
}

export const PanelsPage = () => {
  const [panels, setPanels] = useState<Chart[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadPanels = async () => {
    setLoading(true)
    try {
      const list = await api.listCharts()
      setPanels(list)
    } catch (err) {
      setError(apiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadPanels()
  }, [])

  const deletePanel = async (id: string) => {
    setError('')
    setMessage('')
    try {
      await api.deleteChart(id)
      setMessage('Panel deleted')
      await loadPanels()
    } catch (err) {
      setError(apiErrorMessage(err))
    }
  }

  return (
    <Stack spacing={UI_SPACING.sectionStack}>
      <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }}>
        <Stack spacing={0.5}>
          <Typography variant="h5" sx={pageTitleSx}>
            Panels
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Panels created here can be reused across all dashboards.
          </Typography>
        </Stack>
        <Button component={RouterLink} to="/panels/new" variant="contained">
          Create Panel
        </Button>
      </Stack>

      {message ? <Alert severity="success">{message}</Alert> : null}
      {error ? <Alert severity="error">{error}</Alert> : null}

      <Card>
        <CardContent>
          <Typography variant="h6">Saved Panels</Typography>
          <Divider sx={{ my: 2 }} />

          <Stack spacing={1.5}>
            {loading ? <Typography>Loading panels...</Typography> : null}
            {!loading && panels.length === 0 ? <Typography>No panels yet.</Typography> : null}
            {panels.map((panel) => {
              const chartType = chartTypeLabel(parseChartConfig(panel).seriesType)

              return (
                <Stack
                  key={panel.id}
                  direction={{ xs: 'column', md: 'row' }}
                  justifyContent="space-between"
                  alignItems={{ md: 'center' }}
                  spacing={1}
                  sx={{ ...surfaceFlatSx, p: UI_SPACING.denseRowPadding }}
                >
                  <Stack>
                    <Typography fontWeight={700}>{panel.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Chart: {chartType} - Query: {panel.query_type} - Updated {new Date(panel.updated_at).toLocaleString()}
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={0.75}>
                    <Button component={RouterLink} to={`/panels/${panel.id}/edit`} variant="outlined">
                      Edit
                    </Button>
                    <Button variant="outlined" color="error" onClick={() => void deletePanel(panel.id)}>
                      Delete
                    </Button>
                  </Stack>
                </Stack>
              )
            })}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  )
}
