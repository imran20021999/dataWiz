import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'
import { useNavigate, useParams } from 'react-router-dom'
import { DataChart } from '../components/charts/DataChart'
import { api, apiErrorMessage } from '../services/api'
import { pageTitleSx, surfaceFlatSx } from '../theme/surfaces'
import { UI_DATA_DENSITY, UI_SPACING } from '../theme/styleConstants'
import type { Chart, ChartConfig, DataFrame, Datasource } from '../types'
import { parseChartConfig, resolveChartFields, type ChartSeries } from '../utils/chartConfig'

const defaultSQL = 'SELECT * FROM users LIMIT 100'
const defaultDSL = '{\n  "query": { "match_all": {} },\n  "size": 100\n}'
const defaultMaxRows = 5000
const defaultTimeoutSec = 30

export const PanelEditPage = () => {
  const navigate = useNavigate()
  const params = useParams()
  const panelID = params.id ?? ''

  const [loadingPanel, setLoadingPanel] = useState(true)
  const [panelFound, setPanelFound] = useState(false)
  const [datasources, setDatasources] = useState<Datasource[]>([])

  const [datasourceID, setDatasourceID] = useState('')
  const [queryType, setQueryType] = useState<'sql' | 'os_dsl'>('sql')
  const [queryText, setQueryText] = useState(defaultSQL)
  const [maxRows, setMaxRows] = useState(defaultMaxRows)
  const [timeoutSec, setTimeoutSec] = useState(defaultTimeoutSec)

  const [frame, setFrame] = useState<DataFrame | null>(null)
  const [xField, setXField] = useState('')
  const [yField, setYField] = useState('')
  const [seriesType, setSeriesType] = useState<ChartSeries>('line')
  const [chartTitle, setChartTitle] = useState('')

  const [loading, setLoading] = useState(false)
  const [savingPanel, setSavingPanel] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const isTableSeries = seriesType === 'table'

  const selectedDatasource = useMemo(
    () => datasources.find((source) => source.id === datasourceID) ?? null,
    [datasources, datasourceID],
  )

  const applyResolvedFields = useCallback((
    result: DataFrame,
    preferredXField: string,
    preferredYField: string,
    preferredSeries: ChartSeries,
  ) => {
    const nextFields = resolveChartFields(result, preferredXField, preferredYField, preferredSeries)
    setXField(nextFields.xField)
    setYField(nextFields.yField)
  }, [])

  const loadSavedQueryPreview = useCallback(async (
    panel: Pick<Chart, 'datasource_id' | 'query_type' | 'query_text'>,
    config: ChartConfig,
  ) => {
    const normalizedQueryType: 'sql' | 'os_dsl' = panel.query_type === 'os_dsl' ? 'os_dsl' : 'sql'
    const normalizedQueryText =
      panel.query_text.trim().length > 0
        ? panel.query_text
        : normalizedQueryType === 'os_dsl'
          ? defaultDSL
          : defaultSQL

    try {
      const result = await api.executeQuery({
        datasource_id: panel.datasource_id,
        query_type: normalizedQueryType,
        query_text: normalizedQueryText,
        max_rows: defaultMaxRows,
        timeout_sec: defaultTimeoutSec,
      })
      setFrame(result)
      applyResolvedFields(result, config.xField, config.yField, config.seriesType)
    } catch {
      setFrame(null)
    }
  }, [applyResolvedFields])

  useEffect(() => {
    const load = async () => {
      setLoadingPanel(true)
      setError('')
      try {
        const [sources, panels] = await Promise.all([api.listDatasources(), api.listCharts()])
        setDatasources(sources)

        const panel = panels.find((item) => item.id === panelID)
        if (!panel) {
          setPanelFound(false)
          return
        }

        const config = parseChartConfig(panel)
        const normalizedQueryType: 'sql' | 'os_dsl' = panel.query_type === 'os_dsl' ? 'os_dsl' : 'sql'
        const normalizedQueryText =
          panel.query_text.trim().length > 0
            ? panel.query_text
            : normalizedQueryType === 'os_dsl'
              ? defaultDSL
              : defaultSQL

        setPanelFound(true)
        setDatasourceID(panel.datasource_id)
        setQueryType(normalizedQueryType)
        setQueryText(normalizedQueryText)
        setSeriesType(config.seriesType)
        setXField(config.xField)
        setYField(config.yField)
        setChartTitle(config.title ?? panel.name)

        await loadSavedQueryPreview(panel, config)
      } catch (err) {
        setError(apiErrorMessage(err))
      } finally {
        setLoadingPanel(false)
      }
    }

    void load()
  }, [panelID, loadSavedQueryPreview])

  const handleDatasourceChange = (nextDatasourceID: string) => {
    setDatasourceID(nextDatasourceID)
    setFrame(null)

    const datasource = datasources.find((source) => source.id === nextDatasourceID)
    if (!datasource) {
      return
    }

    const useOSDSL = datasource.type === 'opensearch'
    setQueryType(useOSDSL ? 'os_dsl' : 'sql')
    setQueryText(useOSDSL ? defaultDSL : defaultSQL)
  }

  const runQuery = async () => {
    setLoading(true)
    setError('')
    setMessage('')
    try {
      const result = await api.executeQuery({
        datasource_id: datasourceID,
        query_type: queryType,
        query_text: queryText,
        max_rows: maxRows,
        timeout_sec: timeoutSec,
      })
      setFrame(result)
      applyResolvedFields(result, xField, yField, seriesType)
      setMessage('Query executed successfully')
    } catch (err) {
      setFrame(null)
      setError(apiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const updatePanel = async () => {
    if (!isTableSeries && (!xField || !yField)) {
      setError('Select X and Y fields for the panel')
      return
    }

    setSavingPanel(true)
    setError('')
    setMessage('')

    const config: ChartConfig = {
      xField,
      yField,
      seriesType,
      title: chartTitle,
    }

    try {
      await api.updateChart(panelID, {
        name: chartTitle,
        type: 'echarts',
        datasource_id: datasourceID,
        query_type: queryType,
        query_text: queryText,
        config,
      })
      setMessage('Panel updated')
      navigate('/panels')
    } catch (err) {
      setError(apiErrorMessage(err))
    } finally {
      setSavingPanel(false)
    }
  }

  if (loadingPanel) {
    return <Typography>Loading panel...</Typography>
  }

  if (!panelFound) {
    return (
      <Stack spacing={1.25}>
        <Typography variant="h6">Panel not found.</Typography>
        <Button variant="outlined" onClick={() => navigate('/panels')} sx={{ width: 'fit-content' }}>
          Back to Panels
        </Button>
      </Stack>
    )
  }

  const columns = frame?.columns ?? []
  const numericColumns = columns.filter((column) => column.type === 'number')

  return (
    <Stack spacing={UI_SPACING.sectionStack}>
      <Typography variant="h5" sx={pageTitleSx}>
        Edit Panel
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Update query and visualization settings, then save panel changes.
      </Typography>

      {message ? <Alert severity="success">{message}</Alert> : null}
      {error ? <Alert severity="error">{error}</Alert> : null}

      <Card>
        <CardContent>
          <Stack spacing={UI_SPACING.controlStack}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={UI_SPACING.controlStack}>
              <FormControl fullWidth>
                <InputLabel>Datasource</InputLabel>
                <Select
                  label="Datasource"
                  value={datasourceID}
                  onChange={(event) => handleDatasourceChange(event.target.value)}
                >
                  {datasources.map((source) => (
                    <MenuItem key={source.id} value={source.id}>
                      {source.name} ({source.type})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField
                label="Query type"
                value={queryType}
                InputProps={{ readOnly: true }}
                sx={{ width: { xs: '100%', md: 200 } }}
              />
              <TextField
                label="Max rows"
                type="number"
                value={maxRows}
                onChange={(event) => setMaxRows(Number(event.target.value))}
                sx={{ width: { xs: '100%', md: 160 } }}
              />
              <TextField
                label="Timeout (sec)"
                type="number"
                value={timeoutSec}
                onChange={(event) => setTimeoutSec(Number(event.target.value))}
                sx={{ width: { xs: '100%', md: 160 } }}
              />
            </Stack>

            <TextField
              label={selectedDatasource?.type === 'opensearch' ? 'OpenSearch JSON DSL' : 'SQL query'}
              multiline
              minRows={7}
              value={queryText}
              onChange={(event) => setQueryText(event.target.value)}
            />

            <Button variant="contained" onClick={() => void runQuery()} disabled={loading || !datasourceID}>
              {loading ? 'Running query...' : 'Run query'}
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Stack spacing={UI_SPACING.controlStack}>
            {frame ? (
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                <Chip label={`Rows: ${frame.meta.row_count}`} />
                <Chip label={`Elapsed: ${frame.meta.elapsed_ms} ms`} />
                {frame.meta.cached ? <Chip color="success" label="Cache hit" /> : <Chip label="Fresh query" />}
              </Stack>
            ) : (
              <Typography variant="body2" color="text.secondary">
                Run query to refresh preview data.
              </Typography>
            )}

            <Stack direction={{ xs: 'column', md: 'row' }} spacing={UI_SPACING.controlStack}>
              {!isTableSeries ? (
                <>
                  <FormControl fullWidth>
                    <InputLabel>X Field</InputLabel>
                    <Select label="X Field" value={xField} onChange={(event) => setXField(event.target.value)}>
                      {columns.map((column) => (
                        <MenuItem key={column.name} value={column.name}>
                          {column.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl fullWidth>
                    <InputLabel>Y Field</InputLabel>
                    <Select label="Y Field" value={yField} onChange={(event) => setYField(event.target.value)}>
                      {numericColumns.map((column) => (
                        <MenuItem key={column.name} value={column.name}>
                          {column.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </>
              ) : (
                <Alert severity="info" sx={{ width: '100%' }}>
                  Table view uses all returned columns and rows.
                </Alert>
              )}

              <FormControl fullWidth>
                <InputLabel>Series</InputLabel>
                <Select
                  label="Series"
                  value={seriesType}
                  onChange={(event) => setSeriesType(event.target.value as ChartSeries)}
                >
                  <MenuItem value="line">Line</MenuItem>
                  <MenuItem value="area">Area</MenuItem>
                  <MenuItem value="bar">Bar</MenuItem>
                  <MenuItem value="horizontal_bar">Horizontal Bar</MenuItem>
                  <MenuItem value="scatter">Scatter</MenuItem>
                  <MenuItem value="pie">Pie</MenuItem>
                  <MenuItem value="donut">Donut</MenuItem>
                  <MenuItem value="table">Table</MenuItem>
                </Select>
              </FormControl>
            </Stack>

            <TextField label="Panel title" value={chartTitle} onChange={(event) => setChartTitle(event.target.value)} />

            {frame ? (
              <>
                <Box sx={{ ...surfaceFlatSx, p: 0.5 }}>
                  <DataChart
                    frame={frame}
                    config={{ xField, yField, seriesType, title: chartTitle }}
                    height={UI_DATA_DENSITY.queryChartHeight}
                  />
                </Box>

                <Typography variant="h6">Data Preview</Typography>
                <Box sx={{ ...surfaceFlatSx, maxHeight: UI_DATA_DENSITY.previewMaxHeight, overflow: 'auto' }}>
                  <Table size="small" stickyHeader>
                    <TableHead>
                      <TableRow>
                        {columns.map((column) => (
                          <TableCell key={column.name}>{column.name}</TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {frame.rows.slice(0, UI_DATA_DENSITY.previewRows).map((row, index) => (
                        <TableRow key={index}>
                          {row.map((value, cellIndex) => (
                            <TableCell key={cellIndex}>{String(value ?? '')}</TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>
              </>
            ) : null}

            <Stack direction="row" spacing={1}>
              <Button variant="contained" onClick={() => void updatePanel()} disabled={savingPanel}>
                {savingPanel ? 'Saving...' : 'Update Panel'}
              </Button>
              <Button variant="text" onClick={() => navigate('/panels')}>
                Cancel
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  )
}
