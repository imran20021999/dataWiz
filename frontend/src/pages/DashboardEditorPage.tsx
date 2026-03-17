import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Typography,
} from '@mui/material'
import GridLayout, { type Layout } from 'react-grid-layout'
import { Link as RouterLink, useParams } from 'react-router-dom'
import { DataChart } from '../components/charts/DataChart'
import { api, apiErrorMessage } from '../services/api'
import { pageTitleSx, surfaceFlatSx } from '../theme/surfaces'
import { UI_DATA_DENSITY, UI_SPACING } from '../theme/styleConstants'
import { parseChartConfig } from '../utils/chartConfig'
import type {
  Chart,
  Dashboard,
  DashboardLayout,
  DashboardWidget,
  DataFrame,
} from '../types'

const FALLBACK_SIZE = { w: 6, h: 6 }

export const DashboardEditorPage = () => {
  const params = useParams()
  const dashboardID = params.id ?? ''

  const [dashboard, setDashboard] = useState<Dashboard | null>(null)
  const [charts, setCharts] = useState<Chart[]>([])
  const [widgets, setWidgets] = useState<DashboardWidget[]>([])
  const [frames, setFrames] = useState<Record<string, DataFrame>>({})

  const [selectedChartID, setSelectedChartID] = useState('')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadDashboard = useCallback(async () => {
    if (!dashboardID) return
    setLoading(true)
    setError('')
    try {
      const response = await api.getDashboard(dashboardID)
      setDashboard(response.dashboard)
      setCharts(response.charts)

      const parsedLayout = parseLayout(response.dashboard.layout_json)
      setWidgets(parsedLayout.widgets)
    } catch (err) {
      setError(apiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [dashboardID])

  useEffect(() => {
    void loadDashboard()
  }, [loadDashboard])

  useEffect(() => {
    const widgetChartIDs = new Set(widgets.map((widget) => widget.chart_id))
    const activeCharts = charts.filter((chart) => widgetChartIDs.has(chart.id))

    if (activeCharts.length === 0) {
      setFrames({})
      return
    }

    const fetchFrames = async () => {
      const nextFrames: Record<string, DataFrame> = {}
      await Promise.all(
        activeCharts.map(async (chart) => {
          try {
            const frame = await api.executeQuery({
              datasource_id: chart.datasource_id,
              query_type: chart.query_type,
              query_text: chart.query_text,
            })
            nextFrames[chart.id] = frame
          } catch {
            // Keep failing charts empty; UI shows warning.
          }
        }),
      )
      setFrames(nextFrames)
    }

    void fetchFrames()
  }, [charts, widgets])

  const layoutItems: Layout = useMemo(
    () =>
      widgets.map((widget) => ({
        i: widget.chart_id,
        x: widget.x,
        y: widget.y,
        w: widget.w,
        h: widget.h,
      })),
    [widgets],
  )

  const chartMap = useMemo(() => new Map(charts.map((chart) => [chart.id, chart])), [charts])
  const chartOptions = useMemo(
    () => charts.filter((chart) => !widgets.some((widget) => widget.chart_id === chart.id)),
    [charts, widgets],
  )

  const handleLayoutChange = (layout: Layout) => {
    const nextWidgets = layout.map((item) => ({
      chart_id: item.i,
      x: item.x,
      y: item.y,
      w: item.w,
      h: item.h,
    }))
    setWidgets(nextWidgets)
  }

  const saveLayout = async () => {
    if (!dashboard) return
    setSaving(true)
    setError('')
    setMessage('')
    try {
      await api.updateDashboard(dashboard.id, {
        layout: { widgets },
      })
      setMessage('Dashboard layout saved')
    } catch (err) {
      setError(apiErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const addWidget = () => {
    if (!selectedChartID) return

    const yOffset = widgets.reduce((maxY, widget) => Math.max(maxY, widget.y + widget.h), 0)
    const nextWidget: DashboardWidget = {
      chart_id: selectedChartID,
      x: 0,
      y: yOffset,
      w: FALLBACK_SIZE.w,
      h: FALLBACK_SIZE.h,
    }

    setWidgets((prev) => [...prev, nextWidget])
    setSelectedChartID('')
  }

  const removeWidget = (chartID: string) => {
    setWidgets((prev) => prev.filter((widget) => widget.chart_id !== chartID))
  }

  if (loading) {
    return <Typography>Loading dashboard...</Typography>
  }

  if (!dashboard) {
    return <Typography>Dashboard not found.</Typography>
  }

  return (
    <Stack spacing={UI_SPACING.sectionStack}>
      <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }}>
        <Stack>
          <Typography variant="h5" sx={pageTitleSx}>
            {dashboard.name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Drag and resize chart widgets, then save layout.
          </Typography>
        </Stack>
        <Stack direction="row" spacing={1}>
          <Button component={RouterLink} to="/panels/new" variant="outlined">
            Create Panel
          </Button>
          <Button variant="contained" onClick={() => void saveLayout()} disabled={saving}>
            {saving ? 'Saving...' : 'Save Layout'}
          </Button>
        </Stack>
      </Stack>

      {message ? <Alert severity="success">{message}</Alert> : null}
      {error ? <Alert severity="error">{error}</Alert> : null}

      <Card>
        <CardContent>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={UI_SPACING.controlStack} alignItems={{ md: 'center' }}>
            <FormControl sx={{ minWidth: 260 }}>
              <InputLabel>Add panel</InputLabel>
              <Select
                label="Add panel"
                value={selectedChartID}
                onChange={(event) => setSelectedChartID(event.target.value)}
              >
                {chartOptions.map((chart) => (
                  <MenuItem key={chart.id} value={chart.id}>
                    {chart.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Button variant="outlined" onClick={addWidget} disabled={!selectedChartID}>
              Add Widget
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <Box sx={{ ...surfaceFlatSx, p: 0.5 }}>
        <GridLayout
          className="layout"
          layout={layoutItems}
          gridConfig={{ cols: 12, rowHeight: 38 }}
          dragConfig={{ handle: '.widget-header' }}
          width={1120}
          onLayoutChange={handleLayoutChange}
        >
          {widgets.map((widget) => {
            const chart = chartMap.get(widget.chart_id)
            if (!chart) {
              return (
                <div key={widget.chart_id}>
                  <Card sx={{ height: '100%' }}>
                    <CardContent>Missing chart config</CardContent>
                  </Card>
                </div>
              )
            }

            const frame = frames[chart.id] ?? null
            const config = parseChartConfig(chart)

            return (
              <div key={chart.id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardContent sx={{ flex: 1, minHeight: 0 }}>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      className="widget-header"
                      sx={{ cursor: 'move' }}
                    >
                      <Typography sx={{ fontWeight: 700 }}>{chart.name}</Typography>
                      <Button size="small" color="error" onClick={() => removeWidget(chart.id)}>
                        Remove
                      </Button>
                    </Stack>

                    {frame ? (
                      <DataChart frame={frame} config={config} height={UI_DATA_DENSITY.dashboardWidgetChartHeight} />
                    ) : (
                      <Alert severity="warning" sx={{ mt: 1 }}>
                        Unable to load chart data.
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              </div>
            )
          })}
        </GridLayout>
      </Box>
    </Stack>
  )
}

const parseLayout = (layoutJSON: string): DashboardLayout => {
  try {
    const parsed = JSON.parse(layoutJSON) as DashboardLayout
    if (Array.isArray(parsed.widgets)) {
      return parsed
    }
    return { widgets: [] }
  } catch {
    return { widgets: [] }
  }
}
