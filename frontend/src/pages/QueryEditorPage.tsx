import { useEffect, useMemo, useState } from 'react'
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
import { useNavigate } from 'react-router-dom'
import { DataChart } from '../components/charts/DataChart'
import { api, apiErrorMessage } from '../services/api'
import { pageTitleSx, surfaceFlatSx } from '../theme/surfaces'
import { UI_DATA_DENSITY, UI_SPACING } from '../theme/styleConstants'
import type { ChartConfig, DataFrame, Datasource } from '../types'

type ChartSeries = 'line' | 'area' | 'bar' | 'horizontal_bar' | 'scatter' | 'pie' | 'donut' | 'table'

const defaultSQL = 'SELECT * FROM users LIMIT 100'
const defaultDSL = '{\n  "query": { "match_all": {} },\n  "size": 100\n}'

export const QueryEditorPage = () => {
  const navigate = useNavigate()
  const [datasources, setDatasources] = useState<Datasource[]>([])

  const [datasourceID, setDatasourceID] = useState('')
  const [queryType, setQueryType] = useState<'sql' | 'os_dsl'>('sql')
  const [queryText, setQueryText] = useState(defaultSQL)
  const [maxRows, setMaxRows] = useState(5000)
  const [timeoutSec, setTimeoutSec] = useState(30)

  const [frame, setFrame] = useState<DataFrame | null>(null)
  const [xField, setXField] = useState('')
  const [yField, setYField] = useState('')
  const [seriesType, setSeriesType] = useState<ChartSeries>('line')
  const [chartTitle, setChartTitle] = useState('Query Result')

  const [loading, setLoading] = useState(false)
  const [savingChart, setSavingChart] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const isTableSeries = seriesType === 'table'

  const selectedDatasource = useMemo(
    () => datasources.find((source) => source.id === datasourceID) ?? null,
    [datasources, datasourceID],
  )

  useEffect(() => {
    const load = async () => {
      try {
        const sources = await api.listDatasources()
        setDatasources(sources)
        if (sources.length > 0) {
          const firstSource = sources[0]
          setDatasourceID(firstSource.id)
          const useOSDSL = firstSource.type === 'opensearch'
          setQueryType(useOSDSL ? 'os_dsl' : 'sql')
          setQueryText(useOSDSL ? defaultDSL : defaultSQL)
        }
      } catch (err) {
        setError(apiErrorMessage(err))
      }
    }
    void load()
  }, [])

  useEffect(() => {
    if (!frame || frame.columns.length < 2) {
      setXField('')
      setYField('')
      return
    }

    const first = frame.columns[0].name
    const numeric = frame.columns.find((column) => column.type === 'number')?.name ?? frame.columns[1].name
    setXField(first)
    setYField(numeric)
  }, [frame])

  const handleDatasourceChange = (nextDatasourceID: string) => {
    setDatasourceID(nextDatasourceID)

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
      setMessage('Query executed successfully')
    } catch (err) {
      setFrame(null)
      setError(apiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const saveChart = async () => {
    if (!frame) return
    if (!isTableSeries && (!xField || !yField)) {
      setError('Select X and Y fields for the panel')
      return
    }

    setSavingChart(true)
    setError('')
    setMessage('')

    const config: ChartConfig = {
      xField,
      yField,
      seriesType,
      title: chartTitle,
    }

    try {
      await api.createChart({
        name: chartTitle,
        type: 'echarts',
        datasource_id: datasourceID,
        query_type: queryType,
        query_text: queryText,
        config,
      })
      navigate('/panels')
    } catch (err) {
      setError(apiErrorMessage(err))
    } finally {
      setSavingChart(false)
    }
  }

  const columns = frame?.columns ?? []
  const numericColumns = columns.filter((column) => column.type === 'number')

  return (
    <Stack spacing={UI_SPACING.sectionStack}>
      <Typography variant="h5" sx={pageTitleSx}>
        Create Panel
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Create a reusable panel to use in any dashboard.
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

      {frame ? (
        <Card>
          <CardContent>
            <Stack spacing={2}>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                <Chip label={`Rows: ${frame.meta.row_count}`} />
                <Chip label={`Elapsed: ${frame.meta.elapsed_ms} ms`} />
                {frame.meta.cached ? <Chip color="success" label="Cache hit" /> : <Chip label="Fresh query" />}
              </Stack>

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

              <TextField
                label="Panel title"
                value={chartTitle}
                onChange={(event) => setChartTitle(event.target.value)}
              />

              <Box sx={{ ...surfaceFlatSx, p: 0.5 }}>
                <DataChart
                  frame={frame}
                  config={{ xField, yField, seriesType, title: chartTitle }}
                  height={UI_DATA_DENSITY.queryChartHeight}
                />
              </Box>

              <Stack direction="row" spacing={1}>
                <Button variant="outlined" onClick={() => void saveChart()} disabled={savingChart}>
                  {savingChart ? 'Saving panel...' : 'Save Panel'}
                </Button>
                <Button variant="text" onClick={() => navigate('/panels')}>
                  Cancel
                </Button>
              </Stack>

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
            </Stack>
          </CardContent>
        </Card>
      ) : null}
    </Stack>
  )
}
