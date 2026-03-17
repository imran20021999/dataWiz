import { describe, expect, it } from 'vitest'
import type { Chart, DataFrame } from '../types'
import { parseChartConfig, resolveChartFields } from './chartConfig'

const makeChart = (configJSON: string): Chart => ({
  id: 'chart-1',
  name: 'Revenue by Country',
  type: 'echarts',
  datasource_id: 'ds-1',
  query_type: 'sql',
  query_text: 'select country, revenue from revenue_by_country',
  config_json: configJSON,
  created_by: 'user-1',
  created_at: '2026-03-18T00:00:00Z',
  updated_at: '2026-03-18T00:00:00Z',
})

describe('parseChartConfig', () => {
  it('parses camelCase config', () => {
    const chart = makeChart('{"xField":"country","yField":"revenue","seriesType":"bar","title":"Revenue"}')
    expect(parseChartConfig(chart)).toEqual({
      xField: 'country',
      yField: 'revenue',
      seriesType: 'bar',
      title: 'Revenue',
    })
  })

  it('parses snake_case config', () => {
    const chart = makeChart('{"x_field":"country","y_field":"signups","series_type":"line","title":"Signups"}')
    expect(parseChartConfig(chart)).toEqual({
      xField: 'country',
      yField: 'signups',
      seriesType: 'line',
      title: 'Signups',
    })
  })

  it('parses stringified legacy config payload', () => {
    const chart = makeChart(
      '"{\\"x_field\\":\\"country\\",\\"y_field\\":\\"revenue\\",\\"series_type\\":\\"pie\\",\\"title\\":\\"Legacy\\"}"',
    )
    expect(parseChartConfig(chart)).toEqual({
      xField: 'country',
      yField: 'revenue',
      seriesType: 'pie',
      title: 'Legacy',
    })
  })
})

describe('resolveChartFields', () => {
  const frame: DataFrame = {
    columns: [
      { name: 'country', type: 'string' },
      { name: 'revenue', type: 'number' },
      { name: 'signups', type: 'number' },
    ],
    rows: [],
    meta: { row_count: 0, elapsed_ms: 0, cached: false },
  }

  it('keeps preferred fields when valid', () => {
    expect(resolveChartFields(frame, 'country', 'signups', 'bar')).toEqual({
      xField: 'country',
      yField: 'signups',
    })
  })

  it('falls back to first category and first numeric field', () => {
    expect(resolveChartFields(frame, 'missing', 'missing', 'bar')).toEqual({
      xField: 'country',
      yField: 'revenue',
    })
  })
})
